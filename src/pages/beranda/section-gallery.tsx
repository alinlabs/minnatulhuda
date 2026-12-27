import { useState, useEffect } from 'react';
import { Modal } from '../../components/Modal';
import { LazyImage, LazyVideo } from '../../components/LazyLoad';
import { CloseIconGeneric, getLocalizedContent, ScrollAnimationWrapper } from './shared';
import { Language, translations } from '../../utils/translations';

export function GalleryModal({ item, onClose, language }: { item: any; onClose: () => void; language: Language }) {
  return (
    <Modal isOpen={Boolean(item)} onClose={onClose} maxWidthClass="max-w-4xl">
      {item && (
        <div className="relative w-full rounded-t-[1.75rem] rounded-b-none sm:rounded-2xl overflow-y-auto max-h-[92dvh] sm:max-h-[90vh] shadow-2xl bg-black border border-slate-800 border-b-0 sm:border-b">
          <button
            onClick={onClose}
            aria-label={translations[language].common.close}
            className="absolute top-3 right-3 z-30 p-2 flex items-center justify-center text-white/95 hover:text-white hover:scale-110 active:scale-90 transition-all duration-200 ease-out drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] cursor-pointer focus:outline-none"
          >
            <CloseIconGeneric className="w-[22px] h-[22px]" />
          </button>

          <div className="relative w-full aspect-video md:h-[70vh] bg-black">
            <LazyImage
              src={item.image}
              alt={getLocalizedContent(item.title, language)}
              eager
              wrapperClassName="relative w-full h-full overflow-hidden"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 text-white z-20">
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
      )}
    </Modal>
  );
}

const GalleryVideoHeader = ({ language }: { language: Language }) => {
    const t = translations[language];
    // Mobile State
    const [currentMobileIndex, setCurrentMobileIndex] = useState(0);

    // Video Data (streamed via CORS-enabled same-origin backend proxy)
    const videos = [
        {
            url: "/api/media/stream/gallery-1",
            duration: 10, // seconds
            playbackRate: 0.75,
            text: t.home.gallery_quote_1
        },
        {
            url: "/api/media/stream/gallery-2",
            duration: 15, // seconds
            playbackRate: 1,
            text: t.home.gallery_quote_2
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
        <div className="w-full mb-6" data-protected-media="true">
            {/* Mobile View: Full 16:9 uncropped video slide */}
            <div className="md:hidden relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-slate-100 dark:border-slate-800 pointer-events-none select-none bg-black">
                {videos.map((video, index) => (
                    <div
                        key={index}
                        className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                            index === currentMobileIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                        }`}
                    >
                        <LazyVideo
                            src={video.url}
                            active={index === currentMobileIndex}
                            wrapperClassName="relative w-full h-full overflow-hidden"
                            onLoadedMetadata={(e) => handleLoadedMetadata(e.target, video.playbackRate)}
                            onTimeUpdate={(e) => handleTimeUpdate(e.target, video.duration)}
                            className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-20" />
                        <div className="absolute bottom-4 left-4 right-4 z-20">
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
                        className="relative rounded-2xl overflow-hidden shadow-md border border-slate-100 dark:border-slate-800 group bg-slate-900"
                    >
                        <LazyVideo
                            src={video.url}
                            wrapperClassName="relative w-full h-full overflow-hidden"
                            onLoadedMetadata={(e) => handleLoadedMetadata(e.target, video.playbackRate)}
                            onTimeUpdate={(e) => handleTimeUpdate(e.target, video.duration)}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/15 transition-colors duration-500 z-20" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/70 to-transparent z-20">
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

export function GallerySection({ language, visibleGallery, isGalleryExpanded, setIsGalleryExpanded, onSelectGalleryItem, totalGalleryItems }: { language: Language; visibleGallery: any[]; isGalleryExpanded: boolean; setIsGalleryExpanded: (v: boolean) => void; onSelectGalleryItem: (item: any) => void; totalGalleryItems: number }) {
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
            <GalleryVideoHeader language={language} />

            {/* Desktop: 5 cols mixed, Mobile: 3 cols strictly (6 items visible) */}
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 md:gap-4 auto-rows-[100px] md:auto-rows-[200px]">
                {visibleGallery.map((item: any, index: number) => {
                    // Hide 7th item on mobile (index 6) to keep grid balanced (2 rows of 3)
                    const hiddenClass = index === 6 ? 'hidden md:block' : '';
                    
                    return (
                    <ScrollAnimationWrapper 
                        key={item.image || item.title || index}
                        className={`
                            ${index === 0 ? 'md:col-span-2 md:row-span-2' : 'md:col-span-1 md:row-span-1'}
                            ${hiddenClass}
                        `}
                    >
                        <div 
                            onClick={() => onSelectGalleryItem(item)}
                            className="relative group overflow-hidden cursor-pointer rounded-xl md:rounded-2xl bg-slate-200 dark:bg-slate-800 w-full h-full shadow-md"
                        >
                            <LazyImage 
                                src={item.image} 
                                alt={getLocalizedContent(item.title, language)} 
                                wrapperClassName="relative w-full h-full overflow-hidden"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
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
