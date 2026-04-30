import React from 'react';

interface UnderConstructionProps {
  pageName: string;
  description?: string;
  icon?: 'repair' | 'code' | 'lock';
}

const ConstructionIcon = () => (
  <svg className="w-24 h-24 text-emerald-200 dark:text-emerald-900 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
  </svg>
);

const CodeIcon = () => (
  <svg className="w-24 h-24 text-blue-200 dark:text-blue-900 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
  </svg>
);

const LockIcon = () => (
  <svg className="w-24 h-24 text-amber-200 dark:text-amber-900 mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
  </svg>
);

const UnderConstruction: React.FC<UnderConstructionProps> = ({ 
  pageName, 
  description = "Kami sedang bekerja keras untuk menyempurnakan halaman ini. Silakan kembali lagi nanti.",
  icon = 'repair'
}) => {
  
  const renderIcon = () => {
    switch(icon) {
      case 'code': return <CodeIcon />;
      case 'lock': return <LockIcon />;
      default: return <ConstructionIcon />;
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center pt-20 pb-24 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 max-w-lg w-full flex flex-col items-center animate-fade-in-up">
        
        <div className="animate-bounce">
            {renderIcon()}
        </div>

        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-3">
          {pageName}
        </h1>
        
        <div className="h-1 w-20 bg-emerald-500 rounded-full mb-6"></div>

        <span className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold px-3 py-1 rounded-full mb-6 uppercase tracking-wider">
            Segera Hadir
        </span>

        <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
          {description}
        </p>

        <a 
          href="/"
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-emerald-200 dark:shadow-emerald-900 transition-transform hover:-translate-y-1 active:scale-95 flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
          Kembali ke Beranda
        </a>
      </div>
      
      <p className="mt-8 text-xs text-slate-400 dark:text-slate-600">
        &copy; {new Date().getFullYear()} Yayasan Pendidikan Minnatul Huda
      </p>
    </div>
  );
};

export default UnderConstruction;