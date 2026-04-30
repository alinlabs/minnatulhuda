
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations, Language } from '../utils/translations';
import { DownloadIcon, HamburgerIcon, SettingsIcon, SunIcon, MoonIcon } from './Icons';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileSidebar } from './MobileSidebar';

interface HeaderProps {
  onOpenFaq: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme?: 'light' | 'dark';
  setTheme?: (theme: 'light' | 'dark') => void;
  user?: any;
  adminTab?: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees';
  setAdminTab?: (tab: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees') => void;
  onLogout?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
    onOpenFaq, 
    language, 
    setLanguage,
    theme,
    setTheme,
    user,
    adminTab,
    setAdminTab,
    onLogout
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null);
  const [isSettingsDropdownOpen, setIsSettingsDropdownOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const location = useLocation();
  const navigate = useNavigate();

  const t = translations[language]; 
  const isAdmin = user && (user.role === 'admin' || user.role === 'administrator');
  const path = location.pathname;
  // Admin hanya dianggap di "Mode Admin" jika berada di halaman login/dashboard
  const isDashboard = path.startsWith('/login'); 
  
  const navRef = useRef<HTMLElement>(null);
  const triggerButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const navigationItems = [
    { name: t.nav.beranda, href: '/' },
    { 
      name: t.nav.unit, 
      id: 'unit',
      subItems: [
        { name: 'MI Al-Hikmah', href: '/unit/mi' },
        { name: 'MTs Negeri', href: '/unit/mts' },
        { name: 'SMP-BP', href: '/unit/smp' },
        { name: 'SMKS-IT', href: '/unit/smk' },
        { name: 'MA', href: '/unit/ma' }
      ]
    },
    { name: t.nav.prestasi, href: '/prestasi' },
    { name: t.nav.pendaftaran, href: '/pendaftaran' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial check
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // PWA Install Prompt Listener
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log("PWA install prompt captured");
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      setDeferredPrompt(null);
    });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        if (openDesktopDropdown) {
          triggerButtonRefs.current[openDesktopDropdown]?.focus();
        }
        setOpenDesktopDropdown(null);
        setIsSettingsDropdownOpen(false);
      }
    };
    if (openDesktopDropdown || isSettingsDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDesktopDropdown, isSettingsDropdownOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (openDesktopDropdown) {
          triggerButtonRefs.current[openDesktopDropdown]?.focus();
        }
        setOpenDesktopDropdown(null);
        setIsSettingsDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openDesktopDropdown, isSettingsDropdownOpen]);

  const openMenu = () => {
    setIsMobileMenuOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    setIsClosing(true);
    document.body.style.overflow = '';
    setTimeout(() => {
      setIsMobileMenuOpen(false);
      setIsClosing(false);
    }, 400);
  };

  const handleDesktopDropdownToggle = (id: string) => {
    setOpenDesktopDropdown(openDesktopDropdown === id ? null : id);
    setIsSettingsDropdownOpen(false);
  };

  const handleNavClick = (e: React.MouseEvent, item: any) => {
      e.preventDefault(); 
      if (item.action === 'faq') {
          onOpenFaq();
      } else if (item.href) {
          navigate(item.href);
          window.scrollTo(0, 0);
      }
      if (isMobileMenuOpen) closeMenu();
  };
  
  const handleSubItemClick = (e: React.MouseEvent, href: string) => {
      e.preventDefault();
      navigate(href);
      setOpenDesktopDropdown(null);
      if (isMobileMenuOpen) closeMenu();
  }
  
  const handleLogoClick = (e: React.MouseEvent) => {
      e.preventDefault();
      navigate('/');
      window.scrollTo(0, 0);
      if (isMobileMenuOpen) closeMenu();
  }

  const handleUserViewClick = (e: React.MouseEvent) => {
      e.preventDefault();
      navigate('/');
      window.scrollTo(0, 0);
      if (isMobileMenuOpen) closeMenu();
  }

  const handleMobileFaqClick = () => {
      onOpenFaq();
      closeMenu();
  }

  const languages = [
      { code: 'id', label: 'ID', fullName: 'Indonesia' },
      { code: 'en', label: 'EN', fullName: 'English' },
      { code: 'ar', label: 'AR', fullName: 'العربية' },
      { code: 'es', label: 'ES', fullName: 'Español' },
      { code: 'fr', label: 'FR', fullName: 'Français' },
      { code: 'de', label: 'DE', fullName: 'Deutsch' },
      { code: 'ja', label: 'JA', fullName: '日本語' },
      { code: 'ko', label: 'KO', fullName: '한국어' },
      { code: 'zh', label: 'ZH', fullName: '中文' }
  ];

  return (
    <>
      <header className={`fixed w-full z-30 transition-all duration-300 ${isScrolled ? 'bg-white dark:bg-slate-950 shadow-md border-b border-gray-100 dark:border-slate-800' : 'bg-transparent border-b border-transparent'} top-0`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
        
        <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 h-16 md:h-20 relative" style={{ zIndex: 10 }}>
          <a href="/" onClick={handleLogoClick} className="flex items-center space-x-1.5 md:space-x-2 rtl:space-x-reverse">
            <img src="/gambar/logo.png" className="h-10 md:h-12 transition-all" alt="Minnatul Huda Logo" />
            <div className="flex flex-col justify-center leading-[1.1] md:leading-none mt-0.5">
              {isAdmin && isDashboard ? (
                  <>
                    <span className={`text-base md:text-[1.1rem] font-bold font-lora transition-colors ${isScrolled ? 'text-emerald-800' : 'text-white'}`}>Minnatul Huda</span>
                    <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-widest transition-colors ${isScrolled ? 'text-slate-500' : 'text-slate-200'}`}>{t.auth.role_admin}</span>
                  </>
              ) : (
                  <>
                    <span className={`text-[9px] md:text-[11px] font-normal transition-colors ${isScrolled ? 'text-slate-500' : 'text-slate-200'}`}>{t.loader.foundation}</span>
                    <span className={`text-base md:text-[1.1rem] font-bold font-lora transition-colors ${isScrolled ? 'text-emerald-800' : 'text-white'}`}>Minnatul Huda</span>
                  </>
              )}
            </div>
          </a>

          {/* Desktop Navigation */}
          <div ref={navRef as any}>
            <DesktopNavigation
                isAdmin={isAdmin}
                isDashboard={isDashboard}
                isScrolled={isScrolled}
                adminTab={adminTab}
                setAdminTab={setAdminTab}
                navigationItems={navigationItems}
                openDesktopDropdown={openDesktopDropdown}
                handleDesktopDropdownToggle={handleDesktopDropdownToggle}
                triggerButtonRefs={triggerButtonRefs}
                handleSubItemClick={handleSubItemClick}
                handleNavClick={handleNavClick}
                language={language}
                setIsSettingsDropdownOpen={setIsSettingsDropdownOpen}
                isSettingsDropdownOpen={isSettingsDropdownOpen}
                languages={languages}
                setLanguage={setLanguage}
                theme={theme}
                setTheme={setTheme}
                handleUserViewClick={handleUserViewClick}
                deferredPrompt={deferredPrompt}
                handleInstallClick={handleInstallClick}
                t={t}
                user={user}
                onLogout={onLogout}
                navigate={navigate}
            />
          </div>

          {/* Mobile Buttons */}
          <div className="lg:hidden flex items-center space-x-3 rtl:space-x-reverse">
            
            {/* Install App Button (Mobile) */}
            {(!isAdmin || !isDashboard) && deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${isScrolled ? 'text-emerald-700 bg-emerald-100' : 'text-emerald-900 bg-white/90 shadow'}`}
                title={t.common.install_desc}
              >
                <DownloadIcon />
                {t.nav.install}
              </button>
            )}

            {/* Mobile Settings Toggle - Visible for Users or Admins in User Mode */}
            {(!isAdmin || !isDashboard) && (
                 <div className="relative">
                    <button
                        onClick={() => setIsSettingsDropdownOpen(!isSettingsDropdownOpen)}
                        className={`p-1.5 rounded-full transition-colors ${isScrolled ? 'text-slate-600 hover:bg-slate-100' : 'text-white hover:bg-white/10'}`}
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
            )}

            <button onClick={openMenu} aria-label="Buka menu" className={`p-2 transition-colors ${isScrolled ? 'text-slate-700 hover:text-emerald-600' : 'text-white hover:text-emerald-200'}`}>
              <HamburgerIcon />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileSidebar
          isMobileMenuOpen={isMobileMenuOpen}
          isClosing={isClosing}
          language={language}
          closeMenu={closeMenu}
          isAdmin={isAdmin}
          isDashboard={isDashboard}
          setAdminTab={setAdminTab}
          handleUserViewClick={handleUserViewClick}
          handleMobileFaqClick={handleMobileFaqClick}
          deferredPrompt={deferredPrompt}
          handleInstallClick={handleInstallClick}
          onLogout={onLogout}
          navigate={navigate}
          t={t}
      />
    </>
  );
};

export default Header;
