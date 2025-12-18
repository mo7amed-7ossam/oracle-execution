
import React from 'react';
import { GeminiResponse } from '../types';

interface AssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: GeminiResponse | null;
  loading: boolean;
  topic: string;
}

export const AssistantModal: React.FC<AssistantModalProps> = ({ isOpen, onClose, data, loading, topic }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-in slide-in-from-bottom-8 duration-500">
        
        {/* Header */}
        <div className="p-5 sm:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center text-white shadow-lg">
              <i className="fas fa-wand-magic-sparkles text-lg sm:text-2xl"></i>
            </div>
            <div className="text-right">
              <h2 className="text-lg sm:text-2xl font-black text-slate-800 tracking-tight leading-none mb-1">المساعد الذكي</h2>
              <p className="text-[9px] sm:text-sm text-blue-500 font-bold truncate max-w-[150px] sm:max-w-none">{topic}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 hover:bg-slate-200/50 rounded-full transition-colors flex items-center justify-center">
            <i className="fas fa-times text-slate-400"></i>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-8 overflow-y-auto flex-1 custom-scrollbar space-y-6 sm:space-y-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-4 border-blue-50 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-slate-400 text-xs font-bold animate-pulse">جاري التحليل...</p>
            </div>
          ) : data ? (
            <>
              <section className="text-right">
                <h3 className="text-sm sm:text-lg font-black text-slate-800 mb-3 flex items-center gap-2">
                  <span className="w-1 h-5 bg-blue-500 rounded-full"></span>
                  الشرح المبسط
                </h3>
                <div className="text-slate-600 leading-relaxed text-sm sm:text-base bg-blue-50/30 p-4 sm:p-6 rounded-2xl border border-blue-100/50">
                  {data.explanation}
                </div>
              </section>

              {data.exampleCode && (
                <section>
                  <h3 className="text-sm sm:text-lg font-black text-slate-800 mb-3 flex items-center gap-2 text-right">
                    <span className="w-1 h-5 bg-indigo-500 rounded-full"></span>
                    كود للتجربة
                  </h3>
                  <div className="relative group">
                    <pre className="bg-slate-900 text-blue-300 p-5 sm:p-8 rounded-2xl overflow-x-auto text-[10px] sm:text-xs font-mono shadow-xl ltr-content" dir="ltr">
                      {data.exampleCode}
                    </pre>
                  </div>
                </section>
              )}

              <section className="text-right">
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 p-5 rounded-2xl relative overflow-hidden">
                  <h3 className="text-sm sm:text-lg font-black text-orange-800 mb-1 relative z-10">تحدي سريع</h3>
                  <p className="text-orange-700/80 text-xs sm:text-sm leading-relaxed relative z-10">
                    {data.exercise}
                  </p>
                </div>
              </section>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-100 flex justify-center">
          <button 
            onClick={onClose}
            className="w-full sm:w-auto px-10 py-3 bg-slate-900 text-white rounded-xl text-xs font-black shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            فهمت، لنكمل!
          </button>
        </div>
      </div>
      <style>{`
        .ltr-content { direction: ltr; text-align: left; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  );
};
