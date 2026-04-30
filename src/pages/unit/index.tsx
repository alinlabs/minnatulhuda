
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { translations, Language } from '../../utils/translations';
import { localizeArray } from './shared';
import { unitData } from '../../data/unitData';

import { HeroSection } from './section-hero';
import { ContextSection } from './section-context';

// --- COMPONENTS ---

interface MainUnitProps {
    language?: Language;
}

const MainUnit: React.FC<MainUnitProps> = ({ language = 'id' as Language }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const t = translations[language];
  
  const [data, setData] = useState<any>(unitData);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  
  // Extract activeTab from URL, fallback to 'mts' if invalid
  const pathParts = location.pathname.split('/');
  const unitParam = pathParts.length > 2 ? pathParts[2] : '';
  const validUnits = Object.keys(data.units || {});
  const activeTab = validUnits.includes(unitParam) ? unitParam : validUnits[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsVideoPlaying(false);
  }, [activeTab]);

  const currentUnit = data.units?.[activeTab] || {};
  const isBlur = false; 

  const handleTabChange = (tab: string) => {
    navigate(`/unit/${tab}`);
  };

  const localizedMission = localizeArray(currentUnit.mission || [], language);
  const localizedPrograms = localizeArray(currentUnit.programs || [], language);

  return (
    <div className="bg-transparent min-h-screen" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      <HeroSection 
        data={data}
        t={t}
        activeTab={activeTab}
        language={language}
      />

      <ContextSection 
        data={data}
        currentUnit={currentUnit}
        activeTab={activeTab}
        handleTabChange={handleTabChange}
        isBlur={isBlur}
        t={t}
        isVideoPlaying={isVideoPlaying}
        setIsVideoPlaying={setIsVideoPlaying}
        localizedMission={localizedMission}
        localizedPrograms={localizedPrograms}
        language={language}
      />

    </div>
  );
};

export default MainUnit;
