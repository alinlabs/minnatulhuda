import React, { useState, useRef } from 'react';
import { Section, IconMap } from './shared';
import { Language, translations } from '../../utils/translations';
import { LazyImage } from '../../components/LazyLoad';

export const CurriculumSection: React.FC<{ curriculum: any, language: Language }> = ({ curriculum, language }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [activeIndex, setActiveIndex] = useState(0);

    const rafRef = useRef<number | null>(null);

    const handleScroll = () => {
        if (window.innerWidth >= 640 || !scrollRef.current || rafRef.current !== null) return;
        rafRef.current = window.requestAnimationFrame(() => {
            rafRef.current = null;
            const node = scrollRef.current;
            if (!node) return;
            const children = node.children;
            const containerCenter = node.scrollLeft + node.clientWidth / 2;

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

            setActiveIndex((prev) => (prev === closestIndex ? prev : closestIndex));
        });
    };

    React.useEffect(() => {
        return () => {
            if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <Section id="kurikulum-terpadu" className="bg-[#059669] text-white transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="flex flex-col items-center text-center space-y-2.5 md:space-y-4 mb-5 md:mb-10 max-w-3xl mx-auto" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                    <h2 className="text-3xl md:text-5xl font-bold font-lora leading-tight text-white">{translations[language].home.curriculum_title}</h2>
                    <p className="text-emerald-50 leading-relaxed text-sm md:text-[15px]">
                        {curriculum.intro}
                    </p>
                </div>
                
                <div 
                    ref={scrollRef}
                    onScroll={handleScroll}
                    dir="ltr"
                    style={{ touchAction: 'pan-x pan-y' }}
                    className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 items-stretch gap-4 sm:gap-6 lg:gap-8 pt-2 md:pt-4 overflow-x-auto overflow-y-hidden overscroll-x-contain sm:overflow-visible sm:snap-none snap-x snap-proximity scrollbar-hide pb-2 md:pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
                >
                    {(curriculum.pillars || []).map((pillar: any, idx: number) => {
                        const Icon = IconMap[pillar.icon] || IconMap.Akademik;

                        return (
                            <div
                                key={pillar.image || pillar.title || idx}
                                className="w-full flex-shrink-0 sm:w-auto snap-center self-stretch bg-black/10 border border-black/10 rounded-[2rem] hover:bg-black/20 hover:border-black/20 transition-colors duration-200 overflow-hidden flex flex-col"
                            >
                                <div className="w-full aspect-video bg-emerald-800 relative overflow-hidden group">
                                    {pillar.image ? (
                                        <LazyImage
                                            src={pillar.image}
                                            alt={pillar.title}
                                            wrapperClassName="relative w-full h-full overflow-hidden"
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-emerald-900/40 group-hover:bg-emerald-900/60 transition-colors">
                                            <span className="text-emerald-100 font-medium text-sm tracking-widest uppercase">{translations[language].home.image_16_9}</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 w-12 h-12 bg-black/35 border border-white/25 text-white rounded-xl flex items-center justify-center shadow-lg z-20">
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10"></div>
                                </div>
                                <div className="p-4 md:p-6 flex-1" dir={language === 'ar' ? 'rtl' : 'ltr'}>
                                    <h3 className="font-bold text-lg md:text-xl mb-1 md:mb-2 text-white leading-snug">{pillar.title}</h3>
                                    <p className="text-emerald-50 leading-relaxed text-sm md:text-[15px]">{pillar.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Mobile Slider Indicators */}
                <div className="flex justify-center items-center gap-2 mt-2 sm:hidden pb-1">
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
