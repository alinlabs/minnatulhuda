
import React, { useState, useEffect } from 'react';
import { Language, translations } from '../utils/translations';

interface FaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
}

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

const FaqModal: React.FC<FaqModalProps> = ({ isOpen, onClose, language = 'id' }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  
  // Data FAQ Statis (Inline)
  const faqData = [
      {
        question: language === 'id' ? "Apa jenjang yang tersedia?" : language === 'en' ? "What levels are available?" : "ما هي المراحل المتاحة؟",
        answer: language === 'id' ? "Kami menyediakan jenjang MI, MTs, SMP, dan SMK (IT & Agribisnis)." : language === 'en' ? "We provide MI, MTs, SMP, and SMK (IT & Agribusiness) levels." : "نوفر مراحل الابتدائية، المتوسطة، الإعدادية، والمهنية."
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

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 z-[100] flex items-center justify-center p-4 pt-[10vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 flex flex-col max-h-[70vh] md:max-h-[80vh] animate-fade-in-zoom overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-emerald-50/50">
          <div>
            <h2 className="text-2xl font-bold text-emerald-900 font-lora">{translations[language].nav.faq || 'FAQ'}</h2>
            <p className="text-xs text-slate-500">{translations[language].common.faq_subtitle || 'Pertanyaan yang sering diajukan'}</p>
          </div>
        </div>

        <div className="overflow-y-auto p-4 md:p-6 space-y-3 scrollbar-hide">
          {faqData.map((item: any, index: number) => {
             const isActive = openIndex === index;
             return (
              <div 
                key={index} 
                className={`border rounded-xl transition-all duration-300 overflow-hidden ${isActive ? 'border-emerald-200 bg-emerald-50/30 shadow-sm' : 'border-gray-100 bg-white hover:border-emerald-100'}`}
              >
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full flex items-center justify-between p-4 text-left focus:outline-none"
                >
                  <span className={`font-semibold text-sm md:text-base ${isActive ? 'text-emerald-800' : 'text-slate-700'}`}>
                    {item.question}
                  </span>
                  <ChevronDownIcon isOpen={isActive} />
                </button>
                
                <div 
                  className={`transition-all duration-300 ease-in-out ${isActive ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                  <div className="p-4 pt-0 text-sm text-slate-600 leading-relaxed border-t border-emerald-100/50 mt-2">
                    {item.answer}
                  </div>
                </div>
              </div>
             );
          })}
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
            <p className="text-xs text-slate-500">{translations[language].common.faq_more_questions} <a href="https://wa.me/6287764777698" className="text-emerald-600 font-bold hover:underline">{translations[language].common.faq_wa_admin}</a></p>
        </div>
      </div>
    </div>
  );
};

export default FaqModal;
