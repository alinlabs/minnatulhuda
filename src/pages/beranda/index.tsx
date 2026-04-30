import React, { useState, useEffect, useMemo } from 'react';
import { HeroSection } from './section-hero';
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
import { getLocalizedContent, localizeArrayData, shuffleArray } from './shared';
import { Language } from '../../utils/translations';
import { berandaData } from '../../data/berandaData';

export default function MainBeranda({ language }: { language: Language }) {
  const [data, setData] = useState<any>(berandaData);

  // States for modals
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<any>(null);
  const [selectedNewsItem, setSelectedNewsItem] = useState<any>(null);
  const [selectedTeamMember, setSelectedTeamMember] = useState<any>(null);

  // Expand states
  const [isGalleryExpanded, setIsGalleryExpanded] = useState(false);
  const [isNewsExpanded, setIsNewsExpanded] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  // Compute derived localized data
  const localizedMission = useMemo(() => {
    if (!data?.mission) return [];
    return data.mission.map((m: any) => getLocalizedContent(m, language));
  }, [data, language]);

  const curriculumLocalized = useMemo(() => {
      if (!data?.curriculum) return {};
      return {
          intro: getLocalizedContent(data.curriculum.intro, language),
          pillars: localizeArrayData(data.curriculum.pillars, language)
      };
  }, [data, language]);

  const localizedTeam = useMemo(() => {
      if (!data?.team) return [];
      return localizeArrayData(data.team, language);
  }, [data, language]);

  const randomizedGallery = useMemo(() => {
      if (!data?.gallery) return [];
      const localized = localizeArrayData(data.gallery, language);
      return shuffleArray([...localized]);
  }, [data, language]);

  const visibleGallery = useMemo(() => {
      return isGalleryExpanded ? randomizedGallery : randomizedGallery.slice(0, 7);
  }, [randomizedGallery, isGalleryExpanded]);

  const sortedNews = useMemo(() => {
      if (!data?.news) return [];
      const localized = localizeArrayData(data.news, language);
      return localized.sort((a: any, b: any) => {
          const parseDate = (d: string) => {
              const [day, month, year] = d.split(' ');
              const months: any = { Jan:0, Feb:1, Mar:2, Apr:3, Mei:4, Jun:5, Jul:6, Ags:7, Sep:8, Okt:9, Nov:10, Des:11 };
              return new Date(parseInt(year), months[month] || 0, parseInt(day)).getTime();
          };
          return parseDate(b.date) - parseDate(a.date);
      });
  }, [data, language]);

  const visibleNews = useMemo(() => {
      return isNewsExpanded ? sortedNews : sortedNews.slice(0, 4);
  }, [sortedNews, isNewsExpanded]);

  const localizedTestimonials = useMemo(() => {
      if (!data?.testimonials) return [];
      return localizeArrayData(data.testimonials, language);
  }, [data, language]);

  if (!data) return null;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 font-sans transition-colors duration-300">
      <HeroSection language={language} videoUrl={data?.heroVideo} />
      
      <SearchCategorySection language={language} />
      
      <ProfileSection 
        language={language} 
        data={data} 
      />
      
      <VisionMissionSection 
         language={language} 
         data={data} 
         localizedMission={localizedMission} 
      />
      
      <CurriculumSection 
         curriculum={curriculumLocalized} 
         language={language}
      />

      {data.team && data.team.length > 0 && (
          <TeamSection 
            language={language} 
            localizedTeam={localizedTeam} 
            onSelectMember={(item) => setSelectedTeamMember(item)} 
          />
      )}

      {data.gallery && data.gallery.length > 0 && (
          <GallerySection 
            language={language} 
            visibleGallery={visibleGallery} 
            isGalleryExpanded={isGalleryExpanded}
            setIsGalleryExpanded={setIsGalleryExpanded}
            onSelectGalleryItem={(item) => setSelectedGalleryItem(item)}
            totalGalleryItems={randomizedGallery.length}
          />
      )}

      {data.news && data.news.length > 0 && (
          <NewsSection 
            language={language} 
            visibleNews={visibleNews}
            isNewsExpanded={isNewsExpanded}
            setIsNewsExpanded={setIsNewsExpanded}
            onSelectNewsItem={(item) => setSelectedNewsItem(item)}
            totalNewsItems={sortedNews.length}
          />
      )}

      {data.testimonials && data.testimonials.length > 0 && (
          <TestimonialSection language={language} localizedTestimonials={localizedTestimonials} />
      )}

      <FaqSection language={language} />

      <RegistrationSection language={language} />

      {/* Modals placed at Root Level */}
      <GalleryModal item={selectedGalleryItem} onClose={() => setSelectedGalleryItem(null)} language={language} />
      <NewsModal item={selectedNewsItem} onClose={() => setSelectedNewsItem(null)} language={language} />
      <TeamModal item={selectedTeamMember} onClose={() => setSelectedTeamMember(null)} language={language} />
    </div>
  );
}
