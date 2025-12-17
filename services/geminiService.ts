import { GoogleGenAI, Type } from "@google/genai";
import { ProductData, InputMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Strict Schema for Text/HTML Mode
const schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "The full name of the product." },
    price: { type: Type.STRING, description: "The numeric price value extracted." },
    currency: { type: Type.STRING, description: "The currency symbol or code (e.g., $, USD, ¥, CNY)." },
    descriptionSummary: { type: Type.STRING, description: "A concise summary of the product description (max 2 sentences)." },
    colors: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of available colors found." },
    sizes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of available sizes found." },
    specifications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          key: { type: Type.STRING, description: "Name of the spec (e.g., Material, Weight)" },
          value: { type: Type.STRING, description: "Value of the spec" },
        },
      },
      description: "Technical specifications or parameter details.",
    },
    rating: { type: Type.NUMBER, description: "Product rating out of 5, if available.", nullable: true },
    reviewCount: { type: Type.NUMBER, description: "Total number of reviews, if available.", nullable: true }
  },
  required: ["title", "price", "colors", "sizes", "specifications"],
};

export const extractProductData = async (input: string, mode: InputMode): Promise<ProductData> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  try {
    if (mode === 'url') {
      // URL Mode: Use Google Search grounding.
      // We use a sophisticated prompt to encourage the model to find the product by ID if the direct URL is not indexed.
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash", 
        contents: `
          I need you to act as a product data scraper.
          Target URL: ${input}

          Your goal is to find the product details (Title, Price, Variants, Specs) using Google Search.
          
          SEARCH STRATEGY:
          1.  **Analyze the URL**: If it contains a product ID (e.g., 'id=' for Taobao/Tmall, '/dp/' for Amazon), note it.
          2.  **Perform Multiple Searches**: 
              - Search for the exact URL.
              - Search for "Taobao item [ID]" or "Tmall item [ID]" (if it's a Taobao/Tmall link).
              - Search for the product title if it's visible in the URL slug.
          3.  **Synthesize**: Combine information from the search snippets (titles, snippets, cached text) to build the product profile.
          4.  **Extract**:
              - Title: Full product name.
              - Price: Look for current price (CNY/¥ for Taobao).
              - Colors/Sizes: Look for variant lists.
              - Specifications: Look for "Material", "Weight", "Brand", etc.

          OUTPUT FORMAT:
          Return ONLY a valid JSON object matching this structure (no markdown):
          {
            "title": "string (or 'Unknown Product' if not found)",
            "price": "string",
            "currency": "string",
            "descriptionSummary": "string",
            "colors": ["string"],
            "sizes": ["string"],
            "specifications": [ {"key": "string", "value": "string"} ],
            "rating": number | null,
            "reviewCount": number | null
          }

          If you absolutely cannot find the product, set "title" to "Product Not Found" so I can handle it.
        `,
        config: {
          tools: [{googleSearch: {}}],
          temperature: 0.1, 
        },
      });

      const rawText = response.text || "{}";
      const jsonText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      
      try {
        const data = JSON.parse(jsonText);
        
        if (data.title === "Product Not Found" || (!data.price && !data.title)) {
           throw new Error("Product details could not be found via search.");
        }

        // Normalize data
        return {
          title: data.title || "Unknown Product",
          price: data.price || "?",
          currency: data.currency || "",
          descriptionSummary: data.descriptionSummary || "Description not available via search.",
          colors: Array.isArray(data.colors) ? data.colors : [],
          sizes: Array.isArray(data.sizes) ? data.sizes : [],
          specifications: Array.isArray(data.specifications) ? data.specifications : [],
          rating: data.rating,
          reviewCount: data.reviewCount
        };
      } catch (parseError) {
        console.error("Parsing failed:", parseError);
        throw new Error("Search completed but the data structure was invalid. Please try pasting the Product Page Text directly.");
      }

    } else {
      // Text/HTML Mode: Use strict schema generation
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Extract product information from the following text or HTML. 
        If the input contains HTML, ignore tags and focus on the visible content structure.
        
        --- INPUT START ---
        ${input.substring(0, 30000)} 
        --- INPUT END ---
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.1,
        },
      });

      const jsonText = response.text;
      if (!jsonText) throw new Error("No data returned from Gemini.");
      return JSON.parse(jsonText) as ProductData;
    }

  } catch (error: any) {
    console.error("Gemini Extraction Error:", error);
    
    // Provide more specific error messages for URL mode failure
    if (mode === 'url' && error.message.includes("Product details could not be found")) {
      throw new Error("Google Search could not find this specific product. This happens with new items or login-protected pages (like some Taobao links). Please copy the text from the page and use the 'Paste Text' tab.");
    }

    throw new Error(error.message || "Failed to extract product data.");
  }
};