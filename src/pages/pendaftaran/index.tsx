import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { translations, type Language } from '../../utils/translations';
import { FormIcon, RuleIcon, MoneyIcon, type TabType, type LevelType, getDaftarData } from './shared';
import { FormSection } from './section-form';
import { RulesSection } from './section-rules';
import { FeesSection } from './section-fees';

const VALID_TABS: TabType[] = ['formulir', 'ketentuan', 'biaya'];

export default function MainDaftar({ language = 'id' as Language }: { language?: Language }) {
  const t = translations[language];
  const DAFTAR_DATA = getDaftarData(language);
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedLevelFee, setSelectedLevelFee] = useState<LevelType>('mts');

  const pathParts = location.pathname.split('/');
  const subPath = pathParts.length > 2 ? pathParts[2] : '';

  if (!VALID_TABS.includes(subPath as TabType)) {
    return <Navigate to="/pendaftaran/formulir" replace />;
  }

  const activeTab = subPath as TabType;

  const tabs = [
    { id: 'formulir' as const, label: t.daftar.tab_form, icon: FormIcon },
    { id: 'ketentuan' as const, label: t.daftar.tab_rules, icon: RuleIcon },
    { id: 'biaya' as const, label: t.daftar.tab_fees, icon: MoneyIcon },
  ];

  return (
    <div className="bg-transparent min-h-full pb-10" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="container mx-auto px-2 sm:px-4 mb-10 relative z-30 -mt-8 sm:-mt-12 flex justify-center w-full">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-1 sm:p-2 rounded-[2rem] sm:rounded-full shadow-lg border border-white/20 dark:border-slate-700/50 flex w-full max-w-md sm:max-w-xl mx-auto gap-1 justify-between items-stretch">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(`/pendaftaran/${tab.id}`)}
                className={`flex flex-col sm:flex-row items-center justify-center flex-1 min-w-0 px-1 py-2 sm:px-6 sm:py-3 rounded-[1.5rem] sm:rounded-full text-[9px] sm:text-sm font-bold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-md transform scale-100'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60 hover:text-emerald-600'
                }`}
              >
                <span className="mb-0.5 sm:mb-0 sm:ltr:mr-2 sm:rtl:ml-2 scale-75 sm:scale-100 flex-shrink-0">
                  <Icon />
                </span>
                <span className="truncate leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6">
        {activeTab === 'formulir' && <FormSection t={t} DAFTAR_DATA={DAFTAR_DATA} />}
        {activeTab === 'ketentuan' && <RulesSection t={t} DAFTAR_DATA={DAFTAR_DATA} />}
        {activeTab === 'biaya' && (
          <FeesSection
            t={t}
            DAFTAR_DATA={DAFTAR_DATA}
            selectedLevelFee={selectedLevelFee}
            setSelectedLevelFee={setSelectedLevelFee}
          />
        )}
      </div>
    </div>
  );
}
