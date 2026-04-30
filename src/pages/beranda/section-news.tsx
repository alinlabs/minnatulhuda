import React, { useEffect } from 'react';
import { CloseIconGeneric, getLocalizedContent, ScrollAnimationWrapper } from './shared';
import { Language, translations } from '../../utils/translations';
// Use ExternalLinkIcon if needed; assume it's there
import { ExternalLinkIcon } from './shared';

export const NewsModal: React.FC<{ item: any, onClose: () => void; language: Language }> = ({ item, onClose, language }) => {
    useEffect(() => {
        if (item) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [item]);

    if (!item) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-fast" onClick={onClose}>
            <div className="relative max-w-3xl w-full bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                
                {/* Header Image */}
                <div className="relative h-56 md:h-72 flex-shrink-0">
                    <img src={item.image} alt={getLocalizedContent(item.title, language)} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>
                    <button onClick={onClose} className="absolute top-4 right-4 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all">
                        <CloseIconGeneric />
                    </button>
                    <div className="absolute bottom-4 left-4 md:left-8 right-4">
                        <span className="inline-block px-3 py-1 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-md mb-2 shadow-sm">
                            {getLocalizedContent(item.category, language)}
                        </span>
                        <h3 className="text-xl md:text-3xl font-bold text-white font-lora leading-tight text-shadow-lg">
                            {getLocalizedContent(item.title, language)}
                        </h3>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar">
                    <div className="flex items-center text-xs text-slate-500 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                        <span className="flex items-center gap-1 mr-4">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            {item.date}
                        </span>
                        {item.source && (
                            <a href={item.source} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-emerald-600 hover:underline font-bold">
                                Baca Sumber Asli <ExternalLinkIcon />
                            </a>
                        )}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base whitespace-pre-line">
                        {getLocalizedContent(item.description, language)}
                    </p>
                </div>
                
            </div>
        </div>
    );
};

export const NewsSection: React.FC<{ language: Language; visibleNews: any[]; isNewsExpanded: boolean; setIsNewsExpanded: (v: boolean) => void; onSelectNewsItem: (item: any) => void; totalNewsItems: number; noBackground?: boolean }> = ({ language, visibleNews, isNewsExpanded, setIsNewsExpanded, onSelectNewsItem, totalNewsItems, noBackground = false }) => {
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

                <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 overflow-x-auto md:overflow-visible gap-6 pb-4 md:pb-0 snap-x snap-mandatory scrollbar-hide">
                    {visibleNews.map((news: any, index: number) => {
                        return (
                            <div 
                                key={index} 
                                className={`flex-shrink-0 w-[85vw] sm:w-[320px] md:w-auto snap-center h-full`}
                            >
                                <div className="h-full">
                                    <div 
                                        onClick={() => onSelectNewsItem(news)}
                                        className="group rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 cursor-pointer flex flex-col h-full select-none"
                                    >
                                        {/* Image */}
                                        <div className="w-full relative aspect-[16/10] overflow-hidden flex-shrink-0">
                                            <img src={news.image} alt={news.title} className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-80"></div>
                                            <div className="absolute top-4 left-4 bg-emerald-600/90 backdrop-blur-md px-3 py-1.5 rounded-md text-[10px] font-bold text-white uppercase tracking-wider shadow-sm">
                                                {news.category}
                                            </div>
                                        </div>
                                        
                                        {/* Content */}
                                        <div className="p-5 flex flex-col flex-grow relative">
                                            <div className="flex items-center text-xs text-slate-500 mb-2 font-medium">
                                                <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                                                <span>{news.date}</span>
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
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
