import type { MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations } from '../utils/translations';
import { useApp } from '../context/AppContext';
import { scrollPageToTop } from '../utils/scroll';

const HomeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const UnitIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const PeopleIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

export default function BottomNav({ isHidden = false }: { isHidden?: boolean }) {
  const { language } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const t = translations[language].bottom_nav;

  const handleNavClick = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigate(href);
    scrollPageToTop('auto');
  };

  const path = location.pathname;
  const isHomeActive = path === '/';
  const isDaftarActive = path.startsWith('/pendaftaran');
  const isUnitActive = path.startsWith('/unit');

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 md:hidden z-[90] w-full bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_12px_-2px_rgba(0,0,0,0.06)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        isHidden ? 'translate-y-[calc(100%+2rem)] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      dir="ltr"
    >
      <div className="grid grid-cols-3 h-16 relative items-end">
        {/* Left: Beranda */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className={`flex flex-col items-center justify-end w-full h-full pb-2.5 transition-colors ${
            isHomeActive
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-300'
          }`}
        >
          <div className="mb-1 flex items-center justify-center h-6">
            <HomeIcon />
          </div>
          <span className={`text-[10px] leading-none ${isHomeActive ? 'font-bold' : 'font-medium'}`}>
            {t.beranda}
          </span>
        </a>

        {/* Center: Daftar (half-outside, half-inside floating circle with label aligned to siblings) */}
        <a
          href="/pendaftaran"
          onClick={(e) => handleNavClick(e, '/pendaftaran')}
          className="relative flex flex-col items-center justify-end w-full h-full pb-2.5 group"
        >
          <div
            className={`absolute left-1/2 -translate-x-1/2 -top-7 w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg ring-4 ring-white dark:ring-slate-950 transition-transform duration-200 active:scale-95 ${
              isDaftarActive
                ? 'bg-emerald-700 shadow-emerald-700/35 scale-105'
                : 'bg-emerald-600 shadow-emerald-600/30 group-hover:bg-emerald-700'
            }`}
          >
            <PeopleIcon />
          </div>
          <span
            className={`text-[10px] leading-none whitespace-nowrap transition-colors ${
              isDaftarActive
                ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                : 'text-slate-500 dark:text-slate-400 font-medium group-hover:text-emerald-600'
            }`}
          >
            {t.daftar}
          </span>
        </a>

        {/* Right: Unit */}
        <a
          href="/unit"
          onClick={(e) => handleNavClick(e, '/unit')}
          className={`flex flex-col items-center justify-end w-full h-full pb-2.5 transition-colors ${
            isUnitActive
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-300'
          }`}
        >
          <div className="mb-1 flex items-center justify-center h-6">
            <UnitIcon />
          </div>
          <span className={`text-[10px] leading-none ${isUnitActive ? 'font-bold' : 'font-medium'}`}>
            {t.unit}
          </span>
        </a>
      </div>
    </nav>
  );
}
