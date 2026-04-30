import React, { useState, useEffect } from 'react';
import { CloseIconGeneric, getLocalizedContent, ScrollAnimationWrapper } from './shared';
import { Language, translations } from '../../utils/translations';

export const GalleryModal: React.FC<{ item: any, onClose: () => void; language: Language }> = ({ item, onClose, language }) => {
    useEffect(() => {
        if (item) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [item]);

    if (!item) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in-fast" onClick={onClose}>
            <div className="relative max-w-4xl w-full bg-transparent outline-none flex flex-col items-center" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute -top-12 right-0 md:-right-8 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all z-50">
                    <CloseIconGeneric className="w-8 h-8" />
                </button>
                
                <div className="rounded-2xl overflow-hidden shadow-2xl bg-black border border-slate-800 w-full">
                    {/* Full Image Container */}
                    <div className="relative w-full aspect-video md:h-[70vh] bg-black">
                        <img 
                            src={item.image} 
                            alt={getLocalizedContent(item.title, language)} 
                            className="w-full h-full object-cover" 
                        />
                        {/* Overlay Text on Bottom of Image */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 text-white">
                             <div className="flex items-center gap-3 mb-1">
                                <span className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider rounded-full shadow-sm">
                                    {getLocalizedContent(item.category, language)}
                                </span>
                            </div>
                            <h3 className="text-xl md:text-2xl font-bold font-lora mb-1 text-shadow-lg">
                                {getLocalizedContent(item.title, language)}
                            </h3>
                            <p className="text-slate-200 text-sm md:text-base leading-relaxed">
                                {getLocalizedContent(item.description, language)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const GalleryVideoHeader = () => {
    // Mobile State
    const [currentMobileIndex, setCurrentMobileIndex] = useState(0);

    // Video Data
    const videos = [
        {
            url: "https://cdn.pixabay.com/video/2024/03/17/204467-924780664_large.mp4",
            duration: 10, // seconds
            playbackRate: 0.75,
            text: "Mari Bersama! Jadikan Al-Quran Sebagai Pedoman Utama Kehidupan"
        },
        {
            url: "https://cdn.pixabay.com/video/2024/03/15/204243-923909579_large.mp4",
            duration: 15, // seconds
            playbackRate: 1,
            text: "Perbanyak Ilmu Untuk Menyongsong Masa Depan Yang Lebih Cerah"
        }
    ];

    // Mobile Slide Timer
    useEffect(() => {
        const timer = setTimeout(() => {
            setCurrentMobileIndex((prev) => (prev + 1) % videos.length);
        }, videos[currentMobileIndex].duration * 1000);

        return () => clearTimeout(timer);
    }, [currentMobileIndex]);

    // Controlled Loop + Playback Speed
    const handleTimeUpdate = (videoEl: any, maxDuration: number) => {
        if (videoEl.currentTime >= maxDuration) {
            videoEl.currentTime = 0;
            videoEl.play();
        }
    };

    const handleLoadedMetadata = (videoEl: any, rate: number) => {
        videoEl.playbackRate = rate;
    };

    return (
        <div className="w-full mb-6">
            {/* Mobile View: Single Video Auto Slide */}
            <div className="md:hidden relative w-full h-56 rounded-2xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 pointer-events-none select-none">
                {videos.map((video, index) => (
                    <div
                        key={index}
                        className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                            index === currentMobileIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                    >
                        <video
                            src={video.url}
                            autoPlay
                            muted
                            playsInline
                            preload="metadata"
                            onLoadedMetadata={(e) => handleLoadedMetadata(e.target, video.playbackRate)}
                            onTimeUpdate={(e) => handleTimeUpdate(e.target, video.duration)}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4">
                            <p className="text-white font-bold text-lg font-lora text-shadow-lg leading-tight">
                                {video.text}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Desktop View: Side-by-Side */}
            <div className="hidden md:grid grid-cols-2 gap-4 h-64">
                {videos.map((video, index) => (
                    <div
                        key={index}
                        className="relative rounded-2xl overflow-hidden shadow-md border border-slate-100 dark:border-slate-800 group"
                    >
                        <video
                            src={video.url}
                            autoPlay
                            muted
                            playsInline
                            preload="metadata"
                            onLoadedMetadata={(e) => handleLoadedMetadata(e.target, video.playbackRate)}
                            onTimeUpdate={(e) => handleTimeUpdate(e.target, video.duration)}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors duration-500" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/70 to-transparent">
                            <p className="text-white font-bold text-xl font-lora text-shadow-lg leading-tight">
                                {video.text}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const GallerySection: React.FC<{ language: Language; visibleGallery: any[]; isGalleryExpanded: boolean; setIsGalleryExpanded: (v: boolean) => void; onSelectGalleryItem: (item: any) => void; totalGalleryItems: number }> = ({ language, visibleGallery, isGalleryExpanded, setIsGalleryExpanded, onSelectGalleryItem, totalGalleryItems }) => {
    const t = translations[language];

    return (
        <div className="container mx-auto px-4 sm:px-6 py-6 md:py-12">
            <div className="flex justify-between items-center mb-8 md:mb-12 border-b border-slate-100 dark:border-slate-800 pb-4">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight font-lora">
                    {t.home.section_gallery}
                </h2>
                {totalGalleryItems > 7 && (
                     <button 
                        onClick={() => setIsGalleryExpanded(!isGalleryExpanded)}
                        className="flex items-center gap-1 text-xs md:text-sm font-bold text-emerald-600 hover:text-emerald-700 transition-colors uppercase tracking-wider"
                     >
                        {isGalleryExpanded ? t.home.btn_gallery_close : t.home.btn_gallery_more}
                     </button>
                )}
            </div>

            {/* VIDEO LOOPING HEADER */}
            <GalleryVideoHeader />

            {/* Desktop: 5 cols mixed, Mobile: 3 cols strictly (6 items visible) */}
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4 auto-rows-[100px] md:auto-rows-[200px]">
                {visibleGallery.map((item: any, index: number) => {
                    // Hide 7th item on mobile (index 6) to keep grid balanced (2 rows of 3)
                    const hiddenClass = index === 6 ? 'hidden md:block' : '';
                    
                    return (
                    <ScrollAnimationWrapper 
                        key={index} 
                        delay={index * 50}
                        className={`
                            ${index === 0 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-1 md:row-span-1'}
                            ${hiddenClass}
                        `}
                    >
                        <div 
                            onClick={() => onSelectGalleryItem(item)}
                            className="relative group overflow-hidden cursor-pointer rounded-xl md:rounded-2xl bg-slate-200 dark:bg-slate-800 w-full h-full shadow-md"
                        >
                            <img 
                                src={item.image} 
                                alt={getLocalizedContent(item.title, language)} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                loading="lazy"
                            />
                            {/* Static Gradient for readability */}
                            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>

                            {/* Text Content - Bottom Center */}
                            <div className="absolute bottom-0 left-0 right-0 p-4 text-center z-10 flex flex-col items-center justify-end pb-6">
                                {item.category && (
                                    <span className="text-white/80 text-[10px] font-bold uppercase tracking-widest mb-1 shadow-black/50 text-shadow-sm">
                                        {getLocalizedContent(item.category, language)}
                                    </span>
                                )}
                                <span className="text-white text-sm md:text-base font-bold font-lora leading-tight drop-shadow-md text-shadow-lg">
                                    {getLocalizedContent(item.title, language)}
                                </span>
                            </div>
                        </div>
                    </ScrollAnimationWrapper>
                )})}
            </div>
        </div>
    );
};
