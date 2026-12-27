import { useState, useEffect } from 'react';
import type { Language } from '../utils/translations';
import { isImageCached, markImageCached, preloadImage } from '../utils/mediaCache';
import { preventMediaEvent } from '../utils/mediaProtection';

interface HeroSectionProps {
  language?: Language;
}

const DESKTOP_IMAGES = [
  '/gambar/banner_desktop1.webp',
  '/gambar/banner_desktop2.webp',
  '/gambar/banner_desktop3.webp',
];

const MOBILE_IMAGES = [
  '/gambar/banner_mobile1.webp',
  '/gambar/banner_mobile2.webp',
  '/gambar/banner_mobile3.webp',
];

function getSlideKey(idx: number): string {
  if (typeof window !== 'undefined' && window.innerWidth >= 768) {
    return DESKTOP_IMAGES[idx];
  }
  return MOBILE_IMAGES[idx];
}

export function HeroSection(_props: HeroSectionProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    DESKTOP_IMAGES.forEach((_, idx) => {
      if (isImageCached(DESKTOP_IMAGES[idx]) || isImageCached(MOBILE_IMAGES[idx])) {
        initial[idx] = true;
      }
    });
    return initial;
  });

  // Preload all hero slides right away so sliding never displays a loading state
  useEffect(() => {
    const activeList = window.innerWidth >= 768 ? DESKTOP_IMAGES : MOBILE_IMAGES;
    activeList.forEach((src, idx) => {
      void preloadImage(src).then((ok) => {
        if (ok) {
          markImageCached(src);
          setLoadedSlides((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
        }
      });
    });
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % DESKTOP_IMAGES.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const markSlideLoaded = (idx: number) => {
    markImageCached(DESKTOP_IMAGES[idx]);
    markImageCached(MOBILE_IMAGES[idx]);
    setLoadedSlides((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
  };

  return (
    <section
      className="relative w-full aspect-[4/3] md:aspect-[21/9] lg:aspect-[3/1] flex flex-col items-center justify-center text-center text-white overflow-hidden bg-slate-200 dark:bg-slate-900"
      dir="ltr"
    >
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          className="flex w-full h-full transition-transform duration-700 ease-in-out will-change-transform"
          style={{ transform: `translateX(-${currentIdx * 100}%)` }}
        >
          {DESKTOP_IMAGES.map((desktopSrc, idx) => {
            const cached =
              isImageCached(desktopSrc) || isImageCached(MOBILE_IMAGES[idx]) || isImageCached(getSlideKey(idx));
            const isLoaded = Boolean(cached || loadedSlides[idx]);

            return (
              <div
                key={desktopSrc}
                data-protected-media="true"
                onContextMenu={preventMediaEvent}
                onDragStart={preventMediaEvent}
                className="w-full h-full flex-shrink-0 relative bg-slate-200 dark:bg-slate-900"
              >
                <picture className="absolute inset-0 w-full h-full pointer-events-none select-none">
                  <source media="(min-width: 768px)" srcSet={desktopSrc} />
                  <img
                    src={MOBILE_IMAGES[idx]}
                    alt={`Banner ${idx + 1}`}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    fetchPriority={idx === 0 ? 'high' : 'low'}
                    onLoad={() => markSlideLoaded(idx)}
                    onContextMenu={preventMediaEvent}
                    onDragStart={preventMediaEvent}
                    className={`w-full h-full object-cover pointer-events-none select-none ${
                      cached
                        ? 'opacity-100'
                        : `transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-0'}`
                    }`}
                  />
                </picture>
                <div
                  aria-hidden="true"
                  onContextMenu={preventMediaEvent}
                  onDragStart={preventMediaEvent}
                  className="absolute inset-0 z-10 select-none"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex space-x-2">
        {DESKTOP_IMAGES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIdx(idx)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              idx === currentIdx ? 'bg-emerald-500 w-6' : 'bg-white/50 hover:bg-white/80'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
