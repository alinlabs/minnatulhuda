import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { X, Download } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { useApp } from '../context/AppContext';
import { translations } from '../utils/translations';
import { LazyImage } from './LazyLoad';

interface WelcomePopupProps {
  onClose: () => void;
}

export default function WelcomePopup({ onClose }: WelcomePopupProps) {
  const { language } = useApp();
  const t = translations[language];
  const { isInstallable, promptInstall } = usePwaInstall();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 639px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 639px)');
    const handleChange = () => setIsMobile(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useLockBodyScroll(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[150] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden overscroll-none"
    >
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={onClose}
        className="bottom-sheet-backdrop absolute inset-0"
      />

      <motion.div
        initial={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.94, y: 16 }}
        animate={isMobile ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
        exit={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.94, y: 16 }}
        transition={
          isMobile
            ? { duration: 0.34, ease: [0.22, 1, 0.36, 1] }
            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
        }
        onClick={(e) => e.stopPropagation()}
        style={isMobile ? { paddingBottom: 'env(safe-area-inset-bottom)' } : undefined}
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-[1.75rem] rounded-b-none sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 border-b-0 sm:border-b z-10 flex flex-col max-h-[90dvh] will-change-transform"
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-2 flex items-center justify-center text-white/95 hover:text-white hover:scale-110 active:scale-90 transition-all duration-200 ease-out drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] cursor-pointer focus:outline-none"
          aria-label={t.common.close}
        >
          <X size={22} strokeWidth={1.75} />
        </button>

        <div className="relative h-48 sm:h-56 bg-slate-200 dark:bg-slate-800 shrink-0">
          <LazyImage
            src="/gambar/banner_desktop1.webp"
            alt={t.home.quick_daftar_tag}
            eager
            wrapperClassName="relative w-full h-full overflow-hidden"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none z-20" />
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="flex justify-start mb-4">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 text-xs font-black rounded-full uppercase tracking-wider">
              {language === 'en' ? 'Admissions 2024/2025' : language === 'ar' ? 'القبول ٢٠٢٤ / ٢٠٢٥' : 'PPDB 2024/2025'}
            </span>
          </div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-3 tracking-tight">
            {language === 'ar' ? 'أهلاً وسهلاً' : 'Ahlan Wa Sahlan'}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 font-medium">
            {language === 'en'
              ? "Welcome to Minnatul Huda Islamic Boarding School. New Student Admissions are now open! Let's join us in nurturing an accomplished Qur'anic generation."
              : language === 'ar'
                ? 'مرحباً بكم في معهد منة الهدى الإسلامي. باب القبول للطلاب الجدد مفتوح الآن! انضموا إلينا لإعداد جيل قرآني متفوق.'
                : "Selamat Datang di Pondok Pesantren Minnatul Huda. Penerimaan Peserta Didik Baru (PPDB) telah dibuka! Mari bergabung bersama kami mencetak generasi Qur'ani yang berprestasi."}
          </p>

          {isInstallable && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={promptInstall}
                className="w-full px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <Download size={18} />
                {language === 'en' ? 'Install App (PWA)' : language === 'ar' ? 'تثبيت التطبيق' : 'Instal Aplikasi (PWA)'}
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
