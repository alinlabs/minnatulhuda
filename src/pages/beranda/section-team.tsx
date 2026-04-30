import React, { useEffect, useRef } from 'react';
import { Section, useAutoScroll, CloseIconGeneric, getLocalizedContent } from './shared';
import { Language, translations } from '../../utils/translations';

export const TeamModal: React.FC<{ item: any, onClose: () => void; language: Language }> = ({ item, onClose, language }) => {
    useEffect(() => {
        if (item) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [item]);

    if (!item) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-fast" onClick={onClose}>
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 relative" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 z-10 bg-black/20 text-white p-2 rounded-full hover:bg-black/40 transition-colors">
                    <CloseIconGeneric />
                </button>
                
                {/* Header Image Background */}
                <div className="h-32 bg-gradient-to-r from-emerald-600 to-teal-800 relative">
                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                </div>

                <div className="px-8 pb-8 pt-0 relative text-center -mt-16">
                    <div className="w-32 h-32 rounded-full border-4 border-white dark:border-slate-900 shadow-lg overflow-hidden mx-auto mb-4 bg-slate-200">
                        <img src={item.image} alt={getLocalizedContent(item.name, language)} className="w-full h-full object-cover" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white font-lora mb-1">{getLocalizedContent(item.name, language)}</h3>
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider text-xs mb-6">{getLocalizedContent(item.role, language)}</p>
                    
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 relative">
                        <span className="absolute top-4 left-4 text-4xl text-emerald-200 dark:text-emerald-900 font-serif leading-none opacity-50">"</span>
                        <p className="text-slate-600 dark:text-slate-300 italic relative z-10 leading-relaxed text-sm">
                            {getLocalizedContent(item.quote, language)}
                        </p>
                        <span className="absolute bottom-2 right-4 text-4xl text-emerald-200 dark:text-emerald-900 font-serif leading-none opacity-50">"</span>
                    </div>

                    <div className="mt-6 text-left">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">{translations[language].home.biography}</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            {getLocalizedContent(item.bio, language)}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const TeamSection: React.FC<{ language: Language; localizedTeam: any[]; onSelectMember: (member: any) => void }> = ({ language, localizedTeam, onSelectMember }) => {
    const t = translations[language];
    const teamScrollRef = useRef<HTMLDivElement>(null);
    useAutoScroll(teamScrollRef, 5000);

    return (
        <Section id="pimpinan" className="bg-[#059669] text-white relative transition-colors duration-300">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2"></div>

            <div className="text-center mb-12 md:mb-16">
                <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight font-lora mb-4">
                    {t.home.section_team}
                </h2>
                <p className="mt-2 text-md text-emerald-50 max-w-2xl mx-auto">
                    {t.home.section_team_sub}
                </p>
            </div>

            <div 
                ref={teamScrollRef}
                className="flex md:grid md:grid-cols-5 gap-4 md:gap-8 pb-8 px-4 md:px-0 overflow-x-auto snap-x snap-mandatory scrollbar-hide"
            >
                {localizedTeam.map((member: any, index: number) => (
                    <div key={index} className="flex-none w-[42vw] max-w-[160px] md:max-w-none md:w-auto flex flex-col items-center text-center group cursor-pointer snap-start" onClick={() => onSelectMember(member)}>
                        {/* Image Circle */}
                        <div className="relative mb-4 md:mb-6">
                            <div className="w-24 h-24 md:w-40 md:h-40 rounded-full overflow-hidden border-2 border-white/20 group-hover:border-white transition-all duration-300 relative z-10 mx-auto">
                                <img src={member.image} alt={member.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300"></div>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex flex-col items-center w-full max-w-[220px]">
                            <h3 className="text-sm md:text-xl font-bold text-white group-hover:text-emerald-100 transition-colors font-lora mb-1 truncate w-full" title={member.name}>
                                {member.shortName || member.name}
                            </h3>
                            <p className="text-emerald-200 text-[10px] md:text-xs font-bold uppercase tracking-widest truncate w-full">
                                {member.role}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </Section>
    );
};
