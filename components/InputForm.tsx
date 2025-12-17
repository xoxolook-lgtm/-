import React, { useState } from 'react';
import { Search, Code, Type, Sparkles, Link as LinkIcon, Globe, AlertTriangle } from 'lucide-react';
import { InputMode } from '../types';

interface InputFormProps {
  onAnalyze: (content: string, mode: InputMode) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onAnalyze, isLoading }) => {
  const [mode, setMode] = useState<InputMode>('url');
  const [inputContent, setInputContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputContent.trim()) {
      onAnalyze(inputContent, mode);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-8">
          <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600">
            <Search className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Product Data Extractor</h1>
          <p className="text-slate-500 max-w-lg mx-auto">
            Extract structured data from Taobao, Tmall, Amazon, or any product page. 
          </p>
        </div>

        {/* Tabs */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-6">
          <button
            onClick={() => setMode('url')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              mode === 'url' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            Product URL
          </button>
          <button
            onClick={() => setMode('text')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              mode === 'text' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Code className="w-4 h-4" />
            Paste Text / HTML
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="input-content" className="block text-sm font-semibold text-slate-700">
              {mode === 'url' ? 'Product Link' : 'Product Source Content'}
            </label>
            
            {mode === 'url' ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Globe className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="url"
                  id="input-content"
                  className="w-full pl-11 pr-4 py-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-shadow shadow-inner font-medium"
                  placeholder="https://item.taobao.com/item.htm?id=..."
                  value={inputContent}
                  onChange={(e) => setInputContent(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            ) : (
              <textarea
                id="input-content"
                rows={8}
                className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-y transition-shadow shadow-inner font-mono text-sm"
                placeholder="Open the product page, press Ctrl+A then Ctrl+C, and paste here..."
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                disabled={isLoading}
              />
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading || !inputContent.trim()}
            className={`w-full py-4 px-6 rounded-xl font-bold text-lg text-white shadow-lg transition-all transform hover:-translate-y-0.5
              ${isLoading || !inputContent.trim() 
                ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:shadow-indigo-500/30'
              } flex items-center justify-center gap-3`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                {mode === 'url' ? 'Searching & Extracting...' : 'Analyzing Content...'}
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                {mode === 'url' ? 'Fetch & Extract' : 'Analyze Product'}
              </>
            )}
          </button>
        </form>

        <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
          <div className="flex gap-3 text-xs text-slate-600">
             <div className="mt-0.5 min-w-[16px] text-lg">💡</div>
             <div>
               <p className="font-semibold mb-1">Tip for Taobao / Tmall Users:</p>
               <p>
                 Product URLs are processed using Google Search. If the product is new or requires a login, the search might fail. 
               </p>
             </div>
          </div>
          {mode === 'url' && (
             <div className="flex gap-3 text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-100">
               <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
               <p>
                 If "URL Mode" returns no results, switch to the <strong>"Paste Text / HTML"</strong> tab. Simply copy the entire webpage content (Ctrl+A, Ctrl+C) and paste it there for 100% accuracy.
               </p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InputForm;