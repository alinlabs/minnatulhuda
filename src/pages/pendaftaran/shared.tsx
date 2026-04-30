import React from 'react';

export const FormIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
);
export const RuleIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg>
);
export const MoneyIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
);
export const CheckIcon = () => (
  <svg className="w-5 h-5 text-emerald-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
);
export const WhatsappIcon = () => (
  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.601 2.231.323 3.71.324 3.71l-1.111 4.06 4.177-1.106zm8.177-4.22c-.417-.208-2.469-1.216-2.852-1.354-.383-.138-.663-.208-.942.208-.279.417-1.077 1.354-1.32 1.632-.242.279-.485.312-.902.104-.417-.208-1.76-1.649-3.354-3.071-1.238-1.105-2.074-2.47-2.317-2.887-.242-.417-.026-.642.182-.85.187-.187.417-.486.625-.729.208-.242.277-.416.417-.694.138-.278.07-.521-.035-.729-.104-.208-.942-2.271-1.291-3.111-.337-.813-.677-.702-.931-.715-.236-.011-.506-.014-.777-.014-.271 0-.71.102-1.082.507-.372.405-1.42 1.389-1.42 3.39 0 2.001 1.457 3.935 1.66 4.212.203.277 2.871 4.384 6.958 6.148 2.706 1.168 3.754 1.258 5.113 1.055 1.503-.223 3.097-1.266 3.535-2.489.438-1.223.438-2.271.307-2.49-.131-.218-.471-.347-.888-.555z"/></svg>
);
export const LockIcon = () => (
  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
);
export const SendIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
);

export const Icons = { FormIcon, RuleIcon, MoneyIcon, CheckIcon, WhatsappIcon, LockIcon, SendIcon };

export interface FloatingInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  type?: string;
  className?: string;
}

export const FloatingInput: React.FC<FloatingInputProps> = ({ label, name, type = 'text', className = '', ...props }) => (
  <div className={`relative w-full ${className}`}>
    <input
      type={type}
      id={name}
      name={name}
      placeholder=" "
      className="
        peer w-full px-4 pt-6 pb-2
        rounded-xl border border-slate-300 dark:border-slate-700
        bg-slate-50 dark:bg-slate-800
        text-slate-900 dark:text-slate-100
        focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40
        outline-none transition-all
        disabled:opacity-50 disabled:cursor-not-allowed
      "
      {...props}
    />
    <label
      htmlFor={name}
      className="
        absolute left-4 top-2
        text-slate-500 dark:text-slate-400
        text-xs font-bold
        pointer-events-none
        transition-all duration-200
        peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal
        peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold
      "
    >
      {label}
    </label>
  </div>
);

export interface FloatingSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: { value: string; label: string }[];
}

export const FloatingSelect: React.FC<FloatingSelectProps> = ({ label, name, options, ...props }) => (
  <div className="relative w-full">
    <div className="relative">
      <select
        id={name}
        name={name}
        className="
          peer w-full px-4 pt-6 pb-2
          rounded-xl border border-slate-300 dark:border-slate-700
          bg-slate-50 dark:bg-slate-800
          text-slate-900 dark:text-slate-100
          focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40
          outline-none transition-all appearance-none
        "
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <label
        htmlFor={name}
        className="
          absolute left-4 top-2
          text-xs font-bold text-emerald-600 dark:text-emerald-400
          pointer-events-none
        "
      >
        {label}
      </label>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </div>
    </div>
  </div>
);

export type TabType = 'formulir' | 'ketentuan' | 'biaya';
export type LevelType = 'mi' | 'mts' | 'smp' | 'smk' | 'ma';

export const loc = (language: string, id: string, en: string, ar: string) => {
  if (language === 'en') return en;
  if (language === 'ar') return ar;
  return id;
};

export const getDaftarData = (language: string) => ({
  contactLink: "https://wa.me/6287764777698?text=Assalamualaikum,%20saya%20ingin%20bertanya%20mengenai%20pendaftaran%20siswa%20baru.",
  form: {
    levels: [
      { value: 'mi', label: 'MI Al-Hikmah' },
      { value: 'mts', label: 'MTsN 2 Purwakarta' },
      { value: 'smp', label: 'SMPBP Minnatul Huda' },
      { value: 'smk', label: 'SMKS IT Minnatul Huda' },
      { value: 'ma', label: 'MA Minnatul Huda' }
    ],
    majors: [
      { value: 'TKJ', label: loc(language, 'Teknik Komputer & Jaringan (TKJ)', 'Network Engineering (TKJ)', 'هندسة الشبكات') },
      { value: 'Agribisnis', label: loc(language, 'Agribisnis', 'Agribusiness', 'الأعمال الزراعية') },
      { value: 'Akuntansi', label: loc(language, 'Akuntansi', 'Accounting', 'المحاسبة') }
    ],
    majors_ma: [
      { value: 'IPA', label: loc(language, 'Ilmu Pengetahuan Alam (IPA)', 'Science (IPA)', 'العلوم') },
      { value: 'IPS', label: loc(language, 'Ilmu Pengetahuan Sosial (IPS)', 'Social Studies (IPS)', 'الدراسات الاجتماعية') }
    ]
  },
  steps: {
    flow: [
      loc(language, "Isi Formulir Pendaftaran (Online/Offline)", "Fill Registration Form (Online/Offline)", "ملء استمارة التسجيل (عبر الإنترنت/حضورياً)"),
      loc(language, "Serahkan Berkas Persyaratan ke Panitia", "Submit Documents to Committee", "تسليم المستندات المطلوبة للجنة"),
      loc(language, "Verifikasi Data oleh Admin", "Data Verification by Admin", "التحقق من البيانات من قبل المسؤول"),
      loc(language, "Tes Seleksi (Wawancara & Baca Al-Quran)", "Selection Test (Interview & Quran Reading)", "اختبار القبول (مقابلة وقراءة القرآن)"),
      loc(language, "Pengumuman Hasil Seleksi", "Announcement of Results", "إعلان نتائج القبول"),
      loc(language, "Daftar Ulang & Pengukuran Seragam", "Re-registration & Uniform Measurement", "إعادة التسجيل وقياس الزي الموحد")
    ],
    documents: [
      loc(language, "Fotokopi Kartu Keluarga (KK) - 3 Lembar", "Copy of Family Card (KK) - 3 Sheets", "نسخة من بطاقة العائلة - 3 نسخ"),
      loc(language, "Fotokopi Akta Kelahiran - 3 Lembar", "Copy of Birth Certificate - 3 Sheets", "نسخة من شهادة الميلاد - 3 نسخ"),
      loc(language, "Fotokopi Ijazah / SKHUN Legalisir - 3 Lembar", "Legalized Copy of Diploma/SKHUN - 3 Sheets", "نسخة مصدقة من الشهادة - 3 نسخ"),
      loc(language, "Fotokopi KTP Orang Tua (Ayah & Ibu)", "Copy of Parents' ID (Father & Mother)", "نسخة من هوية الوالدين"),
      loc(language, "Pas Foto 3x4 (Latar Merah/Biru) - 4 Lembar", "3x4 Photo (Red/Blue Background) - 4 Sheets", "صورة شخصية 3×4 (خلفية حمراء/زرقاء) - 4 صور"),
      loc(language, "Surat Keterangan Sehat dari Dokter", "Medical Health Certificate", "شهادة صحية من الطبيب")
    ],
    quotas: [
      { level: "MI", count: 30 },
      { level: "MTsN", count: 160 },
      { level: "SMP", count: 160 },
      { level: "SMK", count: 200 },
      { level: "MA", count: 60 }
    ],
    contact: {
      wa: "+62 877-6477-7698",
      label: "WhatsApp"
    }
  },
  fees: {
    mi: [
      { item: loc(language, 'Uang Pangkal', 'Entry Fee', 'رسوم الدخول'), price: 'Rp 2.500.000' }, 
      { item: loc(language, 'SPP Bulanan', 'Monthly Fee', 'الرسوم الشهرية'), price: 'Rp 150.000' }
    ],
    mts: [
      { item: loc(language, 'Uang Pangkal', 'Entry Fee', 'رسوم الدخول'), price: 'Rp 3.500.000' }, 
      { item: loc(language, 'SPP Bulanan', 'Monthly Fee', 'الرسوم الشهرية'), price: 'Rp 250.000' }
    ],
    smp: [
      { item: loc(language, 'Uang Pangkal', 'Entry Fee', 'رسوم الدخول'), price: 'Rp 4.500.000' }, 
      { item: loc(language, 'SPP Bulanan', 'Monthly Fee', 'الرسوم الشهرية'), price: 'Rp 850.000' }
    ],
    smk: [
      { item: loc(language, 'Uang Pangkal', 'Entry Fee', 'رسوم الدخول'), price: 'Rp 4.000.000' }, 
      { item: loc(language, 'SPP Bulanan', 'Monthly Fee', 'الرسوم الشهرية'), price: 'Rp 300.000' }
    ],
    ma: [
      { item: loc(language, 'Uang Pangkal', 'Entry Fee', 'رسوم الدخول'), price: 'Rp 3.000.000' }, 
      { item: loc(language, 'SPP Bulanan', 'Monthly Fee', 'الرسوم الشهرية'), price: 'Rp 200.000' }
    ]
  },
  totalEstimation: "Rp X.XXX.XXX"
});
