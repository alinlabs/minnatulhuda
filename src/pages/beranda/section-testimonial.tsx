import React, { useRef } from 'react';
import { Section, StarRating, useAutoScroll } from './shared';
import { Language, translations } from '../../utils/translations';

export const TestimonialSection: React.FC<{ language: Language; localizedTestimonials: any[] }> = ({ language, localizedTestimonials }) => {
    const t = translations[language];
    const testiScrollRef = useRef<HTMLDivElement>(null);
    useAutoScroll(testiScrollRef, 7000);

    return (
        <Section id="testimoni" title={t.home.section_testi} className="overflow-visible">
            <div 
                ref={testiScrollRef}
                className="mt-8 flex md:grid md:grid-cols-3 gap-4 md:gap-8 pt-4 pb-8 px-2 overflow-x-auto md:overflow-visible snap-x md:snap-none scrollbar-hide"
            >
                {localizedTestimonials.map((testi: any, index: number) => (
                    <div key={index} className="w-[85vw] md:w-full flex-shrink-0 snap-center mx-auto md:mx-0 h-full">
                        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-6 md:p-8 rounded-3xl shadow-lg border border-slate-100 dark:border-slate-700 relative flex flex-col h-full group hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                            
                            <div className="flex flex-col items-center mb-6">
                                <div className="w-20 h-20 rounded-full border-4 border-emerald-50 dark:border-slate-700 shadow-sm overflow-hidden bg-slate-200 mb-4">
                                    <img src={testi.image} alt={testi.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="text-center">
                                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-base md:text-lg">{testi.name}</h4>
                                    <p className="text-emerald-600 font-bold uppercase text-[10px] md:text-xs tracking-wider">{testi.role}</p>
                                </div>
                            </div>
                            
                            <div className="text-center flex-grow flex flex-col items-center justify-center relative mb-6">
                                <p className="text-slate-600 dark:text-slate-300 italic text-sm leading-relaxed relative px-4">
                                    <span className="absolute -top-2 left-0 text-4xl text-emerald-100 dark:text-emerald-900/50 font-serif">"</span>
                                    {testi.quote}
                                    <span className="absolute -bottom-4 right-0 text-4xl text-emerald-100 dark:text-emerald-900/50 font-serif leading-none">"</span>
                                </p>
                            </div>
                            
                            <div className="flex justify-center mt-auto border-t border-dashed border-slate-200 dark:border-slate-700 pt-5">
                                <StarRating rating={testi.rating} />
                            </div>
                            
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
};
