import React from 'react';
import { Language } from '../../utils/translations';

export const DEFAULT_UNIT_DATA = {
  hero: {
    videoUrl: "https://videos.pexels.com/video-files/5788681/5788681-hd_1920_1080_25fps.mp4"
  },
  logo: "/gambar/logo.png",
  units: {
    "mi_alhikmah_mustofa": {
      name: { id: "MI Al-Hikmah Mustofa", en: "MI Al-Hikmah Mustofa", ar: "المدرسة الابتدائية الحكمة مصطفى" },
      short: { id: "MI Al-Hikmah", en: "MI Al-Hikmah", ar: "الابتدائية الحكمة" },
      desc: {
        id: "Cabang madrasah ibtidaiyah berfokus pada adab dan kemandirian di lingkungan pedesaan yang asri.",
        en: "Elementary branch focusing on etiquette and independence in a serene rural environment.",
        ar: "فرع ابتدائي يركز على الأدب والاستقلالية في بيئة ريفية هادئة."
      },
      headmasterName: "Ust. Mahfudin",
      headmasterImg: "https://ui-avatars.com/api/?name=Mahfudin&background=0ea5e9&color=fff",
      logoImg: "/gambar/logo.png",
      profileMedia: {
        type: "image",
        url: "https://images.pexels.com/photos/8422207/pexels-photo-8422207.jpeg",
        thumbnail: "https://images.pexels.com/photos/8422207/pexels-photo-8422207.jpeg",
        link: ""
      },
      vision: { id: "Unggul dalam iman, ilmu, dan amal shaleh.", en: "Excellent in faith, knowledge, and righteous deeds.", ar: "متميز في الإيمان والعلم والعمل الصالح." },
      mission: [
        { id: "Membiasakan perilaku sopan santun & tata krama.", en: "Habituating polite manners & etiquette.", ar: "تعويد السلوك المهذب والآداب." }
      ],
      programs: [
        { title: { id: "Pramuka", en: "Scouts", ar: "الكشافة" }, desc: { id: "Pembinaan karakter & kedisiplinan.", en: "Character & discipline training.", ar: "تنمية الشخصية والانضباط." }, icon: "leaf" }
      ]
    },
    "mtsn2_purwakarta": {
      name: { id: "MTsN 2 Purwakarta", en: "MTsN 2 Purwakarta", ar: "المدرسة المتوسطة الحكومية 2" },
      short: { id: "MTs Negeri", en: "State MTs", ar: "المتوسطة الحكومية" },
      desc: {
        id: "Madrasah unggulan berbasis riset, sains, dan teknologi berlandaskan nilai Islami.",
        en: "Research, science, and tech-based Islamic junior high school.",
        ar: "مدرسة متوسطة قائمة على البحث والعلوم والتكنولوجيا."
      },
      headmasterName: "Hj. Eni Nurhasanah, S.Pd., M.PKim",
      headmasterImg: "https://imgur.com/j99W3LY.jpeg",
      logoImg: "/gambar/logo.png",
      profileMedia: {
        type: "video",
        url: "https://www.youtube.com/embed/Vmsi4pCDek4",
        thumbnail: "https://img.youtube.com/vi/Vmsi4pCDek4/maxresdefault.jpg",
        link: ""
      },
      vision: { id: "Madrasah Hebat Bermartabat, Mandiri, dan Berprestasi.", en: "Great Dignified, Independent, and Achieving.", ar: "مدرسة عظيمة كريمة، مستقلة، ومتفوقة." },
      mission: [
        { id: "Meningkatkan prestasi akademik dan non-akademik.", en: "Improving academic & non-academic achievements.", ar: "تحسين الإنجازات الأكاديمية وغير الأكاديمية." },
        { id: "Mengembangkan budaya riset & literasi.", en: "Developing research & literacy culture.", ar: "تطوير ثقافة البحث ومحو الأمية." }
      ],
      programs: [
        { title: { id: "Kelas Riset", en: "Research Class", ar: "فصل البحث" }, desc: { id: "Fokus olimpiade sains (KSM).", en: "Science Olympiad program.", ar: "برنامج أولمبياد العلوم." }, icon: "microscope" },
        { title: { id: "Robotik", en: "Robotics", ar: "الروبوتات" }, desc: { id: "Pengembangan teknologi & engineering.", en: "Engineering & technology development.", ar: "تطوير التكنولوجيا والهندسة." }, icon: "computer" }
      ]
    },
    "smpbp_minnatulhuda": {
      name: { id: "SMP BP Minnatul Huda", en: "SMP BP Minnatul Huda", ar: "المدرسة الإعدادية الداخلية منة الهدى" },
      short: { id: "SMP BP", en: "SMP BP", ar: "الإعدادية الداخلية" },
      desc: {
        id: "Sekolah berbasis pesantren (boarding) mewajibkan seluruh siswa mukim di asrama.",
        en: "Full boarding Islamic junior high school.",
        ar: "مدرسة داخلية إسلامية كاملة."
      },
      headmasterName: "Ust. Asep Gopar Ismail, S.Pd.I., Gr",
      headmasterImg: "https://imgur.com/5azdNjf.jpeg",
      logoImg: "/gambar/logo.png",
      profileMedia: {
        type: "video",
        url: "https://www.youtube.com/embed/Vmsi4pCDek4",
        thumbnail: "https://img.youtube.com/vi/Vmsi4pCDek4/maxresdefault.jpg",
        link: ""
      },
      vision: { id: "Mencetak kader pemimpin umat yang mandiri.", en: "Forming independent future leaders.", ar: "إعداد قادة مستقلين للأمة." },
      mission: [
        { id: "Pendidikan 24 jam berbasis asrama.", en: "24-hour dormitory-based education.", ar: "تعليم داخلي على مدار 24 ساعة." },
        { id: "Pelatihan kemandirian terstruktur.", en: "Structured independence training.", ar: "تدريب الاستقلالية بشكل منظم." }
      ],
      programs: [
        { title: { id: "Muhadhoroh", en: "Public Speaking", ar: "الخطابة" }, desc: { id: "Pembiasaan pidato 3 bahasa.", en: "3-language speech training.", ar: "تدريب الخطابة بثلاث لغات." }, icon: "mic" },
        { title: { id: "Kajian Kitab", en: "Book Study", ar: "دراسة الكتب" }, desc: { id: "Pendalaman aqidah & fiqh dasar.", en: "Basic fiqh & aqidah study.", ar: "دراسة العقيدة والفقه الأساسي." }, icon: "book" }
      ]
    },
    "smks_it_minnatulhuda": {
      name: { id: "SMKS IT Minnatul Huda", en: "SMKS IT Minnatul Huda", ar: "المدرسة الثانوية المهنية منة الهدى" },
      short: { id: "SMKS IT", en: "SMK IT", ar: "الثانوية المهنية" },
      desc: {
        id: "Sekolah kejuruan modern dengan jurusan TKJ, Agribisnis, dan Akuntansi.",
        en: "Vocational school focusing on Networking, Agribusiness, and Accounting.",
        ar: "مدرسة مهنية بتخصصات هندسة الشبكات والأعمال الزراعية والمحاسبة."
      },
      headmasterName: "Syifa Malihatul Husna, S.Pd., Gr., M.Pd., Gr.",
      headmasterImg: "https://imgur.com/vc5GIMI.jpeg",
      logoImg: "/gambar/logo.png",
      profileMedia: {
        type: "image",
        url: "https://imgur.com/kxy0Qtt.png",
        thumbnail: "https://imgur.com/kxy0Qtt.png",
        link: ""
      },
      vision: { id: "Mencetak lulusan siap kerja, santun, & mandiri.", en: "Producing work-ready, polite, and independent graduates.", ar: "تخريج طلاب جاهزين للعمل، مهذبين ومستقلين." },
      mission: [
        { id: "Pendidikan vokasi berbasis teknologi.", en: "Tech-based vocational education.", ar: "تعليم مهني قائم على التكنولوجيا." },
        { id: "Pengembangan unit produksi (Agribisnis).", en: "Developing school production units.", ar: "تطوير وحدات الإنتاج المدرسية." }
      ],
      programs: [
        { title: { id: "TKJ", en: "Networking", ar: "هندسة الشبكات" }, desc: { id: "Mikrotik & fiber optic.", en: "Mikrotik & fiber optic.", ar: "ميكروتيك والألياف الضوئية." }, icon: "computer" },
        { title: { id: "Agribisnis", en: "Agribusiness", ar: "الأعمال الزراعية" }, desc: { id: "Hidroponik & peternakan.", en: "Hydroponics & livestock.", ar: "الزراعة المائية وتربية المواشي." }, icon: "leaf" },
        { title: { id: "Akuntansi", en: "Accounting", ar: "المحاسبة" }, desc: { id: "Keuangan digital.", en: "Digital finance.", ar: "التمويل الرقمي." }, icon: "calculator" }
      ]
    },
    "ma_minnatulhuda": {
      name: { id: "MA Minnatul Huda", en: "MA Minnatul Huda", ar: "المدرسة الثانوية الإسلامية منة الهدى" },
      short: { id: "MA", en: "MA", ar: "الثانوية الإسلامية" },
      desc: { id: "Fokus pada pendalaman ilmu agama (Tafaqquh Fiddin) & kitab kuning.", en: "Focus on deep Islamic studies & classical texts mastery.", ar: "تركز على التعمق في العلوم الدينية وإتقان الكتب التراثية." },
      headmasterName: "Ust. H. Abdul Wahid",
      headmasterImg: "https://imgur.com/zMO4GIR.jpeg",
      logoImg: "/gambar/logo.png",
      profileMedia: {
        type: "image",
        url: "https://images.pexels.com/photos/5997230/pexels-photo-5997230.jpeg",
        thumbnail: "https://images.pexels.com/photos/5997230/pexels-photo-5997230.jpeg",
        link: ""
      },
      vision: { id: "Membentuk ulama intelektual berakhlakul karimah.", en: "Forming noble and intellectual scholars.", ar: "تكوين علماء مثقفين ذوي أخلاق كريمة." },
      mission: [
        { id: "Pendalaman kitab turats secara intensif.", en: "Intensive classical text study.", ar: "دراسة مكثفة للكتب التراثية." }
      ],
      programs: [
        { title: { id: "Bahtsul Masail", en: "Bahtsul Masail", ar: "بحث المسائل" }, desc: { id: "Forum kajian hukum Islam.", en: "Islamic law discussion forum.", ar: "منتدى مناقشة الشريعة الإسلامية." }, icon: "book-open" }
      ]
    }
  },
  achievements: [
    {
      name: { id: "Azzam Rifqy", en: "Azzam Rifqy", ar: "عزام رفقي" },
      title: { id: "Juara 1 Tartil Qur’an", en: "1st Place Quran Recitation", ar: "المركز الأول في الترتيل" },
      category: { id: "Seni", en: "Arts", ar: "فنون" },
      story: { id: "Latihan rutin bakda subuh membuahkan hasil...", en: "Routine practice after dawn prayer brought sweet results.", ar: "التدريب الروتيني بعد الفجر أتى بثمار طيبة." },
      image: "https://imgur.com/BqX4UkT.png"
    },
    {
      name: { id: "Nabila Salsabila", en: "Nabila Salsabila", ar: "نبيلة سلسبيلة" },
      title: { id: "Finalis Olimpiade IPA", en: "Science Olympiad Finalist", ar: "نهائيات أولمبياد العلوم" },
      category: { id: "Akademik", en: "Academic", ar: "أكاديمي" },
      story: { id: "Dedikasi tinggi di laboratorium...", en: "High dedication in the lab took her to the district finals.", ar: "التفاني العالي في المختبر أوصلها للنهائيات." },
      image: "https://imgur.com/ewkaN5k.png"
    }
  ],
  articles: [
    {
      title: { id: "Dari Pesantren ke Podium", en: "From Pesantren to Podium", ar: "من المعهد إلى المنصة" },
      teaser: { id: "Kisah Azzam menjuarai lomba Tartil.", en: "Azzam's story of winning Recitation.", ar: "قصة فوز عزام بالترتيل." },
      content: { id: "Ketekunan adalah kunci...", en: "Perseverance is key...", ar: "المثابرة هي المفتاح..." },
      image: "https://imgur.com/SmnTnGX.png"
    }
  ],
  categories: [
    { id: "Semua", en: "All", ar: "الكل" },
    { id: "Akademik", en: "Academic", ar: "أكاديمي" },
    { id: "Seni", en: "Arts", ar: "فنون" },
    { id: "Teknologi", en: "Tech", ar: "تكنولوجيا" },
    { id: "Olahraga", en: "Sports", ar: "رياضة" }
  ]
};

export const Icons: { [key: string]: React.FC<any> } = {
  book: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>,
  pencil: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z"></path></svg>,
  microscope: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>,
  globe: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>,
  home: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>,
  mic: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>,
  "book-open": () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>,
  leaf: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path></svg>,
  computer: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>,
  calculator: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>,
  play: () => <svg className="w-16 h-16 text-white opacity-80 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8.118v3.764a1 1 0 001.555.832l3.198-1.882a1 1 0 000-1.664l-3.198-1.882z" clipRule="evenodd" /></svg>,
  lock: () => <svg className="w-20 h-20 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>,
  grid: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>,
  scroll: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>,
  photo: () => <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>,
  eye: () => <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>,
  close: () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>,
  quote: () => <svg className="w-8 h-8 md:w-12 md:h-12 text-emerald-200 dark:text-emerald-900" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 7.55228 14.017 7V3H19.017C20.6739 3 22.017 4.34315 22.017 6V15C22.017 16.6569 20.6739 18 19.017 18H16.017C15.4647 18 15.017 18.4477 15.017 19V21H14.017ZM5.0166 21L5.0166 18C5.0166 16.8954 5.91203 16 7.0166 16H10.0166C10.5689 16 11.0166 15.5523 11.0166 15V9C11.0166 8.44772 10.5689 8 10.0166 8H6.0166C5.46432 8 5.0166 7.55228 5.0166 7V3H10.0166C11.6735 3 13.0166 4.34315 13.0166 6V15C13.0166 16.6569 11.6735 18 10.0166 18H7.0166C6.46432 18 6.0166 18.4477 6.0166 19V21H5.0166Z"></path></svg>
};

export const localize = (obj: any, language: Language) => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj['id'] || '';
};

export const localizeArray = (arr: any[], language: Language) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(item => {
        if (typeof item === 'string') return item;
        if (typeof item === 'object' && item !== null) {
            const hasTranslationKeys = ('id' in item) || ('en' in item) || ('ar' in item);
            const hasComplexKeys = 'title' in item || 'name' in item || 'icon' in item || 'image' in item || 'label' in item || 'value' in item || 'desc' in item || 'role' in item || 'bio' in item || 'quote' in item || 'category' in item || 'teaser' in item || 'content' in item;
            
            if (hasTranslationKeys && !hasComplexKeys) {
                return localize(item, language);
            }
        }
        const newItem: any = { ...item };
        for (const key in newItem) {
            const val = newItem[key];
            if (typeof val === 'object' && val !== null && ('id' in val || 'en' in val || 'ar' in val)) {
                newItem[key] = localize(val, language);
            }
        }
        return newItem;
    });
};
