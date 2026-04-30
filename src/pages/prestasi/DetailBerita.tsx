import React, { useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import { Language } from '../../utils/translations';

export const DetailBeritaModal: React.FC<{ language: Language, article: any, onClose: () => void }> = ({ article, onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  if (!article) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in-fast" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative animate-scale-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-full flex items-center justify-center transition-colors">
          <X className="w-5 h-5" />
        </button>

        <article className="rounded-[2rem] overflow-hidden">
          <div className="p-6 md:p-10 pb-6 pr-16 text-left rtl:text-right">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                {article.category || 'Berita'}
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {article.date || 'Terbaru'}
              </span>
            </div>
            
            <h1 className="text-2xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 font-lora mb-4 leading-tight">
              {article.title}
            </h1>
            
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed font-lora italic bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
              {article.summary || article.content?.substring(0, 150) || article.description}
            </p>
          </div>

          {article.image && (
            <div className="w-full h-48 sm:h-64 md:h-80 bg-slate-100 dark:bg-slate-800 relative shrink-0">
              <img 
                src={article.image} 
                alt={article.title} 
                className="w-full h-full object-cover object-center"
              />
            </div>
          )}
          
          <div className="p-6 md:p-10 pt-8 text-left rtl:text-right">
            <div className="prose prose-slate dark:prose-invert max-w-none prose-emerald">
              <div 
                className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line text-sm md:text-base"
                dangerouslySetInnerHTML={{ __html: article.content || article.description || '<p>Detail berita tidak tersedia.</p>' }}
              />
              {article.sourceUrl && (
                <div className="mt-8">
                  <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-colors text-sm">
                    Baca Berita Asli
                  </a>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
