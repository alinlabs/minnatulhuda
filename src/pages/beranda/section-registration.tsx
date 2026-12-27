import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon } from './shared';
import { Language, translations } from '../../utils/translations';
import { LazyImage } from '../../components/LazyLoad';

export function RegistrationSection({ language = 'id' }: { language?: Language }) {
  const navigate = useNavigate();
  const home = translations[language].home;

  const handleGoToRegister = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    navigate('/pendaftaran');
  };

  return (
    <div id="quick-daftar" className="container mx-auto px-4 sm:px-6 mb-24 mt-8" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 rounded-[2.5rem] p-6 md:p-12 shadow-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <span className="inline-block py-1 px-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold tracking-widest uppercase mb-4 w-fit shadow-sm">
            {home.quick_daftar_tag}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-4 leading-tight">
            {home.quick_daftar_title}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-2xl mx-auto">
            {home.quick_daftar_desc}
          </p>

          <div className="flex justify-center items-center gap-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm p-2 rounded-full w-fit mx-auto border border-white/60 dark:border-slate-700 shadow-sm">
            <div className="flex -space-x-3 rtl:space-x-reverse pl-2 rtl:pl-0 rtl:pr-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 overflow-hidden"
                >
                  <LazyImage
                    src={`https://ui-avatars.com/api/?name=Siswa+${i}&background=random`}
                    alt={`Siswa ${i}`}
                    logoSizeClass="w-4 h-4"
                    wrapperClassName="relative w-full h-full overflow-hidden"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
            <div className="text-xs flex flex-col text-slate-500 text-left rtl:text-right pr-3 rtl:pr-0 rtl:pl-3">
              <span className="font-bold text-slate-800 dark:text-slate-200">{home.applicants_count}</span>
              <span className="text-[10px]">{home.current_academic_year}</span>
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <a
              href="/pendaftaran"
              onClick={handleGoToRegister}
              className="group/btn inline-flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[260px] px-8 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-base md:text-lg shadow-lg shadow-emerald-600/25 border border-emerald-500/40 transition-colors duration-200"
            >
              <span>{home.hero_btn_register}</span>
              <ArrowRightIcon />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
