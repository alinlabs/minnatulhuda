import type { ReactNode } from 'react';
import { useApp } from '../context/AppContext';
import Header from './Header';
import { HeroSection } from './HeroSection';
import IslamicBackground from './IslamicBackground';
import Footer from './Footer';
import BottomNav from './BottomNav';

interface PublicLayoutProps {
  children: ReactNode;
  hidePublicLayout: boolean;
  isIntroVisible: boolean;
}

export function PublicLayout({
  children,
  hidePublicLayout,
  isIntroVisible,
}: PublicLayoutProps) {
  const { language } = useApp();

  if (hidePublicLayout) {
    return (
      <div className="bg-transparent text-slate-800 min-h-screen flex flex-col relative w-full">
        <main className="flex-grow z-10 relative">{children}</main>
      </div>
    );
  }

  return (
    <div className="bg-transparent text-slate-800 min-h-screen flex flex-col relative w-full">
      <IslamicBackground />
      <Header />

      <main className="flex-grow relative z-10 pb-24 md:pb-0">
        <HeroSection language={language} />
        {children}
      </main>

      <div className="hidden md:block relative z-10">
        <Footer language={language} />
      </div>

      <BottomNav isHidden={isIntroVisible} />
    </div>
  );
}
