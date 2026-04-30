
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations, Language } from '../utils/translations';

const HomeIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
);

const UnitIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
);

const RegisterIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
);

const UserIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
);

// ADMIN ICONS
const ChartBarIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
);

const CurrencyDollarIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
);

const ClipboardListIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
);

const DatabaseIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"></path></svg>
);

const LogoutIcon = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
);

interface BottomNavProps {
  isHidden?: boolean;
  language?: Language;
  user?: any;
  adminTab?: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees';
  setAdminTab?: (tab: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees') => void;
  onLogout?: () => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ 
    isHidden = false, 
    language = 'id', 
    user,
    adminTab,
    setAdminTab,
    onLogout
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Idle state for auto-hiding
  const [isIdle, setIsIdle] = useState(false);
  const timerRef = useRef<number | null>(null);
  
  const t = translations[language].bottom_nav;
  const isAdmin = user && (user.role === 'admin' || user.role === 'administrator');


  // Idle detection logic
  useEffect(() => {
    const resetTimer = () => {
      setIsIdle(false);
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsIdle(true);
      }, 2000); // 2 seconds idle time
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => window.addEventListener(event, resetTimer));
    
    // Start timer on mount
    resetTimer();

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      events.forEach(event => window.removeEventListener(event, resetTimer));
    };
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    navigate(href);
    if (!href.includes('ai-santri')) {
       window.scrollTo(0, 0);
    }
  };

  const path = location.pathname;
  
  const isHomePage = path === '/';
  const isUnitPage = path.startsWith('/unit');
  const isDaftarPage = path.startsWith('/pendaftaran');
  const isDashboardPage = path.startsWith('/login');

  const userNavItems = [
    { name: t.beranda, href: '/', icon: HomeIcon, isActive: isHomePage },
    { name: t.unit, href: '/unit', icon: UnitIcon, isActive: isUnitPage },
    { name: t.daftar, href: '/pendaftaran', icon: RegisterIcon, isActive: isDaftarPage },
    { name: t.akun, href: '/login', icon: UserIcon, isActive: isDashboardPage },
  ];

  // Logic for Admin Navigation Items
  const adminNavItems = [
      { name: translations[language].common.summary || 'Ringkasan', id: 'overview', icon: ChartBarIcon },
      { name: translations[language].common.fundraising || 'Pembiayaan', id: 'fees', icon: ClipboardListIcon },
      { name: translations[language].common.finance || 'Keuangan', id: 'finance', icon: CurrencyDollarIcon },
      { name: translations[language].common.database || 'Database', id: 'database', icon: DatabaseIcon },
      { name: translations[language].nav.logout || 'Keluar', id: 'logout', icon: LogoutIcon },
  ];

  const handleAdminNavClick = (e: React.MouseEvent, id: string) => {
      e.preventDefault();
      if (id === 'logout') {
          if (onLogout) onLogout();
      } else {
          if (setAdminTab) {
              setAdminTab(id as any);
              window.scrollTo(0, 0);
          }
      }
  };

  // Combined logic: Hide if prop says so OR if user is idle
  const shouldHide = isHidden || isIdle;

  // Render Admin Nav ONLY if user is Admin AND current page is Account/Login (Dashboard)
  // If Admin is browsing Home/Units (Tampilan Pengguna), show standard User Nav
  if (isAdmin && isDashboardPage) {
      return (
        <nav 
            className={`fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-gray-200 dark:border-slate-800 z-[90] md:hidden pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] h-16 transition-transform duration-500 ease-in-out ${shouldHide ? 'translate-y-full' : 'translate-y-0'}`}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          <div className="grid grid-cols-5 h-full relative">
            {adminNavItems.map((item) => {
                const isActive = adminTab === item.id;
                return (
                    <a
                      key={item.id}
                      href="/"
                      onClick={(e) => handleAdminNavClick(e, item.id)}
                      className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-300 ${
                        isActive 
                          ? 'text-emerald-600 dark:text-emerald-400' 
                          : (item.id === 'logout' ? 'text-red-500' : 'text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-300')
                      }`}
                    >
                      <div className="mb-0.5">
                          <item.icon />
                      </div>
                      <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>
                        {item.name}
                      </span>
                    </a>
                );
            })}
          </div>
        </nav>
      );
  }

  // Standard User Navigation (For regular users OR Admin in 'Tampilan Pengguna' mode)
  return (
    <nav 
        className={`fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-gray-200 dark:border-slate-800 z-[90] md:hidden pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] h-16 transition-transform duration-500 ease-in-out ${shouldHide ? 'translate-y-full' : 'translate-y-0'}`}
        dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="grid grid-cols-4 h-full relative">
        {userNavItems.map((item) => {
          return (
            <a
              key={item.name}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-300 ${
                item.isActive 
                  ? 'text-emerald-600 dark:text-emerald-400' 
                  : 'text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-300'
              }`}
            >
              <div className="mb-0.5">
                  <item.icon />
              </div>
              <span className={`text-[10px] font-medium ${item.isActive ? 'font-bold' : ''}`}>
                {item.name}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
