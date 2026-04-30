import React from 'react';
import { Icons, localize } from '../unit/shared';
import { Language } from '../../utils/translations';

interface StoryDetailModalProps {
    article: any;
    onClose: () => void;
    language: Language;
}

export const StoryDetailModal: React.FC<StoryDetailModalProps> = ({ article, onClose, language }) => {
    React.useEffect(() => {
        if (article) document.body.style.overflow = 'hidden';
        else document.body.style.overflow = '';
        return () => { document.body.style.overflow = ''; };
    }, [article]);

    if (!article) return null;

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={onClose} dir={language === 'ar' ? 'rtl' : 'ltr'}>
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
                <div className="relative h-64 md:h-80">
                    <img src={article.image} alt={localize(article.title, language)} className="w-full h-full object-cover" />
                    <button onClick={onClose} className={`absolute top-4 ${language === 'ar' ? 'left-4' : 'right-4'} bg-black/50 p-2 rounded-full text-white hover:bg-black/70`}>
                        <Icons.close />
                    </button>
                </div>
                <div className="p-8 max-h-[50vh] overflow-y-auto">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-4">{localize(article.title, language)}</h2>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">{localize(article.content, language)}</p>
                </div>
            </div>
        </div>
    );
};
