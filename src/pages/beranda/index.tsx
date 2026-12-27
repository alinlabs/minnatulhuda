import { useState, useMemo } from 'react';
import { SearchCategorySection } from './section-search-category';
import { ProfileSection } from './section-profile';
import { VisionMissionSection } from './section-vision';
import { CurriculumSection } from './section-curriculum';
import { TeamSection, TeamModal } from './section-team';
import { GallerySection, GalleryModal } from './section-gallery';
import { NewsSection, NewsModal } from './section-news';
import { TestimonialSection } from './section-testimonial';
import { RegistrationSection } from './section-registration';
import { FaqSection } from './section-faq';
import { localize, localizeArray } from '../../utils/localize';
import { stableOrderItems } from '../../utils/mediaCache';
import type { Language } from '../../utils/translations';
import { berandaData } from '../../data/berandaData';

const MONTH_INDEX: Record<string, number> = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5,
  Jul: 6, Ags: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11,
};

export default function MainBeranda({ language }: { language: Language }) {
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<any>(null);
  const [selectedNewsItem, setSelectedNewsItem] = useState<any>(null);
  const [selectedTeamMember, setSelectedTeamMember] = useState<any>(null);

  const [isGalleryExpanded, setIsGalleryExpanded] = useState(false);
  const [isNewsExpanded, setIsNewsExpanded] = useState(false);

  const localizedMission = useMemo(
    () => (berandaData.mission || []).map((m: any) => localize(m, language)),
    [language]
  );

  const curriculumLocalized = useMemo(
    () => ({
      intro: localize(berandaData.curriculum?.intro, language),
      pillars: localizeArray(berandaData.curriculum?.pillars || [], language),
    }),
    [language]
  );

  const localizedTeam = useMemo(
    () => localizeArray(berandaData.team || [], language),
    [language]
  );

  const gallerySource = (berandaData as { gallery?: Record<string, unknown>[] }).gallery ?? [];

  const randomizedGallery = useMemo(
    () => stableOrderItems(localizeArray(gallerySource, language)),
    [gallerySource, language]
  );

  const visibleGallery = useMemo(
    () => (isGalleryExpanded ? randomizedGallery : randomizedGallery.slice(0, 7)),
    [randomizedGallery, isGalleryExpanded]
  );

  const sortedNews = useMemo(() => {
    const localized = localizeArray(berandaData.news || [], language);
    return localized.sort((a: any, b: any) => {
      const parseDate = (d: string) => {
        const [day, month, year] = (d || '').split(' ');
        return new Date(parseInt(year, 10) || 0, MONTH_INDEX[month] ?? 0, parseInt(day, 10) || 1).getTime();
      };
      return parseDate(b.date) - parseDate(a.date);
    });
  }, [language]);

  const visibleNews = useMemo(
    () => (isNewsExpanded ? sortedNews : sortedNews.slice(0, 4)),
    [sortedNews, isNewsExpanded]
  );

  const localizedTestimonials = useMemo(
    () => localizeArray(berandaData.testimonials || [], language),
    [language]
  );

  return (
    <div className="bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      <SearchCategorySection language={language} />

      <ProfileSection language={language} data={berandaData} />

      <VisionMissionSection
        language={language}
        data={berandaData}
        localizedMission={localizedMission}
      />

      <CurriculumSection curriculum={curriculumLocalized} language={language} />

      {berandaData.team && berandaData.team.length > 0 && (
        <TeamSection
          language={language}
          localizedTeam={localizedTeam}
          onSelectMember={setSelectedTeamMember}
        />
      )}

      {gallerySource.length > 0 && (
        <GallerySection
          language={language}
          visibleGallery={visibleGallery}
          isGalleryExpanded={isGalleryExpanded}
          setIsGalleryExpanded={setIsGalleryExpanded}
          onSelectGalleryItem={setSelectedGalleryItem}
          totalGalleryItems={randomizedGallery.length}
        />
      )}

      {berandaData.news && berandaData.news.length > 0 && (
        <NewsSection
          language={language}
          visibleNews={visibleNews}
          isNewsExpanded={isNewsExpanded}
          setIsNewsExpanded={setIsNewsExpanded}
          onSelectNewsItem={setSelectedNewsItem}
          totalNewsItems={sortedNews.length}
        />
      )}

      {berandaData.testimonials && berandaData.testimonials.length > 0 && (
        <TestimonialSection language={language} localizedTestimonials={localizedTestimonials} />
      )}

      <FaqSection language={language} />

      <RegistrationSection language={language} />

      <GalleryModal
        item={selectedGalleryItem}
        onClose={() => setSelectedGalleryItem(null)}
        language={language}
      />
      <NewsModal
        item={selectedNewsItem}
        onClose={() => setSelectedNewsItem(null)}
        language={language}
      />
      <TeamModal
        item={selectedTeamMember}
        onClose={() => setSelectedTeamMember(null)}
        language={language}
      />
    </div>
  );
}
