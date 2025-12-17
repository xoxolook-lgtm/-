export interface Specification {
  key: string;
  value: string;
}

export interface ProductData {
  title: string;
  price: string;
  currency: string;
  descriptionSummary: string;
  colors: string[];
  sizes: string[];
  specifications: Specification[];
  rating?: number;
  reviewCount?: number;
}

export type InputMode = 'text' | 'url';

export interface ExtractionState {
  isLoading: boolean;
  data: ProductData | null;
  error: string | null;
}