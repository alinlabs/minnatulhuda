import React, { useState, useRef } from 'react';
import { Section, IconMap } from './shared';
import { Language, translations } from '../../utils/translations';

export const CurriculumSection: React.FC<{ curriculum: any, language: Language }> = ({ curriculum, language }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const handleScroll = () => {
        if (!scrollRef.current) return;
        const scrollLeft = scrollRef.current.scrollLeft;
        // Approximate card width: on mobile it's mostly the full width minus some padding
        // but we can just divide by the child element width or assume it's close to clientWidth
        // We can just find which child is closest to the center
        const children = scrollRef.current.children;
        const containerCenter = scrollLeft + scrollRef.current.clientWidth / 2;
        
        let closestIndex = 0;
        let minDistance = Infinity;

        for (let i = 0; i < children.length; i++) {
            const child = children[i] as HTMLElement;
            const childCenter = child.offsetLeft + child.offsetWidth / 2;
            const distance = Math.abs(containerCenter - childCenter);
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = i;
            }
        }
        
        if (closestIndex !== activeIndex) {
            setActiveIndex(closestIndex);
        }
    };

    return (
        <Section id="kurikulum-terpadu" className="bg-[#059669] text-white transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center text-center space-y-6 mb-12 max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-5xl font-bold font-lora leading-tight text-white">{translations[language].home.curriculum_title}</h2>
                    <p className="text-emerald-50 leading-relaxed text-lg">
                        {curriculum.intro}
                    </p>
                </div>
                
                <div 
                    ref={scrollRef}
                    onScroll={handleScroll}
                    className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 pt-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                    {(curriculum.pillars || []).map((pillar: any, idx: number) => {
                        const Icon = IconMap[pillar.icon] || IconMap.Akademik;
                        
                        // Creative rotation for desktop: left rotates left, right rotates right, middle stays straight
                        let transformClass = "";
                        if (idx % 3 === 0) transformClass = "lg:-rotate-2 lg:hover:rotate-0";
                        else if (idx % 3 === 1) transformClass = "lg:-translate-y-4 lg:hover:translate-y-0";
                        else if (idx % 3 === 2) transformClass = "lg:rotate-2 lg:hover:rotate-0";
                        
                        return (
                            <div key={idx} className={`w-full flex-shrink-0 sm:w-auto snap-center bg-black/10 border border-black/10 rounded-[2rem] hover:bg-black/20 hover:border-black/20 transition-all duration-300 overflow-hidden flex flex-col ${transformClass}`}>
                                <div className="w-full aspect-video bg-emerald-800 relative overflow-hidden group">
                                    {pillar.image ? (
                                        <img src={pillar.image} alt={pillar.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-emerald-900/40 group-hover:bg-emerald-900/60 transition-colors">
                                            <span className="text-emerald-100 font-medium text-sm tracking-widest uppercase">{translations[language].home.image_16_9}</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 w-12 h-12 bg-white/20 backdrop-blur-md border border-white/20 text-white rounded-xl flex items-center justify-center shadow-xl z-10">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                </div>
                                <div className="p-8 flex-1">
                                    <h3 className="font-bold text-xl mb-3 text-white">{pillar.title}</h3>
                                    <p className="text-emerald-50 leading-relaxed text-sm md:text-base">{pillar.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Mobile Slider Indicators */}
                <div className="flex justify-center items-center gap-2 mt-4 sm:hidden pb-4">
                    {(curriculum.pillars || []).map((_: any, idx: number) => (
                        <div 
                            key={idx}
                            className={`h-2 rounded-full transition-all duration-300 ${idx === activeIndex ? 'w-8 bg-emerald-300' : 'w-2 bg-emerald-800'}`}
                        />
                    ))}
                </div>
            </div>
        </Section>
    );
}
