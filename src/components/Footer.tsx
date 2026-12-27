
import React from 'react';
import { translations, Language } from '../utils/translations';

// --- Ikon SVG untuk Footer ---
const FacebookIcon: React.FC = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
  </svg>
);

const InstagramIcon: React.FC = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="2" />
    <circle cx="17.35" cy="6.65" r="1.25" fill="currentColor" />
  </svg>
);

const YouTubeIcon: React.FC = () => (
  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path fillRule="evenodd" d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.78 22 12 22 12s0 3.22-.42 4.814a2.506 2.506 0 0 1-1.768 1.768c-1.594.42-7.812.42-7.812.42s-6.218 0-7.812-.42a2.506 2.506 0 0 1-1.768-1.768C2 15.22 2 12 2 12s0-3.22.42-4.814a2.506 2.506 0 0 1 1.768-1.768C5.782 5 12 5 12 5s6.218 0 7.812.418zM9.75 15.562V8.438L15.25 12 9.75 15.562z" clipRule="evenodd" />
  </svg>
);

const PhoneIcon: React.FC = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
);

const EmailIcon: React.FC = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
);

const LocationIcon: React.FC = () => (
  <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
);

interface FooterProps {
    language?: Language;
}

const Footer: React.FC<FooterProps> = ({ language = 'id' }) => {
  const t = translations[language].footer;

  return (
    <footer 
      id="contact" 
      className="bg-slate-900 dark:bg-slate-950 text-slate-300 border-t-4 border-emerald-500 py-8 transition-colors duration-300"
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      <div className="container mx-auto px-6 text-center">
        
        <div className="flex items-center justify-center space-x-4 md:space-x-6 rtl:space-x-reverse">
          <a href="https://wa.me/6287764777698" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Pendaftaran" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <PhoneIcon />
          </a>
          <a href="mailto:yayasanminnatulhuda@gmail.com" aria-label="Email" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <EmailIcon />
          </a>
          <a href="https://maps.app.goo.gl/imrK2dJLf73ySykS6" target="_blank" rel="noopener noreferrer" aria-label="Lokasi Maps" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <LocationIcon />
          </a>
          <a href="https://www.facebook.com/PPMinnatulHuda" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <FacebookIcon />
          </a>
          <a href="https://www.instagram.com/minnatulhuda/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <InstagramIcon />
          </a>
          <a href="https://www.youtube.com/@minnatulhuda" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="p-3 bg-slate-800/60 dark:bg-slate-800 rounded-full text-slate-300 hover:text-white hover:bg-emerald-600 transition-all duration-300 transform hover:scale-110">
            <YouTubeIcon />
          </a>
        </div>

        <div className="mt-6 border-t border-slate-800/50 dark:border-slate-800 pt-6 max-w-3xl mx-auto">
          <div className="flex items-start justify-center text-slate-400">
            <LocationIcon />
            <div className="ml-4 text-sm text-left rtl:text-right">
              <strong className="text-slate-200 block">{t.address_title}</strong>
              <p>{t.address_detail}</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-8">
          {t.copyright.replace('{year}', new Date().getFullYear().toString())}
        </p>

      </div>
    </footer>
  );
};

export default Footer;
