import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations, Language } from '../../utils/translations';
import { FormIcon, RuleIcon, MoneyIcon, TabType, LevelType, getDaftarData } from './shared';
import { FormSection } from './section-form';
import { RulesSection } from './section-rules';
import { FeesSection } from './section-fees';
import { HeroSection } from '../beranda/section-hero';

interface MainDaftarProps {
    language?: Language;
}

const MainDaftar: React.FC<MainDaftarProps> = ({ language = 'id' as Language }) => {
  const t = translations[language];
  const DAFTAR_DATA = getDaftarData(language);
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab from URL path
  const pathParts = location.pathname.split('/');
  const subPath = pathParts.length > 2 ? pathParts[2] : '';

  const validTabs: TabType[] = ['formulir', 'ketentuan', 'biaya'];
  const initialTab: TabType = validTabs.includes(subPath as TabType) ? (subPath as TabType) : 'formulir';

  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [selectedLevelFee, setSelectedLevelFee] = useState<LevelType>('mts');

  useEffect(() => {
    // If navigating directly to /pendaftaran or an invalid subpath, push to /pendaftaran/formulir
    if (!validTabs.includes(subPath as TabType)) {
      navigate('/pendaftaran/formulir', { replace: true });
    } else {
      setActiveTab(subPath as TabType);
    }
  }, [subPath, navigate]);

  const handleTabChange = (tabId: TabType) => {
    setActiveTab(tabId);
    navigate(`/pendaftaran/${tabId}`);
  };
  
  const tabs = [
    { id: 'formulir', label: t.daftar.tab_form, icon: FormIcon },
    { id: 'ketentuan', label: t.daftar.tab_rules, icon: RuleIcon },
    { id: 'biaya', label: t.daftar.tab_fees, icon: MoneyIcon },
  ];

  return (
    <div className="bg-transparent min-h-screen pb-10" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <HeroSection language={language} />
      
      {/* 2. FLOATING TAB NAVIGATION */}
      <div className="container mx-auto px-2 sm:px-4 mb-10 relative z-30 -mt-8 sm:-mt-12 flex justify-center w-full">
          {/* Responsive Container without Scroll on Mobile */}
          <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-1 sm:p-2 rounded-[2rem] sm:rounded-full shadow-lg border border-white/20 dark:border-slate-700/50 flex w-full max-w-md sm:max-w-xl mx-auto gap-1 justify-between items-stretch">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id as TabType)}
                  className={`flex flex-col sm:flex-row items-center justify-center flex-1 min-w-0 px-1 py-2 sm:px-6 sm:py-3 rounded-[1.5rem] sm:rounded-full text-[9px] sm:text-sm font-bold transition-all duration-300 ${
                    activeTab === tab.id 
                    ? 'bg-emerald-600 text-white shadow-md transform scale-100' 
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60 hover:text-emerald-600'
                  }`}
                >
                  <span className="mb-0.5 sm:mb-0 sm:ltr:mr-2 sm:rtl:ml-2 scale-75 sm:scale-100 flex-shrink-0"><Icon /></span>
                  <span className="truncate leading-tight">{tab.label}</span>
                </button>
              )
            })}
          </div>
      </div>

      {/* 3. CONTENT AREA */}
      <div className="container mx-auto px-4 sm:px-6">
        {activeTab === 'formulir' && <FormSection t={t} DAFTAR_DATA={DAFTAR_DATA} />}
        {activeTab === 'ketentuan' && <RulesSection DAFTAR_DATA={DAFTAR_DATA} />}
        {activeTab === 'biaya' && <FeesSection t={t} DAFTAR_DATA={DAFTAR_DATA} selectedLevelFee={selectedLevelFee} setSelectedLevelFee={setSelectedLevelFee} />}
      </div>
    </div>
  );
};

export default MainDaftar;
