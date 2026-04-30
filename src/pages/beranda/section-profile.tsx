import React, { useState } from 'react';
import { Section, getLocalizedContent } from './shared';
import { Language, translations } from '../../utils/translations';
import { Play } from 'lucide-react';

export const ProfileSection: React.FC<{ language: Language, data: any }> = ({ language, data }) => {
    const t = translations[language];
    const [isPlaying, setIsPlaying] = useState(false);

    return (
        <Section id="yayasan-kami" className="bg-white dark:bg-slate-900 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
                    <div className="contents lg:flex lg:flex-col lg:gap-8">
                        <div className="order-1 lg:order-none">
                            <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora leading-tight">
                                Pondok Pesantren Minnatul Huda
                            </h2>
                        </div>
                        <p className="order-4 lg:order-none text-slate-600 dark:text-slate-400 leading-relaxed text-base md:text-lg">
                            {getLocalizedContent(data.profile, language)}
                        </p>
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
                       <div className="aspect-video rounded-[2rem] overflow-hidden shadow-2xl relative bg-slate-900">
                         {isPlaying ? (
                             <iframe 
                                 src="https://drive.google.com/file/d/1OwUpgBu95Pt0bRPlmlLEUnBV21uHKDyg/preview" 
                                 className="w-full h-full border-0" 
                                 allow="autoplay"
                                 allowFullScreen
                             ></iframe>
                         ) : (
                             <div 
                                className="w-full h-full relative cursor-pointer group" 
                                onClick={() => setIsPlaying(true)}
                             >
                                 <img 
                                     src="/gambar/thumbnail_videoprofil.webp" 
                                     alt="Video Profil" 
                                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                                 />
                                 <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                     <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/40 group-hover:scale-110 transition-transform shadow-xl">
                                         <Play className="w-8 h-8 md:w-10 md:h-10 ml-1 md:ml-1.5" fill="currentColor" />
                                     </div>
                                 </div>
                             </div>
                         )}
                       </div>
                    </div>
                </div>
            </div>
        </Section>
    );
};
