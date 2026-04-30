import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download } from 'lucide-react';

interface WelcomePopupProps {
  onClose: () => void;
}

const WelcomePopup: React.FC<WelcomePopupProps> = ({ onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault();
      // Stash the event so it can be triggered later.
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If app is already installed, this event might not fire, or we might want to check
    window.addEventListener('appinstalled', () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
      console.log('PWA was installed');
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the install prompt
    deferredPrompt.prompt();
    
    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice;
    
    // We've used the prompt, and can't use it again, throw it away
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Overlay Background */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 z-10 flex flex-col max-h-[90vh]"
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-8 h-8 flex items-center justify-center bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md"
        >
          <X size={18} />
        </button>

        {/* Hero Image */}
        <div className="relative h-48 sm:h-56 bg-slate-200 dark:bg-slate-800 shrink-0">
          <img 
            src="/gambar/banner_desktop1.webp" 
            alt="Penerimaan Peserta Didik Baru" 
            className="w-full h-full object-cover"
            onError={(e) => {
               // Fallback if image not found
               const target = e.target as HTMLImageElement;
               target.src = 'https://images.unsplash.com/photo-1542810634-71277d95dc8c?q=80&w=1000&auto=format&fit=crop';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 overflow-y-auto">
          <div className="flex justify-start mb-4">
             <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 text-xs font-black rounded-full uppercase tracking-wider">
               PPDB 2024/2025
             </span>
          </div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-3 tracking-tight">
            Ahlan Wa Sahlan
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6 font-medium">
            Selamat Datang di Pondok Pesantren Minnatul Huda. Penerimaan Peserta Didik Baru (PPDB) telah dibuka! Mari bergabung bersama kami mencetak generasi Qur'ani yang berprestasi.
          </p>

          <div className="flex justify-end gap-1"></div>

          {/* Action Buttons */}
          {isInstallable && (
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={handleInstallClick}
                className="w-full px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
              >
                <Download size={18} />
                Instal Aplikasi (PWA)
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default WelcomePopup;
