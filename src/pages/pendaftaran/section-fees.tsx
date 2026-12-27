import React from 'react';
import { Icons, LevelType } from './shared';

interface FeesSectionProps {
  t: any;
  DAFTAR_DATA: any;
  selectedLevelFee: LevelType;
  setSelectedLevelFee: (level: LevelType) => void;
}

export const FeesSection: React.FC<FeesSectionProps> = ({ t, DAFTAR_DATA, selectedLevelFee, setSelectedLevelFee }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 animate-fade-in-up">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-100 dark:border-slate-800">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-lora">
                {t.daftar.est_fee}
            </h3>
            <div className="mt-2 md:mt-0 flex flex-wrap gap-2">
                {DAFTAR_DATA.form.levels.map((lvl: { value: string, label: string }) => (
                    <button 
                        key={lvl.value} 
                        onClick={() => setSelectedLevelFee(lvl.value as LevelType)}
                        className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${selectedLevelFee === lvl.value ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}
                    >
                        {lvl.label.split(' ')[0]}
                    </button>
                ))}
            </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
            {/* Table Header */}
            <div className="bg-slate-50 dark:bg-slate-800 p-4 grid grid-cols-2 font-bold text-slate-700 dark:text-slate-200 text-sm">
                <div>{t.daftar.fee_component}</div>
                <div className="text-right rtl:text-left">{t.daftar.fee_nominal}</div>
            </div>
            
            {/* Content with Blur */}
            <div className="relative">
                <div className="filter blur-sm select-none pointer-events-none p-4 space-y-4 bg-white dark:bg-slate-900">
                    {DAFTAR_DATA.fees[selectedLevelFee].map((fee: any, idx: number) => (
                        <div key={idx} className="grid grid-cols-2 text-sm border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                            <div className="text-slate-600 dark:text-slate-300">{fee.item}</div>
                            <div className="text-right rtl:text-left font-mono text-emerald-600 dark:text-emerald-400 font-bold">{fee.price}</div>
                        </div>
                    ))}
                    <div className="grid grid-cols-2 text-base font-bold pt-2 border-t-2 border-slate-100 dark:border-slate-800">
                        <div className="text-slate-800 dark:text-slate-100">{t.daftar.total_est}</div>
                        <div className="text-right rtl:text-left text-emerald-700 dark:text-emerald-500">{DAFTAR_DATA.totalEstimation}</div>
                    </div>
                </div>

                {/* Overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] p-6 text-center z-10">
                    <Icons.LockIcon />
                    <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">{t.daftar.private_info}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mb-6">
                        {t.daftar.blur_desc}
                    </p>
                    <a 
                        href={DAFTAR_DATA.contactLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-lg transition-transform active:scale-95 flex items-center gap-2"
                    >
                        <Icons.WhatsappIcon /> {t.daftar.btn_brochure}
                    </a>
                </div>
            </div>
        </div>
    </div>
  );
};
