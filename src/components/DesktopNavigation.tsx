import type { MouseEvent, RefObject } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import type { Language } from '../utils/translations';
import type { ThemeMode, UserSession } from '../types';
import { ChevronDownIcon, DownloadIcon, UserCircleIcon, SettingsIcon, SunIcon, MoonIcon } from './Icons';

interface NavSubItem {
  name: string;
  href: string;
}

interface NavItem {
  name: string;
  id?: string;
  href?: string;
  subItems?: NavSubItem[];
}

interface LanguageOption {
  code: Language;
  label: string;
  fullName: string;
}

interface DesktopNavigationProps {
  isAdmin: boolean;
  isScrolled?: boolean;
  navigationItems: NavItem[];
  openDesktopDropdown: string | null;
  handleDesktopDropdownToggle: (id: string) => void;
  triggerButtonRefs: RefObject<Record<string, HTMLButtonElement | null>>;
  handleSubItemClick: (e: MouseEvent, href: string) => void;
  handleNavClick: (e: MouseEvent, item: NavItem) => void;
  language: Language;
  setIsSettingsDropdownOpen: (open: boolean) => void;
  isSettingsDropdownOpen: boolean;
  languages: readonly LanguageOption[];
  setLanguage: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  isInstallable: boolean;
  handleInstallClick: () => void;
  t: any;
  user: UserSession | null;
  navigate: NavigateFunction;
}

export function DesktopNavigation({
  isAdmin,
  isScrolled = false,
  navigationItems,
  openDesktopDropdown,
  handleDesktopDropdownToggle,
  triggerButtonRefs,
  handleSubItemClick,
  handleNavClick,
  language,
  setIsSettingsDropdownOpen,
  isSettingsDropdownOpen,
  languages,
  setLanguage,
  theme,
  setTheme,
  isInstallable,
  handleInstallClick,
  t,
  user,
  navigate,
}: DesktopNavigationProps) {
  return (
    <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 rtl:space-x-reverse">
      {navigationItems.map((item) => {
        if (item.subItems) {
          const key = item.id || item.name;
          const isDesktopDropdownOpen = openDesktopDropdown === key;
          return (
            <div key={key} className="relative">
              <button
                ref={(el) => {
                  triggerButtonRefs.current[key] = el;
                }}
                onClick={() => handleDesktopDropdownToggle(key)}
                aria-haspopup="true"
                aria-expanded={isDesktopDropdownOpen}
                className={`font-semibold transition-colors duration-300 flex items-center relative py-2 nav-link-underline uppercase text-xs xl:text-sm ${
                  isScrolled ? 'text-slate-600 dark:text-slate-300 hover:text-emerald-600' : 'text-white/90 hover:text-white'
                }`}
              >
                {item.name}
                <ChevronDownIcon isOpen={isDesktopDropdownOpen} />
              </button>
              <div
                role="menu"
                aria-label={item.name}
                className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 xl:w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-2 transition-all duration-150 transform origin-top z-40 ${
                  isDesktopDropdownOpen ? 'opacity-100 visible translate-y-0 scale-100' : 'opacity-0 invisible translate-y-2 scale-95 pointer-events-none'
                }`}
              >
                {item.subItems.map((subItem) => (
                  <a
                    key={subItem.name}
                    href={subItem.href}
                    role="menuitem"
                    className="block px-5 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg mx-1 text-left rtl:text-right"
                    onClick={(e) => handleSubItemClick(e, subItem.href)}
                  >
                    {subItem.name}
                  </a>
                ))}
              </div>
            </div>
          );
        }
        return (
          <a
            key={item.name}
            href={item.href}
            onClick={(e) => handleNavClick(e, item)}
            className={`font-semibold transition-colors duration-300 relative py-2 nav-link-underline uppercase text-xs xl:text-sm ${
              isScrolled ? 'text-slate-600 dark:text-slate-300 hover:text-emerald-600' : 'text-white/90 hover:text-white'
            }`}
          >
            {item.name}
          </a>
        );
      })}

      <div className="relative">
        <button
          onClick={() => setIsSettingsDropdownOpen(!isSettingsDropdownOpen)}
          className={`flex items-center space-x-1 rtl:space-x-reverse transition-colors duration-300 uppercase font-bold text-xs p-1.5 rounded-full ${
            isScrolled
              ? 'text-slate-600 dark:text-slate-300 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800'
              : 'text-white/90 hover:text-white hover:bg-white/10'
          }`}
          aria-label={t.common.settings}
        >
          <SettingsIcon />
        </button>
        {isSettingsDropdownOpen && (
          <div className="absolute top-full right-0 mt-3 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-3 z-40 animate-fade-in-zoom">
            <div className="px-4 pb-2 mb-2 border-b border-gray-100 dark:border-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {t.common.language}
            </div>
            <div className="px-2 space-y-1">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code);
                    setIsSettingsDropdownOpen(false);
                  }}
                  className={`block w-full text-left rtl:text-right px-3 py-2 rounded-xl text-sm transition-colors ${
                    language === lang.code
                      ? 'bg-emerald-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {lang.fullName}
                </button>
              ))}
            </div>

            <div className="px-4 pt-4 pb-2 mt-2 border-t border-gray-100 dark:border-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
              {t.common.theme}
            </div>
            <div className="flex px-3 gap-2">
              <button
                onClick={() => {
                  setTheme('light');
                  setIsSettingsDropdownOpen(false);
                }}
                className={`flex-1 flex justify-center items-center py-2 rounded-xl border transition-all ${
                  theme === 'light'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title={t.common.light}
              >
                <SunIcon />
              </button>
              <button
                onClick={() => {
                  setTheme('dark');
                  setIsSettingsDropdownOpen(false);
                }}
                className={`flex-1 flex justify-center items-center py-2 rounded-xl border transition-all ${
                  theme === 'dark'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                title={t.common.dark}
              >
                <MoonIcon />
              </button>
            </div>
          </div>
        )}
      </div>

      {isInstallable && (
        <button
          onClick={handleInstallClick}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors shadow-sm text-xs font-bold uppercase tracking-wider ${
            isScrolled ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-white text-emerald-700 hover:bg-emerald-50'
          }`}
          title={t.common.install_desc}
        >
          <DownloadIcon />
          <span>{t.nav.install}</span>
        </button>
      )}

      <a
        href="/login"
        onClick={(e) => {
          e.preventDefault();
          navigate('/login');
        }}
        className={`flex items-center gap-2 font-bold py-2.5 px-6 rounded-full text-sm transition-colors duration-300 active:scale-95 ${
          user
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            : isScrolled
            ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-lg'
            : 'bg-white hover:bg-slate-100 text-slate-800 shadow-lg'
        }`}
      >
        {user ? (
          <>
            <UserCircleIcon />
            {isAdmin ? t.common.dashboard : user.name.split(' ')[0]}
          </>
        ) : (
          t.nav.login
        )}
      </a>
    </div>
  );
}
