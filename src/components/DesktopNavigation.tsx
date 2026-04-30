import React from 'react';
import { Language } from '../utils/translations';
import { ChevronDownIcon, GlobeIcon, DownloadIcon, UserCircleIcon, LogoutIcon, EyeIcon, SettingsIcon, SunIcon, MoonIcon } from './Icons';

interface DesktopNavigationProps {
    isAdmin: boolean;
    isDashboard: boolean;
    isScrolled?: boolean;
    adminTab?: string;
    setAdminTab?: (tab: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees') => void;
    navigationItems: any[];
    openDesktopDropdown: string | null;
    handleDesktopDropdownToggle: (id: string) => void;
    triggerButtonRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
    handleSubItemClick: (e: React.MouseEvent, href: string) => void;
    handleNavClick: (e: React.MouseEvent, item: any) => void;
    language: Language;
    setIsSettingsDropdownOpen: (open: boolean) => void;
    isSettingsDropdownOpen: boolean;
    languages: any[];
    setLanguage: (lang: Language) => void;
    theme?: 'light' | 'dark';
    setTheme?: (theme: 'light' | 'dark') => void;
    handleUserViewClick: (e: React.MouseEvent) => void;
    deferredPrompt: any;
    handleInstallClick: () => void;
    t: any;
    user: any;
    onLogout?: () => void;
    navigate: any;
}

export const DesktopNavigation: React.FC<DesktopNavigationProps> = ({
    isAdmin, isDashboard, isScrolled = false, adminTab, setAdminTab, navigationItems,
    openDesktopDropdown, handleDesktopDropdownToggle, triggerButtonRefs,
    handleSubItemClick, handleNavClick, language, setIsSettingsDropdownOpen,
    isSettingsDropdownOpen, languages, setLanguage, theme, setTheme, handleUserViewClick,
    deferredPrompt, handleInstallClick, t, user, onLogout, navigate
}) => {
    return (
        <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 rtl:space-x-reverse">
            {isAdmin && isDashboard && setAdminTab ? (
                // ADMIN NAVIGATION TABS (Only visible in Dashboard)
                <div className="flex gap-2">
                    <button 
                        onClick={() => setAdminTab('overview')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'overview' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                        {t.common.summary}
                    </button>
                    <button 
                        onClick={() => setAdminTab('finance')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'finance' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {t.common.finance}
                    </button>
                    <button 
                        onClick={() => setAdminTab('fees')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'fees' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                        {t.common.fundraising}
                    </button>
                    <button 
                        onClick={() => setAdminTab('content')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'content' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
                        {t.common.home_management?.replace('Manajemen', '') || 'Beranda'}
                    </button>
                    <button 
                        onClick={() => setAdminTab('unit')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'unit' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                        {t.nav.unit}
                    </button>
                    <button 
                        onClick={() => setAdminTab('database')}
                        className={`flex items-center gap-2 px-3 lg:px-4 py-2 font-bold text-xs lg:text-sm rounded-lg transition-all whitespace-nowrap ${adminTab === 'database' ? 'bg-emerald-50 text-emerald-600' : (isScrolled ? 'text-slate-500 hover:text-emerald-500' : 'text-slate-200 hover:text-white')}`}
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
                        {t.common.database}
                    </button>
                </div>
            ) : (
                // STANDARD NAVIGATION (Visible for Users OR Admins in User Mode)
                navigationItems.map((item: any) => {
                  if (item.subItems) {
                    const key = item.id || item.name;
                    const isDesktopDropdownOpen = openDesktopDropdown === key;
                    return (
                      <div key={key} className="relative">
                        <button
                          ref={(el) => { triggerButtonRefs.current[key] = el; }}
                          onClick={() => handleDesktopDropdownToggle(key)}
                          aria-haspopup="true"
                          aria-expanded={isDesktopDropdownOpen}
                          className={`font-semibold transition-colors flex items-center relative py-2 nav-link-underline uppercase text-xs xl:text-sm ${isScrolled ? 'text-slate-600 hover:text-emerald-600' : 'text-white/90 hover:text-white'}`}
                        >
                          {item.name}
                          <ChevronDownIcon isOpen={isDesktopDropdownOpen} />
                        </button>
                        <div
                          role="menu"
                          aria-label={item.name}
                          className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 xl:w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-2 transition-all duration-300 transform origin-top z-40 ${
                            isDesktopDropdownOpen ? 'opacity-100 visible translate-y-0 scale-100' : 'opacity-0 invisible translate-y-2 scale-95'
                          }`}
                        >
                          {item.subItems.map((subItem: any) => (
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
                      className={`font-semibold transition-colors relative py-2 nav-link-underline uppercase text-xs xl:text-sm ${isScrolled ? 'text-slate-600 hover:text-emerald-600' : 'text-white/90 hover:text-white'}`}
                    >
                      {item.name}
                    </a>
                  );
                })
            )}

            <div className={`h-6 w-px mx-2 transition-colors ${isScrolled ? 'bg-slate-200' : 'bg-white/30'}`}></div>

            {/* Settings Selector (Visible for Users OR Admins in User Mode) */}
            {!isAdmin || !isDashboard ? (
                <div className="relative">
                    <button
                        onClick={() => setIsSettingsDropdownOpen(!isSettingsDropdownOpen)}
                        className={`flex items-center space-x-1 rtl:space-x-reverse transition-colors uppercase font-bold text-xs p-1.5 rounded-full ${isScrolled ? 'text-slate-600 hover:text-emerald-600 hover:bg-slate-100' : 'text-white/90 hover:text-white hover:bg-white/10'}`}
                    >
                        <SettingsIcon />
                    </button>
                     {isSettingsDropdownOpen && (
                        <div className="absolute top-full right-0 mt-3 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 py-3 z-40 animate-fade-in-zoom">
                            <div className="px-4 pb-2 mb-2 border-b border-gray-100 dark:border-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                {t.common.language}
                            </div>
                            {languages.map((lang) => (
                                <button
                                    key={lang.code}
                                    onClick={() => { setLanguage(lang.code as any); setIsSettingsDropdownOpen(false); }}
                                    className={`block w-full text-left rtl:text-right px-5 py-2 text-sm transition-colors ${language === lang.code ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                >
                                    {lang.fullName}
                                </button>
                            ))}
                            
                            <div className="px-4 pt-4 pb-2 mt-2 border-t border-gray-100 dark:border-slate-800 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                                {t.common.theme}
                            </div>
                            <div className="flex px-3 gap-2">
                                <button
                                    onClick={() => { if(setTheme) setTheme('light'); setIsSettingsDropdownOpen(false); }}
                                    className={`flex-1 flex justify-center items-center py-2 rounded-xl border transition-all ${theme === 'light' ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400' : 'border-transparent text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                    title="Terang"
                                >
                                    <SunIcon />
                                </button>
                                <button
                                    onClick={() => { if(setTheme) setTheme('dark'); setIsSettingsDropdownOpen(false); }}
                                    className={`flex-1 flex justify-center items-center py-2 rounded-xl border transition-all ${theme === 'dark' ? 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400' : 'border-transparent text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                    title="Gelap"
                                >
                                    <MoonIcon />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                /* Admin: View User Mode Button (Only in Dashboard) */
                <a
                    href="/"
                    onClick={handleUserViewClick}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full text-[10px] md:text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${isScrolled ? 'bg-slate-100 hover:bg-slate-200 text-slate-600' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                >
                    <EyeIcon />
                    <span>{t.common.admin_view}</span>
                </a>
            )}
            
            {/* Install App Button (Desktop) - Hidden for Admin Dashboard */}
            {(!isAdmin || !isDashboard) && deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors shadow-sm text-xs font-bold uppercase tracking-wider ${isScrolled ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-white text-emerald-700 hover:bg-emerald-50'}`}
                title={t.common.install_desc}
              >
                <DownloadIcon />
                <span>{t.nav.install}</span>
              </button>
            )}

            {/* Login / Logout Button */}
            <a
              href={isAdmin && isDashboard ? "/" : "/login"}
              onClick={(e) => {
                  if (isAdmin && isDashboard && onLogout) {
                      e.preventDefault();
                      onLogout();
                  } else {
                      e.preventDefault();
                      navigate('/login');
                  }
              }}
              className={`flex items-center gap-2 font-bold py-2.5 px-6 rounded-full text-sm transition-all duration-300 active:scale-95 ${
                  user 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100' 
                  : (isScrolled ? 'bg-slate-900 hover:bg-slate-800 text-white shadow-lg' : 'bg-white hover:bg-slate-100 text-slate-800 shadow-lg')
              }`}
            >
              {user ? (
                  <>
                    <UserCircleIcon />
                    {isAdmin && isDashboard ? t.nav.logout : (isAdmin ? t.common.dashboard : user.name.split(' ')[0])} 
                    {isAdmin && isDashboard && <LogoutIcon />}
                  </>
              ) : (
                  t.nav.login
              )}
            </a>
        </div>
    );
};
