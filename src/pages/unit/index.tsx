import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { translations, type Language } from '../../utils/translations';
import { localizeArray } from '../../utils/localize';
import { unitData } from '../../data/unitData';
import { ContextSection } from './section-context';
import { scrollPageToTop } from '../../utils/scroll';

export default function MainUnit({ language = 'id' as Language }: { language?: Language }) {
  const navigate = useNavigate();
  const location = useLocation();
  const t = translations[language];

  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  const pathParts = location.pathname.split('/');
  const unitParam = pathParts.length > 2 ? pathParts[2] : '';
  const validUnits = Object.keys(unitData.units || {});
  const activeTab = validUnits.includes(unitParam) ? unitParam : validUnits[0];

  useEffect(() => {
    scrollPageToTop('instant');
    setIsVideoPlaying(false);
  }, [activeTab]);

  const currentUnit = (unitData.units as Record<string, any>)?.[activeTab] || {};
  const localizedMission = localizeArray(currentUnit.mission || [], language);
  const localizedPrograms = localizeArray(currentUnit.programs || [], language);

  return (
    <div className="bg-transparent min-h-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <ContextSection
        data={unitData}
        currentUnit={currentUnit}
        activeTab={activeTab}
        handleTabChange={(tab: string) => navigate(`/unit/${tab}`)}
        isBlur={false}
        t={t}
        isVideoPlaying={isVideoPlaying}
        setIsVideoPlaying={setIsVideoPlaying}
        localizedMission={localizedMission}
        localizedPrograms={localizedPrograms}
        language={language}
      />
    </div>
  );
}
