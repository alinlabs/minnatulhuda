import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Section, getLocalizedContent } from './shared';
import { Language, translations } from '../../utils/translations';

const MISSION_ICONS = [
  <svg key="icon1" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
  <svg key="icon2" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  <svg key="icon3" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
];

export const VisionMissionSection: React.FC<{ language: Language; data: any; localizedMission: string[] }> = ({
  language,
  data,
  localizedMission,
}) => {
  const t = translations[language];
  const [activeTab, setActiveTab] = useState<'vision' | 'mission'>('vision');

  return (
    <Section id="visi-misi" className="bg-slate-50 dark:bg-slate-950 transition-colors duration-300 overflow-visible">
      {/* Mobile Text Tabs (< md) */}
      <div className="md:hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div
          role="tablist"
          aria-label="Visi dan Misi"
          className="flex justify-center items-center gap-8 border-b border-slate-200 dark:border-slate-800 mb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vision'}
            onClick={() => setActiveTab('vision')}
            className={`relative pb-3 px-2 text-base font-bold transition-colors ${
              activeTab === 'vision'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {t.home.tab_vision}
            {activeTab === 'vision' && (
              <motion.span
                layoutId="vision-mission-underline"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-[-1px] left-0 right-0 h-[3px] bg-emerald-600 dark:bg-emerald-400 rounded-full"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'mission'}
            onClick={() => setActiveTab('mission')}
            className={`relative pb-3 px-2 text-base font-bold transition-colors ${
              activeTab === 'mission'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {t.home.tab_mission}
            {activeTab === 'mission' && (
              <motion.span
                layoutId="vision-mission-underline"
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute bottom-[-1px] left-0 right-0 h-[3px] bg-emerald-600 dark:bg-emerald-400 rounded-full"
              />
            )}
          </button>
        </div>

        {/* Direct Tab Content (unclipped) */}
        {activeTab === 'vision' ? (
          <div role="tabpanel" className="py-4 px-1 text-center">
            <h3 className="text-xl sm:text-2xl font-lora font-medium leading-relaxed text-slate-800 dark:text-slate-100 italic">
              "{getLocalizedContent(data.vision, language)}"
            </h3>
          </div>
        ) : (
          <div role="tabpanel" className="space-y-4">
            {localizedMission.map((item: string, index: number) => (
              <div
                key={item || index}
                className="w-full bg-white dark:bg-slate-900 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-start gap-4"
              >
                <div className="w-11 h-11 shrink-0 bg-emerald-50 dark:bg-slate-800 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  {MISSION_ICONS[index % MISSION_ICONS.length]}
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 break-words min-w-0 flex-1">
                  {item}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Layout (>= md) */}
      <div className="hidden md:block" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        {/* Visi */}
        <div className="text-center max-w-5xl mx-auto mb-16">
          <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest uppercase text-xs bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-4 py-1.5 rounded-full mb-6 inline-block shadow-sm">
            {t.home.tab_vision}
          </span>
          <h3 className="text-4xl lg:text-5xl font-lora font-medium leading-relaxed text-slate-800 dark:text-slate-100 italic px-4">
            "{getLocalizedContent(data.vision, language)}"
          </h3>
        </div>

        {/* Misi */}
        <div className="w-full">
          <div className="text-center mb-12">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest uppercase text-xs bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-800 px-4 py-1.5 rounded-full mb-4 inline-block shadow-sm">
              {t.home.tab_mission}
            </span>
            <h2 className="text-4xl font-bold text-slate-800 dark:text-slate-100 font-lora">
              {t.home.section_vision}
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-6 lg:gap-8">
            {localizedMission.map((item: string, index: number) => (
              <div
                key={item || index}
                className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 hover:shadow-md transition-shadow duration-200 flex flex-col lg:flex-row gap-5 items-start h-full"
              >
                <div className="w-14 h-14 shrink-0 bg-emerald-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                  {MISSION_ICONS[index % MISSION_ICONS.length]}
                </div>
                <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};
