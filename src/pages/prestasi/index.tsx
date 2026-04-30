import React, { useState, useEffect } from 'react';
import { translations, Language } from '../../utils/translations';
import { localize, localizeArray } from '../unit/shared';
import { unitData } from '../../data/unitData';
import { PrestasiNews } from './section-news';
import { HeroSection } from '../beranda/section-hero';

import { AchievementsSection } from './section-achievements';
import { ImageViewModal } from './modal-image';
import { DetailPrestasiModal } from './DetailPrestasi';
import { DetailBeritaModal } from './DetailBerita';

interface MainPrestasiProps {
    language?: Language;
}

const PrestasiList: React.FC<MainPrestasiProps> = ({ language = 'id' as Language }) => {
  const t = translations[language];
  const [data] = useState<any>(unitData);
  
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [viewMode, setViewMode] = useState<'grid' | 'scroll' | 'gallery'>('grid');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [selectedNews, setSelectedNews] = useState<any>(null);

  useEffect(() => {
      if (data.categories && data.categories.length > 0) {
          setActiveCategory(localize(data.categories[0], language));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
  }, [language, data]);

  const localizedAchievements = localizeArray(data.achievements || [], language);
  const localizedCategories = (data.categories || []).map((cat: any) => localize(cat, language));

  const filteredAchievements = activeCategory === localizedCategories[0]
    ? localizedAchievements 
    : localizedAchievements.filter((item: any) => item.category === activeCategory);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <HeroSection language={language} />
      
      <AchievementsSection 
        t={t}
        localizedCategories={localizedCategories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        viewMode={viewMode}
        setViewMode={setViewMode}
        filteredAchievements={filteredAchievements}
        setSelectedImage={setSelectedImage}
        onItemClick={(item) => setSelectedAchievement(item)}
      />

      <PrestasiNews language={language} onItemClick={(item) => setSelectedNews(item)} />

      <ImageViewModal 
        imageUrl={selectedImage} 
        onClose={() => setSelectedImage(null)} 
      />

      {selectedAchievement && (
        <DetailPrestasiModal 
          language={language}
          achievement={selectedAchievement}
          onClose={() => setSelectedAchievement(null)}
        />
      )}

      {selectedNews && (
        <DetailBeritaModal 
          language={language}
          article={selectedNews}
          onClose={() => setSelectedNews(null)}
        />
      )}
    </div>
  );
};

const MainPrestasi: React.FC<MainPrestasiProps> = ({ language = 'id' as Language }) => {
  return <PrestasiList language={language} />;
};

export default MainPrestasi;
