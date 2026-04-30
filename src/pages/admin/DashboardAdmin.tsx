import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Language } from '../../utils/translations';
import { 
  Menu, 
  Bell, 
  Search, 
  Sun,
  Moon
} from 'lucide-react';

import { AdminSidebar } from './AdminSidebar';
import { AdminDashboard } from './AdminDashboard';
import { AdminPesertaDidik } from './AdminPesertaDidik';
import { AdminKepegawaian } from './AdminKepegawaian';
import { AdminKeuangan } from './AdminKeuangan';
import { AdminPengaturan } from './AdminPengaturan';

interface DashboardAdminProps {
  user: any;
  language: Language;
  onLogout: () => void;
  setHideNav?: (hide: boolean) => void;
}

const DashboardAdmin: React.FC<DashboardAdminProps> = ({ user, language, onLogout, setHideNav }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<'light'|'dark'>('light');
  const navigate = useNavigate();
  const location = useLocation();

  // Mount/Unmount effects
  useEffect(() => {
    setHideNav?.(true);
    return () => setHideNav?.(false);
  }, [setHideNav]);

  // Sync theme
  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setTheme('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'light') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setTheme('dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setTheme('light');
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Dashboard', path: '/admin' },
    { id: 'users', label: 'Peserta Didik', path: '/admin/pesertadidik' },
    { id: 'employees', label: 'Kepegawaian', path: '/admin/kepegawaian' },
    { id: 'finance', label: 'Keuangan', path: '/admin/keuangan' },
    { id: 'settings', label: 'Pengaturan', path: '/admin/pengaturan' },
  ];

  const currentMenu = menuItems.find(m => location.pathname === m.path || location.pathname.startsWith(m.path + '/'))?.label || 'Dashboard';

  return (
    <div className="h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 flex font-sans transition-colors duration-300">
      
      <AdminSidebar 
        user={user}
        currentTab={location.pathname}
        setCurrentTab={(path: string) => navigate(path)}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative">
        
        {/* Header - Mobile Only & some global elements if needed */}
        <header className="lg:hidden h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100 block">
              {currentMenu}
            </h1>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className={`flex-1 overflow-auto p-4 sm:p-6 lg:p-8 relative ${location.pathname.includes('/admin/pengaturan') ? 'lg:px-8' : ''}`}>
          <div className={`mx-auto h-full flex flex-col ${location.pathname.includes('/admin/pengaturan') ? 'w-full max-w-full' : 'w-full max-w-7xl'}`}>
            <Routes>
               <Route path="/admin" element={<AdminDashboard user={user} />} />
               <Route path="/admin/pesertadidik/*" element={<AdminPesertaDidik user={user} />} />
               <Route path="/admin/kepegawaian/*" element={<AdminKepegawaian user={user} />} />
               <Route path="/admin/keuangan/*" element={<AdminKeuangan user={user} />} />
               <Route path="/admin/pengaturan/*" element={<AdminPengaturan user={user} />} />
            </Routes>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardAdmin;
