import React from 'react';
import { Icons } from './shared';

interface RulesSectionProps {
  DAFTAR_DATA: any;
}

export const RulesSection: React.FC<RulesSectionProps> = ({ DAFTAR_DATA }) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 animate-fade-in-up">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-6 pb-4 border-b border-gray-100 dark:border-slate-800">
            Alur & Persyaratan
        </h3>
        
        <div className="grid md:grid-cols-2 gap-8">
            {/* Alur */}
            <div>
                <h4 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center text-sm">1</span>
                    Alur Pendaftaran
                </h4>
                <ol className="relative border-l border-emerald-200 dark:border-emerald-800 ml-4 rtl:mr-4 rtl:ml-0 rtl:border-r rtl:border-l-0 space-y-6">
                    {DAFTAR_DATA.steps.flow.map((step: string, idx: number) => (
                        <li key={idx} className="ml-6 rtl:mr-6 rtl:ml-0">
                            <span className="absolute flex items-center justify-center w-4 h-4 bg-emerald-500 rounded-full -left-2 rtl:-right-2 rtl:left-auto ring-4 ring-white dark:ring-slate-900">
                                <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                            </span>
                            <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">{step}</p>
                        </li>
                    ))}
                </ol>
            </div>

            {/* Dokumen */}
            <div>
                <h4 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-sm">2</span>
                    Berkas Persyaratan
                </h4>
                <ul className="space-y-3">
                    {DAFTAR_DATA.steps.documents.map((doc: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                            <Icons.CheckIcon />
                            <span className="text-sm text-slate-600 dark:text-slate-300">{doc}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </div>
  );
};
