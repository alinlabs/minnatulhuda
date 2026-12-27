import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES = [
  { id: 1, name: { id: 'Pendaftaran PPDB', en: 'Admissions', ar: 'تسجيل الدخول' }, mobileName: { id: 'Pendaftaran', en: 'Admissions', ar: 'التسجيل' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>, path: '/pendaftaran' },
  { id: 2, name: { id: 'Unit Pendidikan', en: 'Education Units', ar: 'وحدات التعليم' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 14l9-5-9-5-9 5 9 5z"></path><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"></path></svg>, path: '/unit' },
  { id: 3, name: { id: 'Prestasi & Berita', en: 'News & Achievements', ar: 'الأخبار والإنجازات' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>, path: '/prestasi' },
  { id: 4, name: { id: 'Kurikulum Terpadu', en: 'Integrated Curriculum', ar: 'المنهج المتكامل' }, mobileName: { id: 'Kurikulum', en: 'Curriculum', ar: 'المنهج' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>, hash: 'kurikulum-terpadu' },
  { id: 5, name: { id: 'Tenaga Pendidik', en: 'Teaching Staff', ar: 'هيئة التدريس' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>, hash: 'pimpinan' },
  { id: 6, name: { id: 'Portal Akun', en: 'Account Portal', ar: 'بوابة الحساب' }, icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>, path: '/login' },
];

export const SearchCategorySection: React.FC<{ language: string }> = ({ language }) => {
  const navigate = useNavigate();

  const handleCategoryClick = (category: typeof CATEGORIES[0]) => {
    if (category.path) {
      navigate(category.path);
    } else if (category.hash) {
      const element = document.getElementById(category.hash);
      if (element) {
         element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 relative z-30 -mt-9 md:-mt-10 mb-8 md:mb-12" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="flex flex-col items-center">
        {/* Floating Search Bar */}
        <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-full shadow-2xl p-2 flex items-center border border-slate-200 dark:border-slate-800">
          <div className="flex-1 flex items-center pl-2 md:pl-4 pr-2">
            <svg className="hidden md:block w-6 h-6 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <input 
              type="text" 
              placeholder={language === 'id' ? "Cari informasi jurusan, pendaftaran, atau kegiatan..." : language === 'en' ? "Search for majors, admissions, or activities..." : "ابحث عن التخصصات، القبول، أو الأنشطة..."} 
              className="w-full bg-transparent border-none outline-none focus:ring-0 px-2 md:px-4 text-sm md:text-base text-slate-700 dark:text-slate-200 placeholder-slate-400"
            />
          </div>
          <button className="bg-emerald-600 hover:bg-emerald-700 w-10 h-10 md:w-auto md:h-auto md:px-8 md:py-3 rounded-full text-white font-bold transition-colors flex items-center justify-center shrink-0">
            <span className="hidden md:block">{language === 'id' ? 'Cari' : language === 'en' ? 'Search' : 'بحث'}</span>
            <svg className="w-5 h-5 md:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </button>
        </div>

        {/* 6 Category Cards in a Horizontal Row */}
        <div className="w-full max-w-6xl mt-8">
            <h3 className="text-center text-slate-600 dark:text-slate-400 font-medium mb-6 text-sm uppercase tracking-widest">
                {language === 'id' ? 'Akses Cepat' : language === 'en' ? 'Quick Access' : 'وصول سريع'}
            </h3>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-6 items-start">
                {CATEGORIES.map((category) => (
                    <button 
                        key={category.id} 
                        onClick={() => handleCategoryClick(category)}
                        className="flex flex-col items-center justify-start group outline-none gap-3"
                    >
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-white dark:bg-slate-900 rounded-2xl shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-800 transition-all hover:-translate-y-1 group-hover:border-emerald-500 flex items-center justify-center">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/50 transition-colors">
                                {category.icon}
                            </div>
                        </div>
                        <span className="text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 transition-colors text-center w-full">
                            {category.mobileName ? (
                              <>
                                <span className="md:hidden">
                                  {category.mobileName[language as keyof typeof category.mobileName] || category.mobileName.id}
                                </span>
                                <span className="hidden md:inline">
                                  {category.name[language as keyof typeof category.name] || category.name.id}
                                </span>
                              </>
                            ) : (
                              category.name[language as keyof typeof category.name] || category.name.id
                            )}
                        </span>
                    </button>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
