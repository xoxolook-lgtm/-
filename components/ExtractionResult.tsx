import React from 'react';
import { ProductData } from '../types';
import { Tag, CheckCircle, Box, Ruler, Palette, DollarSign, Star, FileText, Download } from 'lucide-react';

interface ExtractionResultProps {
  data: ProductData;
  onReset: () => void;
}

const ExtractionResult: React.FC<ExtractionResultProps> = ({ data, onReset }) => {
  
  const handleExportCSV = () => {
    // Helper to safely quote CSV values
    const escape = (val: string | number | undefined | null) => {
      const str = String(val ?? '');
      // If it contains comma, double quote, or newline, wrap in quotes and escape internal quotes
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      'Title', 
      'Price', 
      'Currency', 
      'Description Summary', 
      'Colors', 
      'Sizes', 
      'Specifications', 
      'Rating', 
      'Review Count'
    ];

    // Format complex objects into string representations
    const specsString = data.specifications
      .map(s => `${s.key}: ${s.value}`)
      .join(' | ');

    const row = [
      data.title,
      data.price,
      data.currency,
      data.descriptionSummary,
      data.colors.join(', '),
      data.sizes.join(', '),
      specsString,
      data.rating,
      data.reviewCount
    ];

    // Add BOM (\uFEFF) so Excel opens UTF-8 correctly
    const csvContent = '\uFEFF' + [
      headers.join(','),
      row.map(escape).join(',')
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      // Create a filename safe title
      const safeTitle = data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 20);
      link.setAttribute('download', `product_${safeTitle}_${Date.now()}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="w-full animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* Header Section */}
        <div className="bg-indigo-600 px-6 py-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-xl"></div>
          <div className="relative z-10">
            <h2 className="text-2xl font-bold leading-tight mb-2">{data.title}</h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                <DollarSign className="w-4 h-4 mr-1 text-green-300" />
                <span className="text-xl font-bold tracking-wide">{data.currency} {data.price}</span>
              </div>
              
              {(data.rating && data.rating > 0) ? (
                <div className="flex items-center gap-1 text-yellow-300">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-medium">{data.rating}</span>
                  {data.reviewCount && <span className="text-indigo-200 text-sm">({data.reviewCount} reviews)</span>}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Summary */}
            <section>
              <h3 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center">
                <FileText className="w-4 h-4 mr-2" /> Description Summary
              </h3>
              <p className="text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-200">
                {data.descriptionSummary || "No description summary available."}
              </p>
            </section>

            {/* Specifications Table */}
            <section>
              <h3 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center">
                <Box className="w-4 h-4 mr-2" /> Technical Specifications
              </h3>
              {data.specifications.length > 0 ? (
                <div className="overflow-hidden border border-slate-200 rounded-lg">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Parameter</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {data.specifications.map((spec, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{spec.key}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-400 italic">No detailed specifications found.</p>
              )}
            </section>
          </div>

          {/* Sidebar Column: Variants */}
          <div className="space-y-8">
            
            {/* Colors */}
            <section>
              <h3 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center">
                <Palette className="w-4 h-4 mr-2" /> Colors / Variants
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.colors.length > 0 ? (
                  data.colors.map((color, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-purple-50 text-purple-700 border border-purple-100 shadow-sm">
                      <div className="w-2 h-2 rounded-full bg-purple-400 mr-2"></div>
                      {color}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 text-sm">No color variations detected.</span>
                )}
              </div>
            </section>

            {/* Sizes */}
            <section>
              <h3 className="text-sm uppercase tracking-wider text-slate-500 font-semibold mb-3 flex items-center">
                <Ruler className="w-4 h-4 mr-2" /> Available Sizes
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.sizes.length > 0 ? (
                  data.sizes.map((size, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-sm font-medium hover:bg-slate-200 transition-colors">
                      {size}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 text-sm">No size information detected.</span>
                )}
              </div>
            </section>

            {/* Actions */}
            <div className="pt-6 border-t border-slate-200 mt-6 flex flex-col gap-3">
               <button 
                  onClick={handleExportCSV}
                  className="w-full py-3 px-4 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center justify-center group"
                >
                  <Download className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" /> 
                  Export to CSV
                </button>
               <button 
                  onClick={onReset}
                  className="w-full py-3 px-4 bg-white border-2 border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Analyze Another Product
                </button>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-8 text-center text-slate-400 text-sm">
        <p className="flex items-center justify-center gap-2">
          <CheckCircle className="w-4 h-4" /> Data extracted successfully using Gemini 2.5 Flash
        </p>
      </div>
    </div>
  );
};

export default ExtractionResult;