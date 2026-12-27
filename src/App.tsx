import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'motion/react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useApp } from './context/AppContext';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import { PublicLayout } from './components/PublicLayout';
import IntroSplash from './components/IntroSplash';
import WelcomePopup from './components/WelcomePopup';
import { scrollPageToTop } from './utils/scroll';
import { preloadImage } from './utils/mediaCache';
import { installGlobalMediaProtection } from './utils/mediaProtection';
import { berandaData } from './data/berandaData';
import MainBeranda from './pages/beranda';

const loadUnit = () => import('./pages/unit');
const loadPrestasi = () => import('./pages/prestasi');
const loadDaftar = () => import('./pages/pendaftaran');
const loadAkun = () => import('./pages/login');
const loadAdmin = () => import('./pages/admin/DashboardAdmin');

const MainUnit = lazy(loadUnit);
const MainPrestasi = lazy(loadPrestasi);
const MainDaftar = lazy(loadDaftar);
const MainAkun = lazy(loadAkun);
const DashboardAdmin = lazy(loadAdmin);

const CRITICAL_LOCAL_IMAGES = [
  '/gambar/logo.png',
  '/gambar/thumbnail_videoprofil.webp',
  '/gambar/kurikulum1.webp',
  '/gambar/kurikulum2.webp',
  '/gambar/kurikulum3.webp',
  '/gambar/pendiripondok.png',
  '/gambar/pimpinanpondok.png',
  '/gambar/kepseksmk.png',
  '/gambar/kepsekmts.png',
  '/gambar/kepseksmpbp.png',
];

const SECONDARY_PRELOAD_IMAGES = [
  ...(berandaData.news || []).map((n) => n.image),
  ...(berandaData.testimonials || []).map((t) => t.image),
].filter(Boolean);

export default function App() {
  const { language, user, setUser, logout } = useApp();
  const location = useLocation();

  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem('hasSeenIntro'));
  const [showWelcomePopup, setShowWelcomePopup] = useState(() => !sessionStorage.getItem('hasSeenWelcomePopup'));

  useDocumentMeta(location.pathname);

  useEffect(() => installGlobalMediaProtection(), []);

  useEffect(() => {
    if (!showIntro) {
      scrollPageToTop('auto');
    }
  }, [location.pathname, showIntro]);

  // Preload secondary route chunks and core images once idle so navigation & scrolling stay instant
  useEffect(() => {
    const warmCache = () => {
      [...CRITICAL_LOCAL_IMAGES, ...SECONDARY_PRELOAD_IMAGES].forEach((src) => {
        void preloadImage(src);
      });
      void loadUnit();
      void loadPrestasi();
      void loadDaftar();
      void loadAkun();
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(warmCache, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timer = window.setTimeout(warmCache, 400);
    return () => window.clearTimeout(timer);
  }, []);

  const handleCloseWelcomePopup = useCallback(() => {
    sessionStorage.setItem('hasSeenWelcomePopup', 'true');
    setShowWelcomePopup(false);
  }, []);

  const handleIntroFinish = useCallback(() => {
    sessionStorage.setItem('hasSeenIntro', 'true');
    setShowIntro(false);
  }, []);

  const hidePublicLayout =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/daftar') ||
    location.pathname.startsWith('/admin');

  const shouldShowWelcomePopup = !showIntro && showWelcomePopup && !hidePublicLayout;
  const isAdminUser = Boolean(user && (user.role === 'admin' || user.role === 'administrator'));

  return (
    <>
      <AnimatePresence>
        {showIntro && <IntroSplash onFinish={handleIntroFinish} />}
      </AnimatePresence>

      <AnimatePresence>
        {shouldShowWelcomePopup && <WelcomePopup onClose={handleCloseWelcomePopup} />}
      </AnimatePresence>

      <PublicLayout hidePublicLayout={hidePublicLayout} isIntroVisible={showIntro}>
        <Suspense fallback={<div className="min-h-[60vh] w-full bg-transparent" aria-busy="true" />}>
          <Routes>
            <Route path="/" element={<MainBeranda language={language} />} />
            <Route path="/unit/*" element={<MainUnit language={language} />} />
            <Route path="/prestasi/*" element={<MainPrestasi language={language} />} />
            <Route path="/pendaftaran/*" element={<MainDaftar language={language} />} />
            <Route
              path="/login"
              element={
                <MainAkun
                  language={language}
                  user={user}
                  setUser={setUser}
                  onLogout={logout}
                />
              }
            />
            <Route path="/daftar" element={<Navigate to="/login" replace />} />
            <Route
              path="/admin/*"
              element={
                isAdminUser ? (
                  <DashboardAdmin user={user} language={language} onLogout={logout} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route path="*" element={<MainBeranda language={language} />} />
          </Routes>
        </Suspense>
      </PublicLayout>
    </>
  );
}
