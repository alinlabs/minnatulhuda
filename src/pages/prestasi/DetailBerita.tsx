import { Calendar, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { LazyImage } from '../../components/LazyLoad';
import { translations, type Language } from '../../utils/translations';

export function DetailBeritaModal({
  language = 'id',
  article,
  onClose,
}: {
  language?: Language;
  article: any;
  onClose: () => void;
}) {
  const t = translations[language];

  return (
    <Modal isOpen={Boolean(article)} onClose={onClose} maxWidthClass="max-w-4xl">
      {article && (
        <div
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="bg-white dark:bg-slate-900 w-full max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-[1.75rem] rounded-b-none sm:rounded-3xl shadow-2xl relative"
        >
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-3 right-3 z-20 p-2 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:scale-110 active:scale-90 transition-all duration-200 ease-out cursor-pointer focus:outline-none"
          >
            <X className="w-[22px] h-[22px]" strokeWidth={1.75} />
          </button>

          <article className="rounded-[2rem] overflow-hidden">
            <div className="p-6 md:p-10 pb-6 pr-16 text-left rtl:text-right">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {article.category || t.home.section_news}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <Calendar className="w-3.5 h-3.5" />
                  {article.displayDate || article.date || ''}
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
                <LazyImage
                  src={article.image}
                  alt={article.title}
                  eager
                  wrapperClassName="relative w-full h-full overflow-hidden"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <div className="p-6 md:p-10 pt-8 text-left rtl:text-right">
              <div className="prose prose-slate dark:prose-invert max-w-none prose-emerald">
                <div
                  className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line text-sm md:text-base"
                  dangerouslySetInnerHTML={{
                    __html: article.content || article.description || `<p>${t.common.no_news_detail}</p>`,
                  }}
                />
                {article.sourceUrl && (
                  <div className="mt-8">
                    <a
                      href={article.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-bold transition-colors text-sm"
                    >
                      {t.common.read_source}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </article>
        </div>
      )}
    </Modal>
  );
}
