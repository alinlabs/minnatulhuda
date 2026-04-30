
import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import IslamicBackground from './components/IslamicBackground';

// Language Type
import { translations, Language, fetchTranslations } from './utils/translations';

// Lazy Load Pages (Code Splitting)
const MainBeranda = React.lazy(() => import('./pages/beranda'));
const MainDaftar = React.lazy(() => import('./pages/pendaftaran'));
const MainAkun = React.lazy(() => import('./pages/login'));
const MainUnit = React.lazy(() => import('./pages/unit'));
const MainPrestasi = React.lazy(() => import('./pages/prestasi'));
const DashboardAdmin = React.lazy(() => import('./pages/admin/DashboardAdmin'));

import IntroSplash from './components/IntroSplash';
import WelcomePopup from './components/WelcomePopup';

// Enhanced Aesthetic Loader (For Navigation)
const GlobalLoader = ({ language }: { language: Language }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.3 }}
    className="fixed inset-0 z-[100] bg-slate-50 dark:bg-slate-950 flex flex-col justify-between items-center"
  >
      <div className="flex-grow"></div>
      <div className="flex flex-col items-center">
          <motion.div 
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="relative w-24 h-24 mb-8"
          >
              <img src="/gambar/logo.png" className="w-full h-full object-contain drop-shadow-2xl" alt="Logo" />
          </motion.div>
          <div className="text-center space-y-2">
              <h2 className="text-sm font-bold tracking-[0.3em] text-emerald-600 dark:text-emerald-500 uppercase font-sans">
                  {translations[language].loader.foundation}
              </h2>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora">
                  Minnatul Huda
              </h1>
          </div>
      </div>
      <div className="flex-grow flex flex-col justify-end pb-12 w-full max-w-xs px-8">
          <div className="flex flex-col items-center gap-3">
              <div className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="h-full bg-emerald-500 rounded-full w-1/2"
                  />
              </div>
              <motion.p 
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest"
              >
                  {translations[language].loader.loading}
              </motion.p>
          </div>
      </div>
  </motion.div>
);

const App: React.FC = () => {
  // State for Initial Splash Screen
  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem('hasSeenIntro'));
  
  const location = useLocation();
  const navigate = useNavigate();
  
  // Language State - Default ID
  const [language, setLanguage] = useState<Language>('id');
  const [, setLangUpdate] = useState(0); // force update state

  useEffect(() => {
    if (language !== 'id') {
      fetchTranslations(language, () => {
        setLangUpdate(prev => prev + 1);
      });
    }
  }, [language]);

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Dynamic Manifest, Favicon, and Meta Image setup for PWA/SEO
  useEffect(() => {
    let manifestLink = document.querySelector('link[rel="manifest"]') as HTMLLinkElement;
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    
    let faviconLink = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (!faviconLink) {
      faviconLink = document.createElement('link');
      faviconLink.rel = 'icon';
      document.head.appendChild(faviconLink);
    }

    const getOrCreateMeta = (name: string, isProperty: boolean = false) => {
        let meta = document.querySelector(`meta[${isProperty ? 'property' : 'name'}="${name}"]`) as HTMLMetaElement;
        if (!meta) {
            meta = document.createElement('meta');
            if (isProperty) meta.setAttribute('property', name);
            else meta.setAttribute('name', name);
            document.head.appendChild(meta);
        }
        return meta;
    };

    const ogImage = getOrCreateMeta('og:image', true);
    const twitterImage = getOrCreateMeta('twitter:image');

    if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/login') || location.pathname.startsWith('/daftar')) {
      manifestLink.href = '/admin-manifest.json';
      faviconLink.href = '/gambar/adminpanel.ico';
      ogImage.content = '/gambar/metatag_admin.png';
      twitterImage.content = '/gambar/metatag_admin.png';
    } else if (location.pathname.startsWith('/pendaftaran')) {
      manifestLink.href = './manifest.json';
      faviconLink.href = '/gambar/logo.ico';
      ogImage.content = '/gambar/metatag_pendaftaran.png';
      twitterImage.content = '/gambar/metatag_pendaftaran.png';
    } else {
      manifestLink.href = './manifest.json';
      faviconLink.href = '/gambar/logo.ico';
      ogImage.content = '/gambar/metatag_umum.png';
      twitterImage.content = '/gambar/metatag_umum.png';
    }
  }, [location.pathname]);

  // USER AUTH STATE
  const [user, setUser] = useState<any>(null);
  
  // ADMIN TAB STATE
  const [adminTab, setAdminTab] = useState<'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees'>('overview');

  // GLOBAL NAV VISIBILITY STATE
  const [isNavHidden, setIsNavHidden] = useState(false);

  useEffect(() => {
      // Check localStorage for persisted login
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
          setUser(JSON.parse(savedUser));
      }
  }, []);

  const handleLogout = () => {
      localStorage.removeItem('user');
      setUser(null);
      navigate('/');
  };

  const [showWelcomePopup, setShowWelcomePopup] = useState(() => !sessionStorage.getItem('hasSeenWelcomePopup'));
  const [canShowWelcomePopup, setCanShowWelcomePopup] = useState(false);

  useEffect(() => {
    if (!showIntro && showWelcomePopup && !location.pathname.startsWith('/admin') && !location.pathname.startsWith('/login') && !location.pathname.startsWith('/daftar')) {
       setCanShowWelcomePopup(true);
    }
  }, [showIntro, showWelcomePopup, location.pathname]);

  const handleCloseWelcomePopup = () => {
      sessionStorage.setItem('hasSeenWelcomePopup', 'true');
      setShowWelcomePopup(false);
      setCanShowWelcomePopup(false);
  };

  const handleIntroFinish = () => {
      sessionStorage.setItem('hasSeenIntro', 'true');
      setShowIntro(false);
  };

  // Listen to path changes and popstate (history navigation)
  useEffect(() => {
      if (!showIntro) {
          window.scrollTo(0, 0);
      }
  }, [location.pathname, showIntro]);

  // --- ROUTER LOGIC ---

  // Determine which page to render
  const renderBackgroundContent = () => {
    const bgPath = location.pathname;
    
    if (bgPath.startsWith('/admin')) {
      if (user && (user.role === 'admin' || user.role === 'administrator')) {
        return <DashboardAdmin user={user} language={language} onLogout={handleLogout} setHideNav={setIsNavHidden} />;
      } else {
        setTimeout(() => navigate('/login', { replace: true }), 0);
        return <div className="h-screen w-full bg-slate-50"></div>;
      }
    } else if (bgPath.startsWith('/unit')) {
      return <MainUnit language={language} />;
    } else if (bgPath.startsWith('/prestasi')) {
      return <MainPrestasi language={language} />;
    } else if (bgPath.startsWith('/pendaftaran')) {
      return <MainDaftar language={language} />;
    } else if (bgPath.startsWith('/login') || bgPath.startsWith('/daftar')) {
      return (
        <MainAkun 
          language={language} 
          user={user} 
          setUser={setUser} 
          onLogout={handleLogout} 
          adminTab={adminTab}
          setAdminTab={setAdminTab} 
          setHideNav={setIsNavHidden}
        />
      );
    } else {
      // Default to Beranda
      return <MainBeranda language={language} />;
    }
  };

  // Conditionally hide Navs if on login or admin pages
  const hidePublicLayout = location.pathname.startsWith('/login') || location.pathname.startsWith('/daftar') || location.pathname.startsWith('/admin');

  return (
    <div className={`bg-transparent text-slate-800 ${hidePublicLayout ? '' : 'pb-20 md:pb-0'} min-h-screen flex flex-col relative w-full`}>
      
      {/* Intro Splash Screen (First Load Only) */}
      <AnimatePresence>
        {showIntro && <IntroSplash onFinish={handleIntroFinish} />}
      </AnimatePresence>
      
      {/* Welcome Popup (Session Once) */}
      <AnimatePresence>
        {canShowWelcomePopup && <WelcomePopup onClose={handleCloseWelcomePopup} />}
      </AnimatePresence>

      {!hidePublicLayout && (
        <>
          {/* Background Animated Particles */}
          <IslamicBackground />
          <Header 
            onOpenFaq={() => {}} 
            language={language}
            setLanguage={setLanguage}
            theme={theme}
            setTheme={setTheme}
            user={user}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onLogout={handleLogout}
          />
        </>
      )}
      
      {/* Background Page Rendering with Suspense */}
      <div className="flex-grow z-10 relative">
         <Suspense fallback={<div className="h-screen w-full bg-transparent"></div>}>
            {renderBackgroundContent()}
         </Suspense>
      </div>

      {!hidePublicLayout && (
        <>
          {/* Footer - Hidden on Mobile (md:block) */}
          <div className="hidden md:block z-10 relative">
            <Footer language={language} />
          </div>
          
          {/* Mobile Bottom Navigation */}
          <BottomNav 
            isHidden={isNavHidden || showIntro} 
            language={language} 
            user={user}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onLogout={handleLogout}
          />
        </>
      )}
    </div>
  );
};

export default App;
