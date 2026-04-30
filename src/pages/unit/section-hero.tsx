import React, { useState, useEffect } from 'react';
import { localize } from './shared';
import { Language } from '../../utils/translations';

interface HeroSectionProps {
  data: any;
  t: any;
  activeTab: string;
  language: Language;
}

const desktopImages = [
  '/gambar/banner_desktop1.webp',
  '/gambar/banner_desktop2.webp',
  '/gambar/banner_desktop3.webp',
];

const mobileImages = [
  '/gambar/banner_mobile1.webp',
  '/gambar/banner_mobile2.webp',
  '/gambar/banner_mobile3.webp',
];

export const HeroSection: React.FC<HeroSectionProps> = ({ data, t, activeTab, language }) => {
  const currentUnit = data.units && data.units[activeTab] ? data.units[activeTab] : {};
  const heroTitle = localize(currentUnit.short || currentUnit.name || t.unit.hero_title, language);

  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % desktopImages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative w-full aspect-[4/3] md:aspect-[21/9] lg:aspect-[3/1] flex flex-col items-center justify-center text-center text-white overflow-hidden bg-slate-100" dir="ltr">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div 
          className="flex w-full h-full transition-transform duration-1000 ease-in-out"
          style={{ transform: `translateX(-${currentIdx * 100}%)` }}
        >
          {desktopImages.map((_, idx) => (
            <div key={idx} className="w-full h-full flex-shrink-0 relative">
              <picture className="absolute inset-0 w-full h-full">
                <source media="(min-width: 768px)" srcSet={desktopImages[idx]} />
                <img
                  src={mobileImages[idx]}
                  alt={`Banner ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </picture>
            </div>
          ))}
        </div>
      </div>
      
      {/* Gradients removed as requested */}
      
      <div className="relative z-20 w-full px-4 sm:px-6 flex flex-col items-center pointer-events-none">
        {/* Placeholder for text if needed */}
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex space-x-2">
        {desktopImages.map((_, idx) => (
          <button
            key={idx}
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
};
