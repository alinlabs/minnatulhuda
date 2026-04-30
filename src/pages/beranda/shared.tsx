import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../../utils/translations';

// ==========================================
// UTILITIES
// ==========================================
export const getLocalizedContent = (obj: any, language: Language) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj['id'] || '';
};

export const localizeArrayData = (arr: any[], language: Language) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(item => {
        if (typeof item === 'string') return item;
        if (typeof item === 'object' && item !== null) {
           const hasTranslationKeys = ('id' in item) || ('en' in item) || ('ar' in item);
           const hasComplexKeys = 'title' in item || 'name' in item || 'icon' in item || 'image' in item || 'label' in item || 'value' in item || 'desc' in item || 'role' in item || 'bio' in item || 'quote' in item;
           
           if (hasTranslationKeys && !hasComplexKeys) {
               return getLocalizedContent(item, language);
           }
        }
        const newItem: any = { ...item };
        for (const key in newItem) {
            const val = newItem[key];
            if (typeof val === 'object' && val !== null && ('id' in val || 'en' in val || 'ar' in val)) {
                newItem[key] = getLocalizedContent(val, language);
            }
        }
        return newItem;
    });
};

export const shuffleArray = (array: any[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// ==========================================
// SHARED COMPONENTS & ICONS
// ==========================================

export const CloseIconGeneric: React.FC<{ className?: string, onClick?: () => void }> = ({ className, onClick }) => (
  <svg onClick={onClick} className={className || "w-6 h-6"} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
);

export const SendIcon: React.FC = () => (<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>);

export const ExternalLinkIcon: React.FC = () => (<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>);

export const ArrowRightIcon: React.FC = () => (<svg className="w-4 h-4 ml-1 transition-transform duration-300 group-hover/btn:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>);

export const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
    <svg className={`w-4 h-4 ${filled ? 'text-amber-400' : 'text-gray-300 dark:text-gray-600'}`} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
);

export const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex space-x-1">{[1, 2, 3, 4, 5].map((star) => <StarIcon key={star} filled={star <= rating} />)}</div>
);

export const IconMap: { [key: string]: React.FC<{ className?: string }> } = {
  QuranSunnah: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>,
  ScienceTech: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>,
  IlmuTeknologi: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>,
  Independence: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
  Kemandirian: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
  Character: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>,
  Akhlak: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>,
  Academics: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>,
  Akademik: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>,
  Diniyah: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 4v12l-4-2-4 2V4M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
  Agribusiness: ({ className }) => <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
};

interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  type?: string;
  className?: string;
}

export const FloatingInput: React.FC<FloatingInputProps> = ({ label, name, type = 'text', className = '', ...props }) => (
  <div className={`relative w-full ${className}`}>
    <input
      type={type}
      id={name}
      name={name}
      placeholder=" "
      className="
        peer w-full px-4 pt-6 pb-2
        rounded-xl border border-emerald-100/50 dark:border-slate-700
        bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
        text-slate-900 dark:text-slate-100
        focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
        outline-none transition-all shadow-sm
        disabled:opacity-50 disabled:cursor-not-allowed
      "
      {...props}
    />
    <label
      htmlFor={name}
      className="
        absolute left-4 top-2
        text-slate-500 dark:text-slate-400
        text-xs font-bold
        pointer-events-none
        transition-all duration-200
        peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal
        peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold
      "
    >
      {label}
    </label>
  </div>
);

interface FloatingSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: { value: string; label: string }[];
}

export const FloatingSelect: React.FC<FloatingSelectProps> = ({ label, name, options, ...props }) => (
  <div className="relative w-full">
    <div className="relative">
      <select
        id={name}
        name={name}
        className="
          peer w-full px-4 pt-6 pb-2
          rounded-xl border border-emerald-100/50 dark:border-slate-700
          bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
          text-slate-900 dark:text-slate-100
          focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
          outline-none transition-all appearance-none shadow-sm
        "
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <label
        htmlFor={name}
        className="
          absolute left-4 top-2
          text-xs font-bold text-emerald-600 dark:text-emerald-400
          pointer-events-none
        "
      >
        {label}
      </label>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
    </div>
  </div>
);

export const Section: React.FC<{ id: string; title?: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({ id, title, subtitle, children, className = '' }) => {
  return (
    <section id={id} className={`w-full ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 py-8 md:py-10">
          {title && (
              <div className="text-center mb-6 md:mb-10">
                  <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 tracking-tight font-lora">
                    {title}
                  </h2>
                  {subtitle && <div className="h-1.5 w-20 bg-emerald-500 rounded-full mx-auto mt-4 mb-4"></div>}
                  {subtitle && <p className="mt-2 text-md text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">{subtitle}</p>}
              </div>
          )}
          {children}
      </div>
    </section>
  );
};

export const ScrollAnimationWrapper: React.FC<{ children: React.ReactNode, className?: string, delay?: number }> = ({ children, className = '', delay = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px -10% 0px" }}
            transition={{ duration: 0.8, delay: delay / 1000, ease: [0.16, 1, 0.3, 1] }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

export const useAutoScroll = (ref: React.RefObject<HTMLDivElement>, intervalTime: number = 5000) => {
    React.useEffect(() => {
        if (window.innerWidth >= 768) return;

        const interval = setInterval(() => {
            if (ref.current) {
                const { scrollLeft, scrollWidth, clientWidth } = ref.current;
                const scrollAmount = clientWidth;

                if (scrollLeft + clientWidth >= scrollWidth - 10) {
                    ref.current.scrollTo({ left: 0, behavior: 'smooth' });
                } else {
                    ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
                }
            }
        }, intervalTime);

        return () => clearInterval(interval);
    }, [ref, intervalTime]);
};
