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
            <div onClick={closeMenu} className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true"></div>
            <div
                className={`fixed top-0 right-0 h-full w-[280px] sm:w-[320px] bg-white z-[100] shadow-[xl,0_0_40px_rgba(0,0,0,0.1)] flex flex-col transition-transform duration-300 ease-in-out ${
                    isClosing ? 'translate-x-full' : 'translate-x-0'
                }`}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
            >
                <div className="flex items-center justify-between p-5 border-b border-slate-100/80">
                    <span className="font-extrabold text-lg text-slate-800 tracking-tight">{t.common.menu}</span>
                    <button onClick={closeMenu} aria-label="Tutup menu" className="text-slate-400 hover:text-slate-700 bg-slate-50 hover:bg-slate-100 p-2 rounded-full transition-colors">
                        <CloseIcon />
                    </button>
                </div>

                <nav className="flex-grow py-6 px-5 space-y-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
                    <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-100/50">
                        <p className="text-[13px] leading-relaxed text-emerald-800/80 mb-0 text-center font-medium">
                            {isAdmin && isDashboard ? 'Menu Administrator tersedia di layar desktop.' : 'Menu utama lainnya dapat diakses melalui tombol navigasi di bagian bawah layar.'}
                        </p>
                    </div>
                    
                    {isAdmin && isDashboard && setAdminTab && (
                        <div className="space-y-1.5">
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-2">Administrasi</div>
                            <button onClick={() => {setAdminTab('overview'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.summary}</button>
                            <button onClick={() => {setAdminTab('finance'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.finance}</button>
                            <button onClick={() => {setAdminTab('fees'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.fundraising}</button>
                            <button onClick={() => {setAdminTab('content'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.home_management}</button>
                            <button onClick={() => {setAdminTab('unit'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.unit_management}</button>
                            <button onClick={() => {setAdminTab('database'); closeMenu();}} className="w-full text-left px-4 py-3 bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100 rounded-xl text-sm font-bold text-slate-700 hover:text-slate-900 transition-all">{"\u2022"} {t.common.database}</button>
                        </div>
                    )}

                    {/* Standard User Mobile Menu */}
                    {(!isAdmin || !isDashboard) && (
                        <div className="space-y-6">
                           <div>
                              <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest px-2 mb-3">{t.nav.unit}</h3>
                              <div className="space-y-2">
                                 <a href="/unit/mi" onClick={(e) => { e.preventDefault(); navigate('/unit/mi'); closeMenu(); }} className="block px-4 py-2.5 bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-700 rounded-xl font-bold text-[14px] transition-colors border border-emerald-100/50">MI Al-Hikmah</a>
                                 <a href="/unit/mts" onClick={(e) => { e.preventDefault(); navigate('/unit/mts'); closeMenu(); }} className="block px-4 py-2.5 bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-700 rounded-xl font-bold text-[14px] transition-colors border border-emerald-100/50">MTs Negeri</a>
                                 <a href="/unit/smp" onClick={(e) => { e.preventDefault(); navigate('/unit/smp'); closeMenu(); }} className="block px-4 py-2.5 bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-700 rounded-xl font-bold text-[14px] transition-colors border border-emerald-100/50">SMP-BP</a>
                                 <a href="/unit/smk" onClick={(e) => { e.preventDefault(); navigate('/unit/smk'); closeMenu(); }} className="block px-4 py-2.5 bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-700 rounded-xl font-bold text-[14px] transition-colors border border-emerald-100/50">SMKS-IT</a>
                                 <a href="/unit/ma" onClick={(e) => { e.preventDefault(); navigate('/unit/ma'); closeMenu(); }} className="block px-4 py-2.5 bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-700 rounded-xl font-bold text-[14px] transition-colors border border-emerald-100/50">MA</a>
                              </div>
                           </div>
                           <div className="pt-2 border-t border-slate-100">
                              <a href="/prestasi" onClick={(e) => { e.preventDefault(); navigate('/prestasi'); closeMenu(); }} className="flex items-center justify-between px-4 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl font-bold text-[14px] shadow-[0_2px_8px_-4px_rgba(0,0,0,0.05)] transition-all">
                                <span>{t.nav.prestasi}</span>
                                <span className="text-slate-300">→</span>
                              </a>
                           </div>
                        </div>
                    )}
                    
                    {/* Admin: View User Mode in Mobile Menu (Only if currently in Dashboard) */}
                    {isAdmin && isDashboard && (
                        <div className="pt-4 mt-6 border-t border-slate-100">
                            <a
                                href="/"
                                onClick={handleUserViewClick}
                                className="w-full flex items-center justify-center px-4 py-3.5 text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 cursor-pointer"
                            >
                                <EyeIcon />
                                <span className="ml-2">{t.common.admin_view}</span>
                            </a>
                        </div>
                    )}
                    
                    {/* Admin: Back to Dashboard (Only if currently in User View) */}
                    {isAdmin && !isDashboard && (
                        <div className="pt-4 mt-6 border-t border-slate-100">
                            <a
                                href="/login"
                                onClick={(e) => { e.preventDefault(); navigate('/login'); closeMenu(); }}
                                className="w-full flex items-center justify-center px-4 py-3.5 text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 cursor-pointer"
                            >
                                <span>{t.common.back_to_dashboard}</span>
                            </a>
                        </div>
                    )}

                    {(!isAdmin || !isDashboard) && deferredPrompt && (
                        <button
                            onClick={() => { handleInstallClick(); closeMenu(); }}
                            className="w-full flex items-center justify-center px-4 py-3.5 mt-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold text-sm shadow-[0_4px_12px_rgba(5,150,105,0.2)] transition-all active:scale-95"
                        >
                            <DownloadIcon />
                            <span className="ml-2">{t.common.install_app}</span>
                        </button>
                    )}
                    
                    {isAdmin && isDashboard && onLogout && (
                        <button 
                        onClick={() => { onLogout(); closeMenu(); }}
                        className="w-full flex items-center justify-center px-4 py-3.5 mt-2 text-rose-600 bg-rose-50 hover:bg-rose-100 border border-transparent rounded-xl font-bold text-sm transition-colors"
                        >
                            Keluar Administrator
                        </button>
                    )}
                </nav>

                <div className="p-5 border-t border-slate-100 bg-slate-50/50 mt-auto">
                    <p className="text-[11px] font-medium text-center text-slate-400 tracking-wide uppercase">{t.footer.short_title}</p>
                </div>
            </div>
        </>
    );
};
