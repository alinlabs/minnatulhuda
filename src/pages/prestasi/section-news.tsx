import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { berandaData } from '../../data/berandaData';
import { localizeArrayData } from '../beranda/shared';
import { NewsSection } from '../beranda/section-news';
import { Language } from '../../utils/translations';

interface PrestasiNewsProps {
  language: Language;
  onItemClick: (item: any) => void;
}

export const PrestasiNews: React.FC<PrestasiNewsProps> = ({ language, onItemClick }) => {
  const [isNewsExpanded, setIsNewsExpanded] = useState(false);

  const sortedNews = useMemo(() => {
    if (!berandaData?.news) return [];
    const localized = localizeArrayData(berandaData.news, language);
    return localized.sort((a: any, b: any) => {
      const parseDate = (d: string) => {
        const [day, month, year] = d.split(' ');
        const months: any = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5, Jul: 6, Ags: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11 };
        return new Date(parseInt(year), months[month] || 0, parseInt(day)).getTime();
      };
      return parseDate(b.date) - parseDate(a.date);
    });
  }, [language]);

  const visibleNews = useMemo(() => {
    return isNewsExpanded ? sortedNews : sortedNews.slice(0, 3);
  }, [sortedNews, isNewsExpanded]);

  if (!berandaData.news || berandaData.news.length === 0) {
      return null;
  }

  return (
    <>
      <NewsSection
        language={language}
        visibleNews={visibleNews}
        isNewsExpanded={isNewsExpanded}
        setIsNewsExpanded={setIsNewsExpanded}
        onSelectNewsItem={(item) => onItemClick(item)}
        totalNewsItems={sortedNews.length}
        noBackground={true}
      />
    </>
  );
};
