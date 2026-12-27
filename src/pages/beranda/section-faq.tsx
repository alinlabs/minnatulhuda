import React, { useState } from 'react';
import { Section } from './shared';
import { Language, translations } from '../../utils/translations';

const ChevronDownIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    className={`w-5 h-5 text-emerald-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
  </svg>
);

export const FaqSection: React.FC<{ language: Language }> = ({ language }) => {
  const t = translations[language];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  // Data FAQ Statis (Inline)
  const faqData = [
      {
        question: language === 'id' ? "Apa jenjang yang tersedia?" : language === 'en' ? "What levels are available?" : "ما هي المراحل المتاحة؟",
        answer: language === 'id' ? "Kami menyediakan jenjang MI, MTs, SMP, dan SMK (IT & Agribisnis) serta MA." : language === 'en' ? "We provide MI, MTs, SMP, SMK (IT & Agribusiness), and MA levels." : "نوفر مراحل الابتدائية، المتوسطة، الإعدادية، المهنية و الثانوية."
      },
      {
        question: language === 'id' ? "Apakah wajib asrama?" : language === 'en' ? "Is boarding mandatory?" : "هل السكن إلزامي؟",
        answer: language === 'id' ? "Wajib untuk SMP BP, dan sangat disarankan untuk jenjang lainnya." : language === 'en' ? "Mandatory for SMP BP, and highly recommended for other levels." : "إلزامي للإعدادية، وموصى به بشدة للمراحل الأخرى."
      },
      {
        question: language === 'id' ? "Kapan pendaftaran dibuka?" : language === 'en' ? "When does registration open?" : "متى يفتح التسجيل؟",
        answer: language === 'id' ? "Pendaftaran dibuka setiap tahun mulai bulan Desember hingga Juli." : language === 'en' ? "Registration opens annually from December to July." : "يفتح التسجيل سنوياً من ديسمبر إلى يوليو."
      },
      {
        question: language === 'id' ? "Apakah ada beasiswa?" : language === 'en' ? "Is there a scholarship?" : "هل توجد منح دراسية؟",
        answer: language === 'id' ? "Ya, tersedia beasiswa untuk yatim piatu dan siswa berprestasi." : language === 'en' ? "Yes, scholarships are available for orphans and achieving students." : "نعم، تتوفر منح للأيتام والطلاب المتفوقين."
      }
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <Section id="faq" className="bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="w-full" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        <div className="text-center mb-12">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-widest uppercase text-xs bg-emerald-50 dark:bg-emerald-900/30 px-4 py-1.5 rounded-full mb-4 inline-block">
                {t.nav.faq || 'FAQ'}
            </span>
            <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora">{t.home.faq_title}</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4 items-start">
          {faqData.map((item: any, index: number) => {
             const isActive = openIndex === index;
             return (
              <div 
                key={item.question || index}
                className={`border rounded-2xl transition-colors duration-200 overflow-hidden ${isActive ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10 shadow-sm' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-100 dark:hover:border-emerald-900'}`}
              >
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex items-center justify-between gap-3 p-5 md:p-6 text-left rtl:text-right focus:outline-none group"
                >
                  <span className={`font-semibold text-base md:text-lg transition-colors ${isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'}`}>
                    {item.question}
                  </span>
                  <ChevronDownIcon isOpen={isActive} />
                </button>
                
                <div 
                  className={`transition-[max-height,opacity] duration-200 ease-in-out ${isActive ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <div className="p-5 md:p-6 pt-0 text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.answer}
                  </div>
                </div>
              </div>
             );
          })}
        </div>
        
        <div className="mt-12 text-center">
            <p className="text-sm md:text-base text-slate-500 dark:text-slate-400">
                {t.common.faq_more_questions} <br className="md:hidden" />
                <a href="https://wa.me/6287764777698" className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold hover:underline mt-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.347-.272.297-1.04 1.016-1.04 2.479 0 1.463 1.065 2.876 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                    {t.common.faq_wa_admin}
                </a>
            </p>
        </div>
      </div>
    </Section>
  );
};
