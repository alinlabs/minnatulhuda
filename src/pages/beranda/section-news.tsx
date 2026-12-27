import { Modal } from '../../components/Modal';
import { LazyImage } from '../../components/LazyLoad';
import { CloseIconGeneric, getLocalizedContent, ExternalLinkIcon } from './shared';
import { Language, translations } from '../../utils/translations';

export function NewsModal({ item, onClose, language }: { item: any; onClose: () => void; language: Language }) {
  return (
    <Modal isOpen={Boolean(item)} onClose={onClose} maxWidthClass="max-w-3xl">
      {item && (
        <div className="relative w-full bg-white dark:bg-slate-900 rounded-t-[1.75rem] rounded-b-none sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 border-b-0 sm:border-b max-h-[92dvh] sm:max-h-[90vh] flex flex-col">
          {/* Header Image */}
          <div className="relative h-56 md:h-72 flex-shrink-0">
            <LazyImage src={item.image} alt={getLocalizedContent(item.title, language)} eager wrapperClassName="relative w-full h-full overflow-hidden" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent z-10"></div>
            <button
              onClick={onClose}
              aria-label={translations[language].common.close}
              className="absolute top-3 right-3 z-20 p-2 flex items-center justify-center text-white/95 hover:text-white hover:scale-110 active:scale-90 transition-all duration-200 ease-out drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] cursor-pointer focus:outline-none"
            >
              <CloseIconGeneric className="w-[22px] h-[22px]" />
            </button>
            <div className="absolute bottom-4 left-4 md:left-8 right-4 z-20">
              <span className="inline-block px-3 py-1 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-md mb-2 shadow-sm">
                {getLocalizedContent(item.category, language)}
              </span>
              <h3 className="text-xl md:text-3xl font-bold text-white font-lora leading-tight text-shadow-lg">
                {getLocalizedContent(item.title, language)}
              </h3>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar" dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="flex items-center text-xs text-slate-500 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1 mr-4 rtl:mr-0 rtl:ml-4">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                {item.displayDate || item.date}
              </span>
              {(item.source || item.sourceUrl) && (
                <a href={item.source || item.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-emerald-600 hover:underline font-bold">
                  {translations[language].common.read_source} <ExternalLinkIcon />
                </a>
              )}
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base whitespace-pre-line">
              {getLocalizedContent(item.description, language)}
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}

export function NewsSection({ language, visibleNews, onSelectNewsItem, noBackground = false }: { language: Language; visibleNews: any[]; isNewsExpanded?: boolean; setIsNewsExpanded?: (v: boolean) => void; onSelectNewsItem: (item: any) => void; totalNewsItems?: number; noBackground?: boolean }) {
    const t = translations[language];

    return (
        <div className={noBackground ? "w-full py-10" : "w-full bg-slate-50/50 dark:bg-slate-900/50 border-y border-slate-100 dark:border-slate-800 py-10 md:py-16"}>
            <div className="container mx-auto px-4 sm:px-6">
                
                {/* Header Style Like Gallery */}
                <div className="flex justify-between items-center mb-8 md:mb-12 border-b border-slate-100 dark:border-slate-800 pb-4">
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight font-lora">
                        {t.home.section_news}
                    </h2>
                    {/* Tombol Lihat Selengkapnya dihapus sesuai permintaan */}
                </div>

                <div
                    style={{ touchAction: 'pan-x pan-y' }}
                    className="flex md:grid md:grid-cols-2 lg:grid-cols-4 items-stretch overflow-x-auto overflow-y-hidden overscroll-x-contain md:overflow-visible md:snap-none gap-6 pb-4 md:pb-0 snap-x snap-proximity scrollbar-hide"
                >
                    {visibleNews.map((news: any, index: number) => {
                        const itemKey = news.image || news.title || index;
                        return (
                            <div 
                                key={itemKey} 
                                className="flex-shrink-0 w-[85vw] sm:w-[320px] md:w-auto snap-center flex flex-col self-stretch"
                            >
                                <div 
                                    onClick={() => onSelectNewsItem(news)}
                                    className="group rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 cursor-pointer flex flex-col flex-1 select-none shadow-sm hover:shadow-md transition-shadow duration-200"
                                >
                                    {/* Image */}
                                    <div className="w-full relative aspect-[16/10] overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-slate-800">
                                        <LazyImage
                                            src={news.image}
                                            alt={news.title}
                                            wrapperClassName="relative w-full h-full overflow-hidden"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-80 z-10 pointer-events-none"></div>
                                        <div className="absolute top-4 left-4 bg-emerald-600/95 px-3 py-1.5 rounded-md text-[10px] font-bold text-white uppercase tracking-wider shadow-sm z-20">
                                            {news.category}
                                        </div>
                                    </div>
                                    
                                    {/* Content */}
                                    <div className="p-5 flex flex-col flex-grow relative" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                                        <div className="flex items-center text-xs text-slate-500 mb-2 font-medium">
                                            <svg className="w-3.5 h-3.5 mr-1 rtl:mr-0 rtl:ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                            <span>{news.displayDate || news.date}</span>
                                        </div>
                                        <h3 className="font-bold text-slate-900 dark:text-slate-100 leading-tight mb-2 line-clamp-2 text-base md:text-lg">
                                            {news.title}
                                        </h3>
                                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                                            {news.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
