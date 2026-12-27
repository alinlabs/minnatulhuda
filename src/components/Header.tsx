import { useState, useEffect, useLayoutEffect, useRef, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations, SUPPORTED_LANGUAGES } from '../utils/translations';
import { useApp } from '../context/AppContext';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { DownloadIcon, HamburgerIcon } from './Icons';
import { DesktopNavigation } from './DesktopNavigation';
import { MobileSidebar } from './MobileSidebar';
import { getPageScrollTop, scrollPageToTop } from '../utils/scroll';

const HEADER_FADE_DISTANCE = 100;

export default function Header() {
  const { language, setLanguage, theme, setTheme, user } = useApp();
  const { isInstallable, promptInstall } = usePwaInstall();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null);
  const [isSettingsDropdownOpen, setIsSettingsDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => getPageScrollTop() > 45);

  const headerRef = useRef<HTMLElement>(null);
  const solidBgRef = useRef<HTMLDivElement>(null);
  const scrimBgRef = useRef<HTMLDivElement>(null);
  const triggerButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const t = translations[language];
  const isAdmin = Boolean(user && (user.role === 'admin' || user.role === 'administrator'));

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
        { name: 'MA', href: '/unit/ma' },
      ],
    },
    { name: t.nav.prestasi, href: '/prestasi' },
    { name: t.nav.pendaftaran, href: '/pendaftaran' },
  ];

  const applyHeaderProgress = () => {
    const scrollTop = getPageScrollTop();
    const progress = Math.min(1, Math.max(0, scrollTop / HEADER_FADE_DISTANCE));
    if (solidBgRef.current) {
      solidBgRef.current.style.opacity = progress.toFixed(3);
    }
    if (scrimBgRef.current) {
      scrimBgRef.current.style.opacity = (1 - progress).toFixed(3);
    }
    const next = progress > 0.45;
    setIsScrolled((prev) => (prev === next ? prev : next));
  };

  useLayoutEffect(() => {
    applyHeaderProgress();
  }, [location.pathname]);

  useEffect(() => {
    let rafId: number | null = null;

    const syncScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        applyHeaderProgress();
      });
    };

    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncScroll);
    };
  }, []);

  useEffect(() => {
    setOpenDesktopDropdown(null);
    setIsSettingsDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!openDesktopDropdown && !isSettingsDropdownOpen) return;

    const closeDropdowns = () => {
      setOpenDesktopDropdown(null);
      setIsSettingsDropdownOpen(false);
    };

    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        if (openDesktopDropdown) {
          triggerButtonRefs.current[openDesktopDropdown]?.focus();
        }
        closeDropdowns();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (openDesktopDropdown) {
          triggerButtonRefs.current[openDesktopDropdown]?.focus();
        }
        closeDropdowns();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', closeDropdowns, { passive: true });
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', closeDropdowns);
    };
  }, [openDesktopDropdown, isSettingsDropdownOpen]);

  const openMenu = () => {
    setIsMobileMenuOpen(true);
  };

  const closeMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleDesktopDropdownToggle = (id: string) => {
    setOpenDesktopDropdown((prev) => (prev === id ? null : id));
    setIsSettingsDropdownOpen(false);
  };

  const handleNavClick = (e: MouseEvent, item: { href?: string }) => {
    e.preventDefault();
    if (item.href) {
      navigate(item.href);
      scrollPageToTop('auto');
    }
    if (isMobileMenuOpen) closeMenu();
  };

  const handleSubItemClick = (e: MouseEvent, href: string) => {
    e.preventDefault();
    navigate(href);
    setOpenDesktopDropdown(null);
    if (isMobileMenuOpen) closeMenu();
  };

  const handleLogoClick = (e: MouseEvent) => {
    e.preventDefault();
    navigate('/');
    scrollPageToTop('auto');
    if (isMobileMenuOpen) closeMenu();
  };

  return (
    <>
      <header
        ref={headerRef}
        className="fixed left-0 right-0 top-0 w-full z-40 transform-gpu border-0 outline-none"
        dir="ltr"
      >
        {/* Top gradient scrim (fades out continuously as user scrolls) */}
        <div
          ref={scrimBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/40 via-slate-950/15 to-transparent"
          style={{ willChange: 'opacity' }}
        />
        {/* Solid white/dark surface (fades in continuously with scroll, zero border line) */}
        <div
          ref={solidBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white dark:bg-slate-950 shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12)] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)]"
          style={{ willChange: 'opacity' }}
        />
        <div className="container mx-auto flex items-center justify-between px-4 sm:px-6 h-16 md:h-20 relative z-10">
          <a href="/" onClick={handleLogoClick} className="flex items-center space-x-1.5 md:space-x-2 rtl:space-x-reverse">
            <img src="/gambar/logo.png" className="h-10 md:h-12" alt="Minnatul Huda Logo" />
            <div className="flex flex-col justify-center leading-[1.1] md:leading-none mt-0.5">
              <span className={`text-[9px] md:text-[11px] font-normal transition-colors duration-300 ${isScrolled ? 'text-slate-500 dark:text-slate-400' : 'text-slate-200'}`}>
                {t.loader.foundation}
              </span>
              <span className={`text-base md:text-[1.1rem] font-bold font-lora transition-colors duration-300 ${isScrolled ? 'text-emerald-800 dark:text-emerald-400' : 'text-white'}`}>
                Minnatul Huda
              </span>
            </div>
          </a>

          <DesktopNavigation
            isAdmin={isAdmin}
            isScrolled={isScrolled}
            navigationItems={navigationItems}
            openDesktopDropdown={openDesktopDropdown}
            handleDesktopDropdownToggle={handleDesktopDropdownToggle}
            triggerButtonRefs={triggerButtonRefs}
            handleSubItemClick={handleSubItemClick}
            handleNavClick={handleNavClick}
            language={language}
            setIsSettingsDropdownOpen={setIsSettingsDropdownOpen}
            isSettingsDropdownOpen={isSettingsDropdownOpen}
            languages={SUPPORTED_LANGUAGES}
            setLanguage={setLanguage}
            theme={theme}
            setTheme={setTheme}
            isInstallable={isInstallable}
            handleInstallClick={promptInstall}
            t={t}
            user={user}
            navigate={navigate}
          />

          <div className="lg:hidden flex items-center space-x-2 rtl:space-x-reverse">
            {isInstallable && (
              <button
                onClick={promptInstall}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  isScrolled ? 'text-emerald-700 bg-emerald-100' : 'text-emerald-900 bg-white/90 shadow'
                }`}
                title={t.common.install_desc}
              >
                <DownloadIcon />
                {t.nav.install}
              </button>
            )}

            <button
              onClick={openMenu}
              aria-label={t.common.menu}
              className={`p-2 transition-colors duration-300 ${isScrolled ? 'text-slate-700 dark:text-slate-200 hover:text-emerald-600' : 'text-white hover:text-emerald-200'}`}
            >
              <HamburgerIcon />
            </button>
          </div>
        </div>
      </header>

      <MobileSidebar
        isMobileMenuOpen={isMobileMenuOpen}
        language={language}
        setLanguage={setLanguage}
        languages={SUPPORTED_LANGUAGES}
        theme={theme}
        setTheme={setTheme}
        closeMenu={closeMenu}
        isAdmin={isAdmin}
        user={user}
        isInstallable={isInstallable}
        handleInstallClick={promptInstall}
        navigate={navigate}
        t={t}
      />
    </>
  );
}
