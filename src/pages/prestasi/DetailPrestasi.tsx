import { User, Trophy, X } from 'lucide-react';
import { Modal } from '../../components/Modal';
import { LazyImage } from '../../components/LazyLoad';
import { translations, type Language } from '../../utils/translations';

export function DetailPrestasiModal({
  language = 'id',
  achievement,
  onClose,
}: {
  language?: Language;
  achievement: any;
  onClose: () => void;
}) {
  const t = translations[language];

  const bioText = achievement
    ? t.unit.achievement_bio
        .replace('{name}', achievement.name || '')
        .replace('{title}', achievement.title || '')
        .replace('{category}', achievement.category || '')
    : '';

  return (
    <Modal isOpen={Boolean(achievement)} onClose={onClose} maxWidthClass="max-w-2xl">
      {achievement && (
        <div
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="bg-white dark:bg-slate-900 w-full max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-[1.75rem] rounded-b-none sm:rounded-3xl shadow-2xl relative"
        >
          <button
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-3 right-3 z-20 p-2 flex items-center justify-center text-white/95 hover:text-white hover:scale-110 active:scale-90 transition-all duration-200 ease-out drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] cursor-pointer focus:outline-none"
          >
            <X className="w-[22px] h-[22px]" strokeWidth={1.75} />
          </button>

          <div className="relative w-full h-40 sm:h-48 md:h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
            <LazyImage
              src={achievement.image}
              alt={achievement.name}
              eager
              wrapperClassName="relative w-full h-full overflow-hidden"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-md z-20">
              {achievement.category}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent z-10 pointer-events-none"></div>
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-20 text-left rtl:text-right">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white font-lora mb-2 leading-tight pr-8">
                {achievement.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 md:gap-4 text-emerald-50 text-[10px] sm:text-xs md:text-sm font-medium">
                <span className="flex items-center gap-1.5">
                  <User className="w-3 h-3 sm:w-4 sm:h-4" /> {achievement.name}
                </span>
                <span className="flex items-center gap-1.5">
                  <Trophy className="w-3 h-3 sm:w-4 sm:h-4" /> {achievement.category}
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 md:p-8 text-left rtl:text-right">
            <div className="prose prose-slate dark:prose-invert max-w-none prose-emerald">
              <p className="text-sm sm:text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-200 mb-6 font-lora border-l-4 rtl:border-l-0 rtl:border-r-4 border-emerald-500 pl-4 rtl:pl-0 rtl:pr-4 italic bg-emerald-50 dark:bg-slate-800/50 py-2 sm:py-3 rounded-r-xl rtl:rounded-r-none rtl:rounded-l-xl">
                "{achievement.story}"
              </p>

              <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 mt-6 md:mt-8 mb-3">
                {t.unit.achievement_profile}
              </h3>
              <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                {bioText}
              </p>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 mt-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {t.unit.award_title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.unit.award_desc}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
