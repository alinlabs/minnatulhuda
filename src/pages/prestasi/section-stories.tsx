import React from 'react';
import { localize } from '../unit/shared';
import { Language } from '../../utils/translations';

interface StoriesSectionProps {
  t: any;
  localizedArticles: any[];
  setSelectedArticle: (article: any) => void;
  language: Language;
}

export const StoriesSection: React.FC<StoriesSectionProps> = ({ t, localizedArticles, setSelectedArticle, language }) => {
  return (
    <div className="container mx-auto px-4 pb-12 relative z-10 -mt-8">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-8 md:p-16 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 dark:bg-emerald-900/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 z-0"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-50 dark:bg-teal-900/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3 z-0"></div>

        <div className="text-center mb-16 relative z-10">
            <h3 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-6">{t.unit.stories_title}</h3>
            <div className="h-1.5 w-24 bg-emerald-500 mx-auto rounded-full"></div>
        </div>

        <div className="relative z-10 space-y-12">
            {localizedArticles.map((article: any, index: number) => (
                <div key={article.id || index} onClick={() => setSelectedArticle(article)} className="cursor-pointer group">
                      <div className={`flex flex-col md:flex-row gap-8 md:gap-12 items-center ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
                          {/* Image Side */}
                          <div className="w-full md:w-1/2 aspect-video md:aspect-[4/3] rounded-[2rem] overflow-hidden shadow-2xl relative">
                              <img 
                                  src={article.image} 
                                  alt={localize(article.title, language)} 
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                              />
                              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-all"></div>
                          </div>
                          
                          {/* Text Side */}
                          <div className="w-full md:w-1/2 text-center md:text-left rtl:md:text-right">
                              <h4 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-4 leading-tight group-hover:text-emerald-700 transition-colors">
                                  {localize(article.title, language)}
                              </h4>
                              <p className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed mb-6 font-light">
                                  {localize(article.teaser, language)}
                              </p>
                              <span className="inline-flex items-center text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest border-b-2 border-emerald-600 pb-1 group-hover:border-emerald-400 transition-colors">
                                  {t.unit.read_story}
                                  <svg className={`w-4 h-4 transform group-hover:translate-x-1 transition-transform ${language === 'ar' ? 'mr-2 rotate-180 group-hover:-translate-x-1' : 'ml-2'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
                              </span>
                          </div>
                      </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};
