import React from 'react';
import { Language } from '../utils/translations';
import { CloseIcon, EyeIcon, QuestionIcon, DownloadIcon } from './Icons';

interface MobileSidebarProps {
    isMobileMenuOpen: boolean;
    isClosing: boolean;
    language: Language;
    closeMenu: () => void;
    isAdmin: boolean;
    isDashboard: boolean;
    setAdminTab?: (tab: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees') => void;
    handleUserViewClick: (e: React.MouseEvent) => void;
    handleMobileFaqClick: () => void;
    deferredPrompt: any;
    handleInstallClick: () => void;
    onLogout?: () => void;
    navigate: any;
    t: any;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
    isMobileMenuOpen, isClosing, language, closeMenu, isAdmin,
    isDashboard, setAdminTab, handleUserViewClick, handleMobileFaqClick,
    deferredPrompt, handleInstallClick, onLogout, navigate, t
}) => {
    if (!isMobileMenuOpen) return null;

    return (
        <>
            <div onClick={closeMenu} className="fixed inset-0 bg-black/60 z-40 animate-fade-in-fast" aria-hidden="true"></div>
            <div
                className={`fixed top-0 right-0 h-full w-4/5 max-w-sm bg-slate-50 z-50 shadow-2xl flex flex-col ${
                    isClosing ? 'animate-slide-out-right' : 'animate-slide-in-right'
                }`}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-200">
                    <span className="font-bold text-lg text-emerald-800 font-lora">{t.common.menu}</span>
                    <button onClick={closeMenu} aria-label="Tutup menu" className="text-slate-600 hover:text-emerald-600 p-2">
                        <CloseIcon />
                    </button>
                </div>

                <nav className="flex-grow p-4 space-y-2 overflow-y-auto">
                    <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
                        <p className="text-sm text-slate-500 mb-0 text-center">
                            {isAdmin && isDashboard ? 'Menu Administrator tersedia di layar desktop.' : 'Menu utama lainnya dapat diakses melalui tombol navigasi di bagian bawah layar.'}
                        </p>
                    </div>
                    
                    {isAdmin && isDashboard && setAdminTab && (
                        <div className="space-y-2">
                            <button onClick={() => {setAdminTab('overview'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.summary}</button>
                            <button onClick={() => {setAdminTab('finance'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.finance}</button>
                            <button onClick={() => {setAdminTab('fees'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.fundraising}</button>
                            <button onClick={() => {setAdminTab('content'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.home_management}</button>
                            <button onClick={() => {setAdminTab('unit'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.unit_management}</button>
                            <button onClick={() => {setAdminTab('database'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white border border-slate-100 rounded-xl text-sm font-bold text-slate-700">{t.common.database}</button>
                        </div>
                    )}

                    {/* Standard User Mobile Menu */}
                    {(!isAdmin || !isDashboard) && (
                        <div className="space-y-4 py-2">
                           <div className="px-4">
                              <h3 className="text-sm font-bold text-slate-500 mb-2 uppercase tracking-widest">{t.nav.unit}</h3>
                              <div className="space-y-1">
                                 <a href="/unit/mi" onClick={(e) => { e.preventDefault(); navigate('/unit/mi'); closeMenu(); }} className="block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-sm">MI Al-Hikmah</a>
                                 <a href="/unit/mts" onClick={(e) => { e.preventDefault(); navigate('/unit/mts'); closeMenu(); }} className="block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-sm">MTs Negeri</a>
                                 <a href="/unit/smp" onClick={(e) => { e.preventDefault(); navigate('/unit/smp'); closeMenu(); }} className="block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-sm">SMP-BP</a>
                                 <a href="/unit/smk" onClick={(e) => { e.preventDefault(); navigate('/unit/smk'); closeMenu(); }} className="block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-sm">SMKS-IT</a>
                                 <a href="/unit/ma" onClick={(e) => { e.preventDefault(); navigate('/unit/ma'); closeMenu(); }} className="block px-4 py-2 bg-emerald-50 text-emerald-700 rounded-lg font-bold text-sm">MA</a>
                              </div>
                           </div>
                           <div className="px-4">
                              <a href="/prestasi" onClick={(e) => { e.preventDefault(); navigate('/prestasi'); closeMenu(); }} className="block px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-lg font-bold text-sm shadow-sm">{t.nav.prestasi}</a>
                           </div>
                        </div>
                    )}
                    
                    {/* Admin: View User Mode in Mobile Menu (Only if currently in Dashboard) */}
                    {isAdmin && isDashboard && (
                        <a
                            href="/"
                            onClick={handleUserViewClick}
                            className="w-full flex items-center px-4 py-4 text-slate-800 bg-white border border-slate-100 hover:bg-emerald-50 rounded-xl font-bold text-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                            <EyeIcon />
                            <span className="ml-3 text-sm">{t.common.admin_view}</span>
                        </a>
                    )}
                    
                    {/* Admin: Back to Dashboard (Only if currently in User View) */}
                    {isAdmin && !isDashboard && (
                        <a
                            href="/login"
                            onClick={(e) => { e.preventDefault(); navigate('/login'); closeMenu(); }}
                            className="w-full flex items-center px-4 py-4 text-slate-800 bg-white border border-slate-100 hover:bg-emerald-50 rounded-xl font-bold text-lg shadow-sm transition-all active:scale-95 cursor-pointer"
                        >
                            <span className="ml-3 text-sm">{t.common.back_to_dashboard}</span>
                        </a>
                    )}

                    {(!isAdmin || !isDashboard) && deferredPrompt && (
                        <button
                            onClick={() => { handleInstallClick(); closeMenu(); }}
                            className="w-full flex items-center px-4 py-4 mt-2 text-white bg-emerald-600 hover:bg-emerald-700 border border-emerald-600 rounded-xl font-bold text-lg shadow-lg transition-all active:scale-95"
                        >
                            <DownloadIcon />
                            <span className="ml-3">{t.common.install_app}</span>
                        </button>
                    )}
                    
                    {isAdmin && isDashboard && onLogout && (
                        <button 
                        onClick={() => { onLogout(); closeMenu(); }}
                        className="w-full flex items-center justify-center px-4 py-3 mt-4 text-red-600 bg-red-50 border border-red-100 rounded-xl font-bold text-sm shadow-sm"
                        >
                            Keluar Administrator
                        </button>
                    )}
                </nav>

                <div className="p-4 border-t border-slate-200">
                    <p className="text-xs text-center text-slate-400">{t.footer.short_title}</p>
                </div>
            </div>
        </>
    );
};
