import React, { useState } from 'react';
import { Section, getLocalizedContent } from './shared';
import { Language, translations } from '../../utils/translations';
import { ChevronDown } from 'lucide-react';
import { ProtectedVideoPlayer } from '../../components/ProtectedVideoPlayer';

export const ProfileSection: React.FC<{ language: Language, data: any }> = ({ language, data }) => {
    const t = translations[language];
    const [isExpanded, setIsExpanded] = useState(false);

    const previewPrefix =
        language === 'en'
            ? 'Minnatul Huda Islamic Boarding School'
            : language === 'ar'
              ? 'معهد منة الهدى'
              : 'Ponpes Minnatul Huda';
    const moreLabel =
        language === 'en' ? 'Read more' : language === 'ar' ? 'المزيد' : 'Selengkapnya';
    const lessLabel =
        language === 'en' ? 'Show less' : language === 'ar' ? 'أقل' : 'Tutup';

    return (
        <Section id="yayasan-kami" className="bg-white dark:bg-slate-900 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                    <div className="contents lg:flex lg:flex-col lg:gap-8">
                        <div className="order-1 lg:order-none">
                            <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora leading-tight">
                                {t.home.hero_title}
                            </h2>
                        </div>
                        <div className="order-4 lg:order-none">
                            {isExpanded ? (
                                <div className="space-y-2">
                                    <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm md:text-[15px] text-justify">
                                        {getLocalizedContent(data.profile, language)}
                                    </p>
                                    <button
                                        type="button"
                                        aria-expanded={isExpanded}
                                        onClick={() => setIsExpanded(false)}
                                        className="inline-flex items-center gap-1 text-sm md:text-[15px] font-normal text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                    >
                                        <span>{lessLabel}</span>
                                        <ChevronDown className="w-4 h-4 rotate-180 transition-transform duration-200" />
                                    </button>
                                </div>
                            ) : (
                                <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm md:text-[15px]">
                                    <span>{previewPrefix} ... </span>
                                    <button
                                        type="button"
                                        aria-expanded={isExpanded}
                                        onClick={() => setIsExpanded(true)}
                                        className="inline-flex items-center gap-0.5 align-baseline text-sm md:text-[15px] font-normal text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer"
                                    >
                                        <span>{moreLabel}</span>
                                        <ChevronDown className="w-4 h-4 shrink-0 self-center" />
                                    </button>
                                </p>
                            )}
                        </div>
                        <div className="order-3 lg:order-none">
                            <div className="grid grid-cols-3 gap-3 md:gap-4">
                               <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 md:p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex flex-col justify-center text-center items-center">
                                   <div className="text-xl md:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-lora mb-1 md:mb-2">450+</div>
                                   <div className="text-[10px] md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-tight">{t.home.total_students}</div>
                               </div>
                               <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 md:p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex flex-col justify-center text-center items-center">
                                   <div className="text-xl md:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-lora mb-1 md:mb-2">700+</div>
                                   <div className="text-[10px] md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-tight">{t.home.total_alumni}</div>
                               </div>
                               <div className="bg-emerald-50 dark:bg-emerald-900/20 p-3 md:p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800 flex flex-col justify-center text-center items-center">
                                   <div className="text-xl md:text-3xl font-bold text-emerald-600 dark:text-emerald-400 font-lora mb-1 md:mb-2">30+</div>
                                   <div className="text-[10px] md:text-sm text-slate-600 dark:text-slate-400 font-medium leading-tight">{t.home.teachers}</div>
                               </div>
                            </div>
                        </div>
                    </div>
                    <div className="order-2 lg:order-none relative">
                       <ProtectedVideoPlayer
                         src="/api/media/stream/profile"
                         poster="/gambar/thumbnail_videoprofil.webp"
                         posterAlt={t.common.video_profile}
                         language={language}
                       />
                    </div>
                </div>
            </div>
        </Section>
    );
};
