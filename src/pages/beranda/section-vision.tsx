import React, { useState, useEffect } from 'react';
import { Section, getLocalizedContent } from './shared';
import { Language, translations } from '../../utils/translations';

export const VisionMissionSection: React.FC<{ language: Language, data: any, localizedMission: string[] }> = ({ language, data, localizedMission }) => {
    const t = translations[language];
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % localizedMission.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [localizedMission.length]);

    return (
        <Section id="visi-misi" className="bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-hidden">
                {/* Visi */}
                <div className="text-center max-w-5xl mx-auto mb-10 md:mb-16 animate-fade-in-up">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest uppercase text-xs bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-4 py-1.5 rounded-full mb-6 inline-block shadow-sm">
                        {t.home.tab_vision}
                    </span>
                    <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-lora font-medium leading-relaxed text-slate-800 dark:text-slate-100 italic px-4">
                        "{getLocalizedContent(data.vision, language)}"
                    </h3>
                </div>

                {/* Misi */}
                <div className="w-full">
                    <div className="text-center mb-12">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest uppercase text-xs bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-4 py-1.5 rounded-full mb-4 inline-block shadow-sm">
                            {t.home.tab_mission}
                        </span>
                        <h2 className="text-2xl md:text-4xl font-bold text-slate-800 dark:text-slate-100 font-lora">{t.home.section_vision}</h2>
                    </div>
                    
                    {/* Desktop & Mobile Container */}
                    <div className="px-4 md:px-0">
                        <div className="overflow-hidden md:overflow-visible">
                            <div 
                                className="flex md:grid md:grid-cols-3 gap-0 md:gap-6 lg:gap-8 transition-transform duration-500 ease-in-out max-md:[transform:translateX(var(--slide-pos))]"
                                style={{ '--slide-pos': `-${currentSlide * 100}%` } as React.CSSProperties}
                            >
                                {localizedMission.map((item: string, index: number) => {
                                    const ICONS = [
                                        <svg key="icon1" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
                                        <svg key="icon2" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
                                        <svg key="icon3" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                    ];
                                    return (
                                        <div key={index} className="w-full shrink-0 flex-none md:w-auto px-2 md:px-0">
                                            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group flex flex-col sm:flex-row gap-5 items-start h-full">
                                                <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 bg-emerald-50 dark:bg-slate-800 rounded-xl md:rounded-2xl flex items-center justify-center text-xl font-black text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                                                    {ICONS[index % ICONS.length]}
                                                </div>
                                                <p className="text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                                                    {item}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                        {/* Mobile Indicators */}
                        <div className="flex md:hidden justify-center gap-2 mt-6">
                            {localizedMission.map((_, idx) => (
                                <button
                                    key={`dot-${idx}`}
                                    onClick={() => setCurrentSlide(idx)}
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                        currentSlide === idx 
                                        ? 'w-6 bg-emerald-500' 
                                        : 'w-2 bg-emerald-200 dark:bg-slate-700'
                                    }`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
        </Section>
    );
};
