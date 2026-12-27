import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, type NavigateFunction } from 'react-router-dom';
import type { Language } from '../utils/translations';
import type { ThemeMode, UserSession } from '../types';
import { useLockBodyScroll } from '../hooks/useLockBodyScroll';
import { scrollPageToTop } from '../utils/scroll';
import { CloseIcon, DownloadIcon, SunIcon, MoonIcon, UserCircleIcon } from './Icons';

interface LanguageOption {
  code: Language;
  label: string;
  fullName: string;
}

interface MobileSidebarProps {
  isMobileMenuOpen: boolean;
  language: Language;
  setLanguage: (lang: Language) => void;
  languages: readonly LanguageOption[];
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  closeMenu: () => void;
  isAdmin: boolean;
  user: UserSession | null;
  isInstallable: boolean;
  handleInstallClick: () => void;
  navigate: NavigateFunction;
  t: any;
}

const UNIT_LINKS = [
  { label: 'MI Al-Hikmah', href: '/unit/mi' },
  { label: 'MTs Negeri', href: '/unit/mts' },
  { label: 'SMP-BP', href: '/unit/smp' },
  { label: 'SMKS-IT', href: '/unit/smk' },
  { label: 'MA', href: '/unit/ma' },
];

export function MobileSidebar({
  isMobileMenuOpen,
  language,
  setLanguage,
  languages,
  theme,
  setTheme,
  closeMenu,
  isAdmin,
  user,
  isInstallable,
  handleInstallClick,
  navigate,
  t,
}: MobileSidebarProps) {
  const location = useLocation();
  useLockBodyScroll(isMobileMenuOpen);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, closeMenu]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[120] lg:hidden" dir="ltr">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={closeMenu}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 h-full w-[280px] sm:w-[320px] bg-white dark:bg-slate-900 shadow-2xl flex flex-col will-change-transform"
          >
            {/* Sidebar Header with Logo & Pondok Pesantren Name */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 gap-3 shrink-0">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                  scrollPageToTop('auto');
                  closeMenu();
                }}
                className="flex items-center gap-2.5 min-w-0"
              >
                <img
                  src="/gambar/logo.png"
                  alt="Minnatul Huda Logo"
                  className="w-10 h-10 object-contain shrink-0"
                />
                <div className="flex flex-col justify-center leading-tight min-w-0">
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {t.loader.foundation}
                  </span>
                  <span className="text-base font-bold font-lora text-emerald-800 dark:text-emerald-400 truncate">
                    Minnatul Huda
                  </span>
                </div>
              </a>
              <button
                type="button"
                onClick={closeMenu}
                aria-label={t.common.close}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              >
                <CloseIcon />
              </button>
            </div>

            <nav className="flex-grow py-5 px-5 space-y-6 overflow-y-auto overscroll-contain">
              {/* Unit Pendidikan - Plain Flat List */}
              <div>
                <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2 mb-2">
                  {t.nav.unit}
                </h3>
                <ul className="space-y-0.5">
                  {UNIT_LINKS.map((unit) => {
                    const isActive = location.pathname === unit.href;
                    return (
                      <li key={unit.href}>
                        <a
                          href={unit.href}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(unit.href);
                            closeMenu();
                          }}
                          className={`flex items-center justify-between px-2 py-2.5 text-[15px] transition-colors ${
                            isActive
                              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                              : 'text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium'
                          }`}
                        >
                          <span>{unit.label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Navigation Links - Plain Flat List */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <ul className="space-y-0.5">
                  <li>
                    <a
                      href="/prestasi"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/prestasi');
                        closeMenu();
                      }}
                      className={`flex items-center justify-between px-2 py-2.5 text-[15px] transition-colors ${
                        location.pathname.startsWith('/prestasi')
                          ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium'
                      }`}
                    >
                      <span>{t.nav.prestasi}</span>
                      <span className="text-slate-300 dark:text-slate-600">→</span>
                    </a>
                  </li>
                  {isAdmin && (
                    <li>
                      <a
                        href="/admin"
                        onClick={(e) => {
                          e.preventDefault();
                          navigate('/admin');
                          closeMenu();
                        }}
                        className="flex items-center justify-between px-2 py-2.5 text-[15px] font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                      >
                        <span>{t.common.back_to_dashboard}</span>
                        <span className="text-slate-300 dark:text-slate-600">→</span>
                      </a>
                    </li>
                  )}
                </ul>
              </div>

              {/* Language & Theme Settings */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div>
                  <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2 mb-2.5">
                    {t.common.language}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setLanguage(lang.code)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-colors text-center ${
                          language === lang.code
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {lang.fullName}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-2 mb-2.5">
                    {t.common.theme}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTheme('light')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors ${
                        theme === 'light'
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                      title={t.common.light}
                    >
                      <SunIcon />
                      <span>{t.common.light}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTheme('dark')}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors ${
                        theme === 'dark'
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                      title={t.common.dark}
                    >
                      <MoonIcon />
                      <span>{t.common.dark}</span>
                    </button>
                  </div>
                </div>
              </div>

              {isInstallable && (
                <button
                  type="button"
                  onClick={() => {
                    handleInstallClick();
                    closeMenu();
                  }}
                  className="w-full flex items-center justify-center px-4 py-3 text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold text-sm transition-colors"
                >
                  <DownloadIcon />
                  <span className="ml-2">{t.common.install_app}</span>
                </button>
              )}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 mt-auto shrink-0 space-y-2.5">
              <p className="text-[11px] font-medium text-center text-slate-400 tracking-wide uppercase">
                {t.footer.short_title}
              </p>
              <a
                href={user ? (isAdmin ? '/admin' : '/login') : '/login'}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(user ? (isAdmin ? '/admin' : '/login') : '/login');
                  closeMenu();
                }}
                className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-colors ${
                  user
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                }`}
              >
                <UserCircleIcon />
                <span>{user ? (isAdmin ? t.common.dashboard : user.name) : t.auth.btn_login}</span>
              </a>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
