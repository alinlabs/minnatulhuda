import { useState, useEffect, useMemo } from 'react';
import { translations, type Language } from '../../utils/translations';
import { localize, localizeArray } from '../../utils/localize';
import { unitData } from '../../data/unitData';
import { PrestasiNews } from './section-news';
import { AchievementsSection } from './section-achievements';
import { ImageViewModal } from './modal-image';
import { DetailPrestasiModal } from './DetailPrestasi';
import { DetailBeritaModal } from './DetailBerita';
import { scrollPageToTop } from '../../utils/scroll';

export default function MainPrestasi({ language = 'id' as Language }: { language?: Language }) {
  const t = translations[language];

  const localizedCategories = useMemo(
    () => (unitData.categories || []).map((cat: any) => localize(cat, language)),
    [language]
  );

  const [activeCategory, setActiveCategory] = useState(() => localizedCategories[0] || 'Semua');
  const [viewMode, setViewMode] = useState<'grid' | 'scroll' | 'gallery'>('grid');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [selectedNews, setSelectedNews] = useState<any>(null);

  useEffect(() => {
    if (localizedCategories.length > 0) {
      setActiveCategory(localizedCategories[0]);
    }
    scrollPageToTop('instant');
  }, [language, localizedCategories]);

  const localizedAchievements = useMemo(
    () => localizeArray(unitData.achievements || [], language),
    [language]
  );

  const filteredAchievements =
    activeCategory === localizedCategories[0]
      ? localizedAchievements
      : localizedAchievements.filter((item: any) => item.category === activeCategory);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <AchievementsSection
        t={t}
        localizedCategories={localizedCategories}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        viewMode={viewMode}
        setViewMode={setViewMode}
        filteredAchievements={filteredAchievements}
        setSelectedImage={setSelectedImage}
        onItemClick={setSelectedAchievement}
      />

      <PrestasiNews language={language} onItemClick={setSelectedNews} />

      <ImageViewModal imageUrl={selectedImage} onClose={() => setSelectedImage(null)} />

      <DetailPrestasiModal
        language={language}
        achievement={selectedAchievement}
        onClose={() => setSelectedAchievement(null)}
      />

      <DetailBeritaModal
        language={language}
        article={selectedNews}
        onClose={() => setSelectedNews(null)}
      />
    </div>
  );
}
