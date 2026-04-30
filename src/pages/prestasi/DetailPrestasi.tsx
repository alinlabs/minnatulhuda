import React, { useEffect } from 'react';
import { User, Trophy, X } from 'lucide-react';
import { Language } from '../../utils/translations';

export const DetailPrestasiModal: React.FC<{ language: Language, achievement: any, onClose: () => void }> = ({ achievement, onClose }) => {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  if (!achievement) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in-fast" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl relative animate-scale-up" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/20 hover:bg-black/40 text-white rounded-full flex items-center justify-center transition-colors backdrop-blur-md">
          <X className="w-5 h-5" />
        </button>

        <div className="relative w-full h-40 sm:h-48 md:h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
          <img 
            src={achievement.image} 
            alt={achievement.name} 
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute top-4 left-4 bg-emerald-600 text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-md">
            {achievement.category}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white font-lora mb-2 leading-tight pr-8">
              {achievement.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 md:gap-4 text-emerald-50 text-[10px] sm:text-xs md:text-sm font-medium">
              <span className="flex items-center gap-1.5"><User className="w-3 h-3 sm:w-4 sm:h-4" /> {achievement.name}</span>
              <span className="flex items-center gap-1.5"><Trophy className="w-3 h-3 sm:w-4 sm:h-4" /> {achievement.category}</span>
            </div>
          </div>
        </div>
        
        <div className="p-5 sm:p-6 md:p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none prose-emerald">
            <p className="text-sm sm:text-base md:text-lg leading-relaxed text-slate-800 dark:text-slate-200 mb-6 font-lora border-l-4 border-emerald-500 pl-4 italic bg-emerald-50 dark:bg-slate-800/50 py-2 sm:py-3 rounded-r-xl">
              "{achievement.story}"
            </p>
            
            <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 mt-6 md:mt-8 mb-3">Profil Peraih Prestasi</h3>
            <p className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              {achievement.name} adalah salah satu santri/siswa berprestasi dari Minnatul Huda yang telah berhasil mengharumkan nama pondok pesantren. Dengan dedikasi dan kerja keras yang telah ditunjukkan, pencapaian meraih gelar {achievement.title} dalam kategori {achievement.category} patut diapresiasi dan menjadi motivasi bagi santri lainnya.
            </p>
            
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 mt-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 mb-1">Penghargaan Diraih</h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Prestasi ini adalah bentuk komitmen Yayasan Pendidikan Minnatul Huda dalam mencetak generasi emas yang unggul di bidang akademis dan non-akademis.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
