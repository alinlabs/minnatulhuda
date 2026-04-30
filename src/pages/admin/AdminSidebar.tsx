import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Key, 
  Wallet, 
  Settings, 
  LogOut,
  ChevronRight,
  Lock,
  Download,
  X
} from 'lucide-react';

interface AdminSidebarProps {
  user: any;
  currentTab: string;
  isSidebarOpen: boolean;
  setCurrentTab: (tab: string) => void;
  setIsSidebarOpen: (isOpen: boolean) => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ user, currentTab, isSidebarOpen, setCurrentTab, setIsSidebarOpen, onLogout }) => {
  const isSuper = user?.akses?.includes('super');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/admin' },
    { id: 'users', label: 'Peserta Didik', icon: <Users size={20} />, path: '/admin/pesertadidik' },
    ...(isSuper ? [{ id: 'employees', label: 'Akses Admin', icon: <Key size={20} />, path: '/admin/kepegawaian' }] : []),
    { id: 'finance', label: 'Keuangan', icon: <Wallet size={20} />, path: '/admin/keuangan' },
    { id: 'settings', label: 'Pengaturan', icon: <Settings size={20} />, path: '/admin/pengaturan' },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] lg:hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-[100]
        w-[280px] sm:w-72 bg-white dark:bg-slate-950 border-r border-slate-100 dark:border-slate-800
        flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.05)] lg:shadow-none
        transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand */}
        <div className="h-16 lg:h-20 flex items-center justify-between px-4 lg:px-6 border-b border-slate-50 dark:border-slate-800/50 shrink-0">
          <div className="flex items-center">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-xl bg-white dark:bg-slate-900 flex items-center justify-center mr-3 shadow-sm shrink-0 overflow-hidden border border-slate-100 dark:border-slate-800 p-0.5">
              <img src="/gambar/adminpanel.png" alt="Admin Panel Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
               <span className="font-extrabold text-lg lg:text-xl tracking-tight text-slate-800 dark:text-slate-100 leading-none">Minnatul Huda</span>
               <span className="text-[9px] lg:text-[10px] font-medium text-emerald-600 uppercase tracking-widest mt-1">Sistem Admin</span>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-2 -mr-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Badge */}
        <div className="p-4 lg:p-5 border-b border-slate-50 dark:border-slate-800/50 shrink-0">
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 p-2.5 lg:p-3 rounded-2xl border border-slate-100 dark:border-slate-800 transition-all hover:shadow-md hover:bg-white dark:hover:bg-slate-800 cursor-default">
            <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center border border-emerald-200 dark:border-emerald-800 shadow-sm shrink-0">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm lg:text-base">
                {user?.name ? user.name.substring(0, 2).toUpperCase() : 'AD'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-xs font-medium text-slate-500 truncate capitalize mt-0.5">
                {user?.akses && Array.isArray(user.akses) 
                  ? (user.akses.includes('super') ? 'Super Admin' : `Admin ${user.akses.join(', ').toUpperCase()}`)
                  : (user?.role || 'Admin')}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 lg:py-6 px-3 lg:px-4 space-y-1.5 flex flex-col scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2 lg:mb-3">Menu Utama</div>
            {menuItems.map((item) => {
              const isActive = currentTab === item.path || (item.path !== '/admin' && currentTab.startsWith(item.path + '/'));
              return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.path);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 lg:py-3 rounded-xl text-sm font-bold transition-all duration-200 group mb-1
                  ${isActive 
                    ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 shadow-sm' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100 hover:translate-x-1'
                  }
                `}
              >
                <span className={`transition-colors ${isActive ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                  {item.icon}
                </span>
                {item.label}
                {isActive && (
                  <ChevronRight size={16} className="ml-auto opacity-50" />
                )}
              </button>
            )})}
          </div>

          {/* Install PWA Button aligned to bottom of this flexible space if space allows, or at the end */}
          <div className="mt-auto pt-4 lg:pt-6">
            {deferredPrompt && (
              <button
                onClick={handleInstallClick}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 lg:py-3 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all duration-200 shadow-md shadow-emerald-500/20 group"
              >
                <Download size={18} className="lg:w-5 lg:h-5" />
                Install Aplikasi
              </button>
            )}
          </div>
        </nav>

        {/* Logout */}
        <div className="p-4 lg:p-5 border-t border-slate-50 dark:border-slate-800/50 shrink-0">
          <button 
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 lg:py-3 rounded-xl text-sm font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/10 dark:hover:bg-rose-900/20 transition-all hover:shadow-sm"
          >
            <LogOut size={18} />
            Keluar Sistem
          </button>
        </div>
      </aside>
    </>
  );
};

