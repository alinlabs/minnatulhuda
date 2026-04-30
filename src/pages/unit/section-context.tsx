import React, { useState, useEffect } from 'react';
import { Icons, localize } from './shared';
import { Language } from '../../utils/translations';
import { useNavigate } from 'react-router-dom';

interface ContextSectionProps {
  data: any;
  currentUnit: any;
  activeTab: string;
  handleTabChange: (tab: string) => void;
  isBlur: boolean;
  t: any;
  isVideoPlaying: boolean;
  setIsVideoPlaying: (v: boolean) => void;
  localizedMission: any[];
  localizedPrograms: any[];
  language: Language;
}

export const ContextSection: React.FC<ContextSectionProps> = ({
  data, currentUnit, activeTab, handleTabChange, isBlur, t, 
  isVideoPlaying, setIsVideoPlaying, 
  localizedMission, localizedPrograms, language
}) => {
  const navigate = useNavigate();
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const [maxChars, setMaxChars] = useState(150);

  useEffect(() => {
    setIsDescExpanded(false);
    const updateMaxChars = () => {
      setMaxChars(window.innerWidth < 768 ? 160 : window.innerWidth < 1024 ? 250 : 350);
    };
    updateMaxChars();
    window.addEventListener('resize', updateMaxChars);
    return () => window.removeEventListener('resize', updateMaxChars);
  }, [currentUnit]);

  const descStr = localize(currentUnit.desc, language) || '';
  const requiresTruncation = descStr.length > maxChars;
  const displayText = !isDescExpanded && requiresTruncation 
    ? descStr.slice(0, maxChars).trim() + '...' 
    : descStr;

  return (
    <div className="relative">
      {/* MI BLUR OVERLAY */}
      {isBlur && (
        <div className="absolute inset-0 z-40 flex items-start justify-center pt-32 backdrop-blur-lg bg-white/60 dark:bg-slate-900/80">
          <div className="bg-white dark:bg-slate-800 p-10 rounded-[2.5rem] shadow-2xl text-center max-w-md border border-emerald-100 dark:border-slate-700 animate-bounce-subtle mx-4">
            <div className="mx-auto bg-emerald-100 dark:bg-emerald-900/30 w-24 h-24 rounded-full flex items-center justify-center mb-6">
              <Icons.lock />
            </div>
            <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 font-lora mb-2">{t.unit.blur_title}</h3>
            <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              {t.unit.blur_desc}
            </p>
            <button onClick={() => handleTabChange('mtsn2_purwakarta')} className="px-8 py-3 bg-emerald-600 text-white rounded-full font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-200 dark:shadow-none">
              {t.unit.btn_other_unit}
            </button>
          </div>
        </div>
      )}

      <div className={`container mx-auto px-4 pb-10 pt-0 space-y-10 md:space-y-16 transition-all duration-500 relative z-30 -mt-2 sm:-mt-6 ${isBlur ? 'filter blur-sm select-none h-[600px] overflow-hidden' : ''}`}>
          
          {/* A. Identitas & Kepala Sekolah */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 md:p-12 shadow-soft border border-slate-100 dark:border-slate-800">
              <div className="grid lg:grid-cols-5 gap-12 items-center">
                  <div className="lg:col-span-3 space-y-6">
                      <div className="flex flex-col gap-6">
                          <div className="flex flex-row items-center sm:items-start gap-4 sm:gap-6">
                              <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 bg-slate-50 dark:bg-slate-800 rounded-2xl p-3 sm:p-4 flex items-center justify-center border border-slate-100 dark:border-slate-700 shadow-sm">
                                  <img src={currentUnit.logoImg || data.logo} alt="Logo" className="w-full h-full object-contain" />
                              </div>
                              <div className="flex flex-col justify-center sm:pt-1">
                                  <span className="inline-block self-start px-3 py-1 sm:px-4 sm:py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[10px] sm:text-xs font-bold rounded-full mb-1.5 sm:mb-3 uppercase tracking-wider">
                                      {t.unit.founded} 2008
                                  </span>
                                  <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora leading-tight">
                                      {localize(currentUnit.name, language)}
                                  </h2>
                              </div>
                          </div>
                          <div className="relative max-w-2xl cursor-pointer" onClick={() => setIsDescExpanded(!isDescExpanded)}>
                              <p className="text-sm md:text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed transition-all duration-300">
                                  {displayText}
                                  {!isDescExpanded && requiresTruncation && (
                                      <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-1 hover:underline whitespace-nowrap">
                                          selengkapnya
                                      </span>
                                  )}
                                  {isDescExpanded && requiresTruncation && (
                                      <span className="text-emerald-600 dark:text-emerald-400 font-bold ml-2 hover:underline whitespace-nowrap">
                                          Sembunyikan
                                      </span>
                                  )}
                              </p>
                          </div>
                      </div>
                  </div>

                  <div className="lg:col-span-2">
                      <div className="relative bg-gradient-to-br from-emerald-50 to-white dark:from-slate-800 dark:to-slate-900 p-8 rounded-[2rem] border border-emerald-100 dark:border-slate-700 shadow-lg text-center group hover:-translate-y-1 transition-transform duration-300">
                          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                              <Icons.leaf />
                          </div>
                          <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-44 lg:h-44 shrink-0 mx-auto rounded-full p-1.5 sm:p-2 bg-white dark:bg-slate-700 shadow-md mb-4 lg:mb-6 relative">
                              <img 
                                  src={currentUnit.headmasterImg} 
                                  alt="Headmaster" 
                                  className="w-full h-full rounded-full object-cover shrink-0"
                              />
                              <div className="absolute bottom-1 right-1 lg:bottom-2 lg:right-2 w-6 h-6 lg:w-8 lg:h-8 bg-emerald-500 rounded-full border-2 lg:border-4 border-white dark:border-slate-700 flex items-center justify-center text-white text-[10px] lg:text-xs">
                                  <svg className="w-3 h-3 lg:w-4 lg:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                              </div>
                          </div>
                          <h3 className="text-lg lg:text-xl font-bold text-slate-800 dark:text-slate-100 leading-tight mb-1">{currentUnit.headmasterName}</h3>
                          <p className="text-xs lg:text-sm font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wide">{t.unit.headmaster}</p>
                      </div>
                  </div>
              </div>
          </div>

          {/* B. Bento Grid: Video & Visi Misi */}
          <div className="flex flex-col gap-8">
              <div className="grid lg:grid-cols-2 gap-8">
                  {/* Video Card */}
                  <div className="bg-slate-900 rounded-[2rem] overflow-hidden shadow-2xl relative group aspect-video w-full lg:h-full flex items-center justify-center">
                      {isVideoPlaying ? (
                          <iframe
                              width="100%"
                              height="100%"
                              src="https://drive.google.com/file/d/1OwUpgBu95Pt0bRPlmlLEUnBV21uHKDyg/preview"
                              title="Video Profil"
                              frameBorder="0"
                              allow="autoplay"
                              allowFullScreen
                              className="w-full h-full border-0 lg:absolute lg:inset-0"
                          ></iframe>
                      ) : (
                          <div className="w-full h-full cursor-pointer relative lg:absolute lg:inset-0" onClick={() => setIsVideoPlaying(true)}>
                              <img
                                  src="/gambar/thumbnail_videoprofil.webp"
                                  alt="Video Profil"
                                  className="w-full h-full object-cover opacity-80 group-hover:opacity-60 transition-opacity duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/40 group-hover:scale-110 transition-transform shadow-xl">
                                      <Icons.play className="w-8 h-8 md:w-10 md:h-10 ml-1 md:ml-1.5" />
                                  </div>
                              </div>
                          </div>
                      )}
                  </div>

                  {/* Visi */}
                  <div className="flex flex-col items-start justify-center relative bg-transparent py-4 text-left rtl:text-right h-full">
                      
                      {/* Visi Content */}
                      <div className="w-full relative z-10 flex flex-col justify-center h-full">
                          <div className="flex items-center gap-4 mb-6">
                              <div className="h-0.5 w-12 bg-emerald-500 rounded-full"></div>
                              <span className="inline-block text-sm font-bold tracking-[0.2em] uppercase text-emerald-600 dark:text-emerald-400">
                                  {t.unit.vision}
                              </span>
                          </div>
                          <div className="relative w-full">
                              <span className={`text-6xl md:text-8xl text-emerald-100 dark:text-emerald-900/30 font-serif absolute -top-8 ${language === 'ar' ? '-right-6' : '-left-6'}`}>"</span>
                              <p className={`text-xl md:text-2xl lg:text-3xl font-lora font-medium text-slate-800 dark:text-slate-100 leading-snug z-10 relative ${language === 'ar' ? 'pr-6' : 'pl-6'} italic mt-4`}>
                                  {localize(currentUnit.vision, language)}
                              </p>
                          </div>
                      </div>
                  </div>
              </div>

              {/* Misi Card */}
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 lg:p-10 border border-slate-100 dark:border-slate-800 shadow-soft flex flex-col items-start relative overflow-hidden h-full">
                  <div className="absolute top-0 right-0 p-8 opacity-5">
                      <Icons.grid />
                  </div>
                  
                  {/* Misi */}
                  <div className="w-full relative z-10">
                      <div className="flex items-center gap-4 mb-6">
                          <span className="inline-block py-1 px-4 text-xs font-bold tracking-widest uppercase bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full">
                              {t.unit.mission}
                          </span>
                      </div>
                      <ul className="flex overflow-x-auto md:grid md:grid-cols-2 gap-4 md:gap-x-8 md:gap-y-4 w-full text-left rtl:text-right snap-x scrollbar-hide pb-4 md:pb-0">
                          {localizedMission.map((item: string, index: number) => (
                              <li key={index} className="flex items-start text-slate-600 dark:text-slate-300 group bg-slate-50 dark:bg-slate-800/50 p-4 md:p-5 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-emerald-200 transition-colors shrink-0 w-[90%] md:w-auto snap-start">
                                  <span className={`w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex flex-shrink-0 items-center justify-center text-sm font-bold mt-0.5 group-hover:bg-emerald-600 group-hover:text-white transition-colors ${language === 'ar' ? 'ml-4' : 'mr-4'}`}>{index + 1}</span>
                                  <span className="text-sm md:text-base leading-relaxed">{item}</span>
                              </li>
                          ))}
                      </ul>
                  </div>
              </div>
          </div>

           {/* C. Program Unggulan (Grid Cards) */}
           <section>
              <div className="flex items-center gap-4 mb-10">
                  <div className="h-10 w-1.5 bg-emerald-500 rounded-full"></div>
                  <div className="text-left rtl:text-right">
                      <h3 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-slate-100 font-lora">
                          {t.unit.programs}
                      </h3>
                      <p className="text-sm font-medium text-slate-500 mt-1 uppercase tracking-wider">{localize(currentUnit.short, language)}</p>
                  </div>
              </div>
              
              <div className="flex overflow-x-auto md:grid md:grid-cols-2 lg:flex lg:flex-row lg:flex-wrap lg:justify-between gap-4 md:gap-6 w-full snap-x scrollbar-hide pb-4 md:pb-0">
                  {localizedPrograms.map((prog: any, idx: number) => {
                      const IconComponent = Icons[prog.icon] || Icons.book;
                      const bgColors = [
                          "bg-blue-50 dark:bg-blue-900/20 text-blue-600",
                          "bg-purple-50 dark:bg-purple-900/20 text-purple-600",
                          "bg-amber-50 dark:bg-amber-900/20 text-amber-600",
                          "bg-rose-50 dark:bg-rose-900/20 text-rose-600"
                      ];
                      const colorClass = bgColors[idx % bgColors.length];

                      return (
                          <div key={idx} className="shrink-0 w-[85%] md:w-auto lg:flex-1 lg:min-w-[220px] snap-start bg-white dark:bg-slate-900 p-6 md:p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center text-center h-full">
                              <div className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center mb-6 shadow-inner ${colorClass}`}>
                                  <IconComponent className="w-8 h-8 md:w-10 md:h-10" />
                              </div>
                              <h4 className="font-bold text-slate-800 dark:text-slate-100 mb-3 text-lg">{prog.title}</h4>
                              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{prog.desc}</p>
                          </div>
                      );
                  })}
              </div>
           </section>
      </div>
    </div>
  );
};
