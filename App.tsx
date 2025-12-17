import React, { useState } from 'react';
import { extractProductData } from './services/geminiService';
import { ProductData, ExtractionState, InputMode } from './types';
import InputForm from './components/InputForm';
import ExtractionResult from './components/ExtractionResult';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<ExtractionState>({
    isLoading: false,
    data: null,
    error: null,
  });

  const handleAnalyze = async (content: string, mode: InputMode) => {
    setState({ isLoading: true, data: null, error: null });
    try {
      const result = await extractProductData(content, mode);
      setState({ isLoading: false, data: result, error: null });
    } catch (err: any) {
      setState({ 
        isLoading: false, 
        data: null, 
        error: err.message || "An unexpected error occurred." 
      });
    }
  };

  const handleReset = () => {
    setState({ isLoading: false, data: null, error: null });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Background decoration */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/50 via-slate-50 to-slate-50"></div>
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-200/30 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        {/* Error Alert */}
        {state.error && (
          <div className="mb-6 mx-auto max-w-3xl animate-fade-in-down">
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-sm flex items-start">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Extraction Failed</h3>
                <p className="mt-1 text-sm text-red-700">{state.error}</p>
                <button 
                  onClick={() => setState(s => ({ ...s, error: null }))}
                  className="mt-2 text-xs font-semibold text-red-600 hover:text-red-800 underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Switcher */}
        {!state.data ? (
          <InputForm onAnalyze={handleAnalyze} isLoading={state.isLoading} />
        ) : (
          <ExtractionResult data={state.data} onReset={handleReset} />
        )}
      </div>
      
      {/* Footer */}
      <footer className="relative z-10 mt-12 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Smart Product Extractor. Powered by Gemini 2.5 Flash.</p>
      </footer>
    </div>
  );
};

export default App;