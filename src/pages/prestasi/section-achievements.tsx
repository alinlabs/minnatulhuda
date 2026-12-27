import React from 'react';
import { Icons } from '../unit/shared';
import { LazyImage } from '../../components/LazyLoad';

interface AchievementsSectionProps {
  t: any;
  localizedCategories: string[];
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  viewMode: 'grid' | 'scroll' | 'gallery';
  setViewMode: (mode: 'grid' | 'scroll' | 'gallery') => void;
  filteredAchievements: any[];
  setSelectedImage: (img: string | null) => void;
  onItemClick: (item: any, id: string | number) => void;
}

export const AchievementsSection: React.FC<AchievementsSectionProps> = ({
  t, localizedCategories, activeCategory, setActiveCategory,
  viewMode, setViewMode, filteredAchievements, setSelectedImage, onItemClick
}) => {

  return (
    <div className="relative bg-slate-50 dark:bg-slate-950 py-10 lg:py-16">
       <div className="container mx-auto px-4 pb-12">
           {/* Header Section */}
           <div className="text-center mb-10">
               <span className="text-emerald-600 dark:text-emerald-400 font-bold tracking-[0.2em] uppercase text-[10px] sm:text-xs bg-emerald-50 dark:bg-emerald-900/30 px-5 py-2 rounded-full shadow-sm border border-emerald-100 dark:border-emerald-800/50 mb-6 inline-block">
                  {t.unit.hall_of_fame}
               </span>
               <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-6 tracking-tight">
                 {t.unit.achievements_title}
               </h2>
               <p className="text-slate-500 dark:text-slate-400 max-w-3xl mx-auto text-base md:text-lg leading-relaxed">
                  {t.unit.achievements_desc}
               </p>
           </div>

           {/* Category & View Filters */}
           <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
               <div className="flex flex-wrap justify-center gap-2 p-1.5 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                  {localizedCategories.map((cat: string, catIndex: number) => (
                    <button
                      key={`${cat}-${catIndex}`}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 ${
                        activeCategory === cat 
                        ? 'bg-emerald-600 text-white shadow-md' 
                        : 'text-slate-500 hover:text-emerald-600'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
               </div>
               
               <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                  <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600' : 'text-slate-400'}`}>
                      <Icons.grid />
                  </button>
                  <button onClick={() => setViewMode('scroll')} className={`p-2 rounded-lg ${viewMode === 'scroll' ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600' : 'text-slate-400'}`}>
                      <Icons.scroll />
                  </button>
                  <button onClick={() => setViewMode('gallery')} className={`p-2 rounded-lg ${viewMode === 'gallery' ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600' : 'text-slate-400'}`}>
                      <Icons.photo />
                  </button>
               </div>
           </div>

           {/* Achievements Grid/Scroll/Gallery */}
           <div className={`
               ${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8' : ''}
               ${viewMode === 'scroll' ? 'flex overflow-x-auto space-x-4 md:space-x-6 pb-8 snap-x scrollbar-hide' : ''}
               ${viewMode === 'gallery' ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4 mb-8' : ''}
           `}>
              {filteredAchievements.map((item: any, index: number) => {
                  // MODE GALERI (Gambar 16:9 Only)
                  if (viewMode === 'gallery') {
                      return (
                          <div key={item.id || index} className="group relative aspect-video rounded-2xl overflow-hidden cursor-pointer shadow-md hover:shadow-xl transition-all" onClick={() => setSelectedImage(item.image)}>
                              <LazyImage
                                  src={item.image}
                                  alt={item.name}
                                  wrapperClassName="relative w-full h-full overflow-hidden"
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                  <div className="bg-white/20 p-3 rounded-full backdrop-blur-md">
                                      <Icons.eye />
                                  </div>
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-left rtl:text-right z-20">
                                  <p className="text-white text-xs font-bold truncate">{item.name}</p>
                                  <p className="text-white/80 text-[10px] truncate">{item.title}</p>
                              </div>
                          </div>
                      );
                  }

                  // MODE GRID & SCROLL (Card Standard) - Full Image with Overlay Text
                  return (
                      <div
                        key={item.id || item.image || index}
                        onClick={() => onItemClick(item, item.id || index)}
                        className={`group cursor-pointer relative rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-200 border border-slate-100 dark:border-slate-800 bg-slate-200 dark:bg-slate-800 ${viewMode === 'scroll' ? 'min-w-[300px] h-[400px] snap-center' : 'h-[400px] w-full'}`}
                      >
                          <LazyImage 
                              src={item.image} 
                              alt={item.name}
                              wrapperClassName="absolute inset-0 w-full h-full overflow-hidden"
                              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent z-10 pointer-events-none"></div>
                          
                          <div className="absolute top-4 left-4 bg-white/95 dark:bg-slate-900/95 text-emerald-700 dark:text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm uppercase tracking-wider z-20">
                              {item.category}
                          </div>

                          <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end text-left rtl:text-right z-20 h-1/2">
                              <h3 className="text-xl md:text-2xl font-bold text-white font-lora mb-1 line-clamp-2 transition-colors">{item.name}</h3>
                              <p className="text-emerald-300 font-bold text-xs uppercase tracking-wide line-clamp-2">{item.title}</p>
                          </div>
                      </div>
                  );
              })}
           </div>
       </div>
    </div>
  );
};
