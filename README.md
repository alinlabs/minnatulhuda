# Pondok Pesantren Minnatul Huda — Dokumentasi Teknis Menyeluruh

Portal web resmi **Pondok Pesantren Terpadu Minnatul Huda** (`https://www.minnatulhuda.com`) yang mencakup landing page publik, profil unit pendidikan (`MI`, `MTs`, `SMP BP`, `MA`, `SMK`), prestasi & berita, formulir pendaftaran santri baru (PPDB online), autentikasi akun, serta panel administrasi (dashboard, peserta didik, kepegawaian, keuangan, dan pengaturan).

Dokumen ini dirancang sebagai **panduan arsitektur tunggal (*single source of truth*)** agar developer maupun AI coding agent di masa depan dapat memahami seluruh mekanisme internal, *invariant*, standar UI/UX, alur data, caching, SEO/WhatsApp preview, hingga batas-batas migrasi ke produksi tanpa merusak fitur yang sudah berjalan stabil.

---

## Daftar Isi

1. [Ringkasan Stack Teknologi](#1-ringkasan-stack-teknologi)
2. [Cara Menjalankan & Skrip NPM](#2-cara-menjalankan--skrip-npm)
3. [Variabel Lingkungan (Environment Variables)](#3-variabel-lingkungan-environment-variables)
4. [Peta Struktur Direktori](#4-peta-struktur-direktori)
5. [Arsitektur Runtime (Development vs Production)](#5-arsitektur-runtime-development-vs-production)
6. [Sistem Routing & Hak Akses](#6-sistem-routing--hak-akses)
7. [API Backend & Penyimpanan Data (`server.ts`)](#7-api-backend--penyimpanan-data-serverts)
8. [Integrasi Eksternal & AI Proxy](#8-integrasi-eksternal--ai-proxy)
9. [Manajemen State Global, Tema & Multi-Bahasa (i18n/RTL)](#9-manajemen-state-global-tema--multi-bahasa-i18nrtl)
10. [Arsitektur Scroll, Header, Navigasi & Layout](#10-arsitektur-scroll-header-navigasi--layout)
11. [Standar Global Modal & Bottom Sheet](#11-standar-global-modal--bottom-sheet)
12. [Standar UI, Kartu & Formulir](#12-standar-ui-kartu--formulir)
13. [Strategi Caching, Preloading & PWA](#13-strategi-caching-preloading--pwa)
14. [SEO, Domain Kanonik & Preview WhatsApp](#14-seo-domain-kanonik--preview-whatsapp)
15. [Pengujian (Unit Test) & Verifikasi](#15-pengujian-unit-test--verifikasi)
16. [Catatan Kritis & Invariant (Jangan Dirubah Sembarangan)](#16-catatan-kritis--invariant-jangan-dirubah-sembarangan)
17. [Panduan Upgrade ke Produksi](#17-panduan-upgrade-ke-produksi)

---

## 1. Ringkasan Stack Teknologi

| Lapisan | Teknologi | Catatan |
|---|---|---|
| **Frontend Framework** | React `19.3.1` + TypeScript `~5.8.2` | SPA berbasis Vite dengan *lazy-loaded routes* |
| **Build Tool** | Vite `6.2.3` (`@vitejs/plugin-react`) | HMR dikontrol oleh env `DISABLE_HMR` |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Konfigurasi `@import "tailwindcss";` & `@custom-variant dark` di `src/index.css` |
| **Routing** | `react-router-dom` `7.14.2` | Browser history routing (`/*` fallback ke SPA) |
| **Animasi** | `motion` `12.23.24` (`motion/react`) | Transisi modal, *bottom sheet*, *tab underline* (`layoutId`), splash |
| **Ikon** | `lucide-react` `0.546.0` + inline SVG | Digunakan di UI publik & panel admin |
| **Export Laporan** | `jspdf` + `jspdf-autotable` + `papaparse` | Export PDF & CSV pada panel admin |
| **Backend Server** | Express `4.21.2` (`server.ts`, dijalankan `tsx`) | Satu server di port `3000`: API + static + Vite middleware / SSR meta injection |
| **AI SDK** | `@google/genai` `1.29.0` | Dipanggil **khusus di server** melalui `/api/gemini` |
| **PWA** | Web App Manifest + Service Worker v2 | Cache *image-only* yang aman untuk `/gambar/*` |

---

## 2. Cara Menjalankan & Skrip NPM

```bash
# 1. Install dependensi
npm install

# 2. Jalankan server development (Express + Vite middleware pada port 3000)
npm run dev

# 3. Validasi TypeScript tanpa emit
npm run lint

# 4. Build produksi ke folder dist/
npm run build

# 5. Jalankan server produksi (melayani dist/ + SSR meta injection + API)
NODE_ENV=production npm start

# 6. Bersihkan hasil build
npm run clean
```

> **Penting:** Baik `npm run dev` maupun `npm start` menjalankan `tsx server.ts` di `0.0.0.0:3000`. Jangan memindahkan middleware Express ke dalam `vite.config.ts`.

---

## 3. Variabel Lingkungan (Environment Variables)

Didefinisikan pada `.env.example` (jangan pernah menyimpan rahasia/secret di repositori):

| Variabel | Wajib | Lokasi Pakai | Fungsi |
|---|---|---|---|
| `GEMINI_API_KEY` | Opsional (wajib jika `/api/gemini` dipakai) | Server (`server.ts`) | Autentikasi server-side ke Google Gemini (`gemini-2.5-flash`) |
| `NODE_ENV` | Untuk produksi | Server (`server.ts`) | Jika `production`, server menyajikan `dist/` + injeksi meta SEO per rute |
| `DISABLE_HMR` | Otomatis di container | `vite.config.ts` | Jika `'true'`, menonaktifkan HMR agar tidak *flickering* saat edit |

---

## 4. Peta Struktur Direktori

```text
├── index.html                  # HTML entry point + SEO lengkap + OpenGraph + JSON-LD + SW registration
├── server.ts                   # Server Express: API, redirect domain kanonik, Cache-Control, Vite/dist, meta injection
├── vite.config.ts              # Konfigurasi Vite, React, Tailwind v4, dedupe, optimizeDeps
├── package.json                # Skrip dan dependensi proyek
├── metadata.json               # Metadata applet
├── vercel.json                 # Rewrite SPA untuk deployment statis (opsional)
├── .env.example                # Template variabel lingkungan
│
├── public/
│   ├── favicon.ico             # Multi-size ICO (16/32/48) untuk root /favicon.ico
│   ├── apple-touch-icon.png    # 180x180 opaque RGB untuk iOS Safari
│   ├── manifest.json           # PWA manifest publik (canonical ID, start_url: "/")
│   ├── admin-manifest.json     # PWA manifest panel admin (/login)
│   ├── robots.txt              # Aturan crawl (blokir /admin, /login, /daftar, /api/)
│   ├── sitemap.xml             # Peta situs semua rute publik https://www.minnatulhuda.com
│   ├── service-worker.js       # SW v2: cache-first aman khusus gambar /gambar/*
│   ├── gambar/
│   │   ├── og-logo.png         # 512x512 RGB opaque berlatar putih (135 KB) — khusus preview WhatsApp/OG
│   │   ├── logo.png            # 480x480 transparan — logo UI (navbar, splash, dll.)
│   │   ├── logo.ico            # Favicon lama
│   │   ├── adminpanel.png/.ico # Ikon khusus panel admin
│   │   ├── banner_desktop*.webp / banner_mobile*.webp
│   │   ├── kurikulum*.webp, thumbnail_videoprofil.webp, kepsek*.png, pimpinan*.png
│   │   └── metatag_*.png       # Aset lama (>495 KB portrait; tidak dipakai lagi di OG utama)
│   ├── assets/                 # Aset statis tambahan
│   ├── data/                   # Data statis JSON pendukung
│   └── sql/                    # Skema/referensi SQL awal (sebelum diganti in-memory store di server.ts)
│
└── src/
    ├── main.tsx                # Bootstrap React + BrowserRouter + AppProvider
    ├── App.tsx                 # Route definitions, lazy loading, IntroSplash, WelcomePopup, idle cache warming
    ├── index.css               # Tailwind v4, font Inter, global number input reset, .bottom-sheet-backdrop, utilitas animasi
    ├── types.ts                # Tipe TypeScript global (ThemeMode, UserSession, dsb.)
    │
    ├── context/
    │   └── AppContext.tsx      # State global: language, theme, user session, toast, sinkronisasi terjemahan
    │
    ├── hooks/
    │   ├── useDocumentMeta.ts  # Sinkronisasi title/description/canonical/OG/Twitter/itemprop/manifest/favicon per rute
    │   ├── useLockBodyScroll.ts# Pengunci scroll body yang aman saat modal/bottom sheet/sidebar terbuka
    │   └── usePwaInstall.ts    # Hook beforeinstallprompt untuk tombol instalasi PWA
    │
    ├── utils/
    │   ├── seo.ts              # PURE helper: CANONICAL_ORIGIN, getRouteMeta(), injectRouteMeta()
    │   ├── seo.test.ts         # Unit test node:test untuk seo.ts
    │   ├── mediaCache.ts       # Cache gambar/video di memori + preload deduplikasi + TtlCache + stableOrderItems
    │   ├── mediaCache.test.ts  # Unit test node:test untuk mediaCache.ts
    │   ├── mediaProxy.ts       # CORS handler & HTTP 206 byte-range video streaming proxy (hide Drive/CDN URLs)
    │   ├── mediaProxy.test.ts  # Unit test node:test untuk mediaProxy.ts
    │   ├── mediaProtection.ts  # Proteksi klik kanan, dragstart, dan pintasan inspect source
    │   ├── mediaProtection.test.ts # Unit test node:test untuk mediaProtection.ts
    │   ├── translateEngine.ts  # PURE helper: TtlLruCache, SlidingWindowRateLimiter, ProviderCircuitBreaker, batching
    │   ├── translateEngine.test.ts # Unit test node:test untuk translateEngine.ts
    │   ├── translateServer.ts  # Engine auto-translate multi-provider server-side (Gemini -> GTX -> Lingva -> MyMemory)
    │   ├── translator.ts       # Client bridge POST /api/translate + cache localStorage + cooldown GTX fallback
    │   ├── scroll.ts           # Helper scroll dokumen tunggal (getPageScrollTop, scrollPageToTop)
    │   ├── wilayah.ts          # API wilayah Indonesia (emsifa) + TtlCache 24 jam
    │   ├── gemini.ts           # Client helper memanggil POST /api/gemini
    │   ├── translations.ts     # Kamus lengkap id/en/ar (static 0ms) + translateDynamicTexts()
    │   ├── localize.ts         # Helper pelokalan objek data multibahasa
    │   ├── exportData.ts       # Utilitas export CSV (PapaParse) dan PDF (jsPDF + AutoTable)
    │   └── logoBase64.ts       # Logo inline base64 untuk cetak PDF
    │
    ├── data/
    │   ├── berandaData.ts      # Konten Beranda multibahasa (id/en/ar)
    │   └── unitData.ts         # Konten 5 unit pendidikan multibahasa (ma, mi, mts, smp, smk)
    │
    ├── components/
    │   ├── PublicLayout.tsx    # Layout publik (IslamicBackground, Header, HeroSection, main, Footer, BottomNav)
    │   ├── Header.tsx          # Header sticky + fade putih kontinu 100px berbasis rAF (dikunci dir="ltr")
    │   ├── DesktopNavigation.tsx
    │   ├── MobileSidebar.tsx   # Drawer menu mobile (posisi kanan & dir="ltr" tetap meski bahasa Arab)
    │   ├── BottomNav.tsx       # Navigasi bawah mobile (Beranda, Daftar Sekarang melayang, Unit)
    │   ├── HeroSection.tsx     # Banner carousel desktop/mobile terproteksi klik kanan & drag
    │   ├── Footer.tsx          # Kontak resmi, sosial media, alamat (source kebenaran JSON-LD)
    │   ├── IntroSplash.tsx     # Splash pembuka sekali per sesi (sessionStorage: hasSeenIntro)
    │   ├── WelcomePopup.tsx    # Popup sambutan multibahasa (sessionStorage: hasSeenWelcomePopup)
    │   ├── Modal.tsx           # Standar global modal (desktop) <-> bottom sheet (mobile)
    │   ├── LazyLoad.tsx        # LazyImage & LazyVideo terintegrasi mediaCache + perisai klik kanan
    │   ├── ProtectedVideoPlayer.tsx # Pemutar video custom ala CDN (16:9 uncropped, tanpa tombol Google Drive)
    │   ├── FloatingField.tsx   # FloatingInput (blur otomatis saat wheel di input number) & FloatingSelect
    │   ├── Combobox.tsx / AutocompleteInput.tsx / AsalSekolahCombobox.tsx
    │   ├── IslamicBackground.tsx
    │   ├── Icons.tsx
    │   └── Toast.tsx
    │
    └── pages/
        ├── beranda/            # Halaman utama (12 file modular: profile, vision, curriculum, team, news, testimonial, gallery, faq, registration, search-category, shared)
        ├── unit/               # Profil 5 unit pendidikan (/unit, /unit/mi|mts|smp|ma|smk)
        ├── prestasi/           # Daftar prestasi & berita + 3 modal (DetailBerita, DetailPrestasi, modal-image)
        ├── pendaftaran/        # Halaman PPDB (formulir, rincian biaya, tata tertib)
        ├── login/              # Halaman masuk & registrasi akun
        └── admin/              # Panel admin lengkap (Dashboard, Peserta Didik, Kepegawaian, Keuangan, Pengaturan, Sidebar)
```

---

## 5. Arsitektur Runtime (Development vs Production)

Di `server.ts`, alur request diproses berurutan sebagai berikut:

1. `app.set('trust proxy', 1)` agar Express membaca `req.protocol` dan `x-forwarded-proto` di balik reverse proxy.
2. `cors()` dan `express.json()`.
3. **Middleware Redirect Domain Kanonik**:
   - Jika `Host === minnatulhuda.com` (tanpa `www.`), lakukan `301` redirect ke `https://www.minnatulhuda.com${req.originalUrl}`.
   - Jika `Host === www.minnatulhuda.com` dan `x-forwarded-proto === 'http'`, lakukan `301` redirect ke `https://www.minnatulhuda.com${req.originalUrl}`.
   - **Aman untuk development/preview:** `localhost`, `127.0.0.1`, dan domain preview `*.run.app` **tidak pernah** di-redirect.
4. Route API `/api/*`.
5. Static `/gambar` dengan caching agresif:
   `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` (`maxAge: '7d'`, `etag: true`).
6. **Mode Development (`NODE_ENV !== 'production'`)**:
   - Memasang `vite.middlewares` (`middlewareMode: true`, `appType: 'spa'`).
7. **Mode Production (`NODE_ENV === 'production'`)**:
   - `/assets`: `maxAge: '1y', immutable: true`.
   - File statis lain di `dist/`: `maxAge: '1d', etag: true, index: false`.
   - Fallback `app.get('*')`: membaca `dist/index.html` lalu memanggil `injectRouteMeta(baseIndexHtml, req.path)` dengan header `Cache-Control: no-cache`, sehingga **crawler tanpa JavaScript** (WhatsApp, Facebook, Telegram, Googlebot) langsung menerima tag `<title>`, `<meta>`, `canonical`, dan `og:*` sesuai halaman yang diminta.

---

## 6. Sistem Routing & Hak Akses

Didefinisikan di `src/App.tsx`:

| Path | Komponen | Layout Publik | Lazy Loaded | Akses |
|---|---|---|---|---|
| `/` | `MainBeranda` | Ya | Tidak (eager untuk LCP cepat) | Publik |
| `/unit/*` | `MainUnit` (`/unit/mi`, `/mts`, `/smp`, `/ma`, `/smk`) | Ya | Ya (idle preload) | Publik |
| `/prestasi/*` | `MainPrestasi` | Ya | Ya (idle preload) | Publik |
| `/pendaftaran/*` | `MainDaftar` | Ya | Ya (idle preload) | Publik |
| `/login` | `MainAkun` | Tidak | Ya (idle preload) | Publik |
| `/daftar` | `<Navigate to="/login" replace />` | Tidak | — | Redirect |
| `/admin/*` | `DashboardAdmin` | Tidak | Ya | `user.role === 'admin' \|\| user.role === 'administrator'` (selain itu redirect `/login`) |
| `*` | `MainBeranda` | Ya | Tidak | Fallback SPA |

> **Catatan `unitData.ts`:** Kunci slug unit yang valid saat ini adalah **`ma`, `mi`, `mts`, `smp`, `smk`** (perhatikan `smp`, bukan `smpbp`). `sitemap.xml`, `Header.tsx`, dan `src/utils/seo.ts` semuanya sinkron terhadap kelima slug ini.

> **Catatan Popup Pembuka:**
> - `IntroSplash`: dikontrol oleh `sessionStorage.getItem('hasSeenIntro')` (bukan `localStorage`).
> - `WelcomePopup`: dikontrol oleh `sessionStorage.getItem('hasSeenWelcomePopup')` dan hanya tampil ketika `!showIntro && !hidePublicLayout`.

---

## 7. API Backend & Penyimpanan Data (`server.ts`)

Saat ini database menggunakan **in-memory store** (`adminStore`, `guruStore`, `waliStore`, `siswaStore`) yang menggantikan `better-sqlite3` native agar berjalan lintas lingkungan container. Data akan kembali ke seed awal setiap server direstart.

| Method | Endpoint | Body / Params | Deskripsi |
|---|---|---|---|
| `GET` | `/api/accounts` | — | Gabungan seluruh akun (`admin`, `guru`, `wali`) dengan field `sebagai` dan `akses` |
| `POST` | `/api/register` | `{ sebagai, nama, telpon, email, password, uniquecode }` | Registrasi akun baru (`admin`, `employee`/`guru`, atau default `wali`) |
| `POST` | `/api/account/update` | `{ id, tableName, nama, telpon, email, password }` | Perbarui profil akun di `admin`/`guru`/`wali` |
| `POST` | `/api/admin/create` | `{ nama, telpon, email, password, akses, uniquecode }` | Tambah akun admin baru |
| `POST` | `/api/admin/update` | `{ id, nama, telpon, email, password, akses, uniquecode }` | Perbarui data dan array hak akses admin |
| `POST` | `/api/admin/delete` | `{ id }` | Hapus akun admin |
| `GET` | `/api/siswa` | — | Daftar seluruh siswa/pendaftar terurut `didaftarkan` terbaru |
| `POST` | `/api/register-siswa` | Data formulir PPDB lengkap | Tambah pendaftar baru (default `status: 'pendaftar'`) |
| `POST` | `/api/update-siswa` | Data siswa + `id` | Perbarui biodata siswa |
| `POST` | `/api/siswa/status` | `{ id, status, diterima_pada }` | Ubah status penerimaan siswa |
| `POST` | `/api/siswa/delete` | `{ id }` | Hapus data siswa |
| `POST` | `/api/gemini` | `{ message, history?, systemInstruction? }` | Proxy server-side ke Google Gemini (`gemini-2.5-flash`) |
| `POST` | `/api/translate` | `{ targetLang: 'en' \| 'ar', texts: string[] }` | Terjemahan otomatis ter-batch dengan cache LRU/TTL + rate limiter + circuit breaker |
| `GET`/`HEAD`/`OPTIONS` | `/api/media/stream/:key` | Param `:key` (`profile`, `gallery-1`, `gallery-2`, `unit-hero`) | Proxy streaming video `206 Partial Content` dengan CORS lengkap & resolusi token otomatis Google Drive |

> **Peringatan Keamanan untuk Produksi:** Store akun seed saat ini menggunakan password *plaintext* dan tidak memiliki session/JWT middleware di endpoint `/api/admin/*` atau `/api/siswa/*`. Lihat [Panduan Upgrade ke Produksi](#17-panduan-upgrade-ke-produksi) sebelum deployment publik penuh.

---

## 8. Integrasi Eksternal, Auto-Translate & Media Streaming

| Layanan | Sumber File | Cache / Mekanisme |
|---|---|---|
| **Google Gemini** | `src/utils/gemini.ts` → `POST /api/gemini` | API key hanya di `process.env.GEMINI_API_KEY` server-side |
| **Auto-Translate Waterfall** | `src/utils/translator.ts` → `POST /api/translate` (`translateServer.ts` + `translateEngine.ts`) | Cache 2 lapis (`localStorage` 30 hari + LRU server 7 hari), rate limiter per-IP & global, circuit breaker, urutan: Gemini → Google GTX → Lingva → MyMemory |
| **Video Streaming CORS Proxy** | `src/utils/mediaProxy.ts` → `GET /api/media/stream/:key` | CORS handler penuh, `HTTP 206` byte-range seeking, ekstraksi form konfirmasi virus-scan Google Drive, dan proteksi link upstream |
| **API Wilayah Indonesia** | `src/utils/wilayah.ts` (`emsifa.com`) | `TtlCache` di memori + `localStorage`, TTL **24 jam** |
| **API Pencarian Sekolah** | `src/components/AsalSekolahCombobox.tsx` (`api-sekolah-indonesia.vercel.app`) | `TtlCache` di memori + `localStorage`, TTL **30 menit** |

---

## 9. Manajemen State Global, Tema, Multi-Bahasa (i18n/RTL) & Proteksi Media

Dikelola terpusat oleh `src/context/AppContext.tsx`:

- **Tema (`light` / `dark`)**: Membaca `localStorage.getItem('theme')`, fallback ke `prefers-color-scheme: dark`, menempelkan class `.dark` ke `<html>`.
- **Bahasa (`id` / `en` / `ar`)**: Default `'id'` dengan persistensi di `localStorage.getItem('language')`. Perubahan bahasa memperbarui `document.documentElement.lang` secara langsung. Seluruh kamus UI (`translations.ts`) dan data statis (`berandaData.ts`, `unitData.ts`) sudah tersedia lengkap secara lokal (*instant 0ms, 0 kuota API*), sedangkan teks dinamis opsional diproses melalui `translateDynamicTexts()` dengan batching dan rate-limit aman.
- **Stabilitas Sidebar & Navigasi Saat Bahasa Arab (`ar`)**:
  - `Header`, `MobileSidebar`, `BottomNav`, dan track scroll horizontal carousel (`overflow-x-auto`) sengaja **dikunci `dir="ltr"`** agar saat bahasa Arab dipilih, posisi drawer sidebar tetap muncul dari sisi **kanan** (`right-0`), urutan ikon navigasi tidak terbalik, dan matematika `scrollLeft` carousel tidak rusak di Chrome.
  - Arah teks RTL (`dir={language === 'ar' ? 'rtl' : 'ltr'}`) diterapkan di tingkat blok konten/kartu, modal detail, formulir, dan `Footer`.
- **Pemutar Video Kustom & Proteksi Sumber Media (`ProtectedVideoPlayer.tsx`, `mediaProtection.ts`)**:
  - Video profil tidak lagi memakai `<iframe>` Google Drive (menghilangkan tombol panah buka tab baru di pojok kanan atas) dan diganti komponen HTML5 `<video>` ala CDN (`aspect-video w-full` + `object-contain`) agar video **tidak pernah terpotong di mobile maupun desktop**.
  - Sumber video dialirkan lewat `/api/media/stream/profile` sehingga ID Google Drive maupun URL eksternal tidak muncul di kode klien atau DOM.
  - Seluruh halaman diproteksi oleh `installGlobalMediaProtection()` + aturan CSS (`-webkit-touch-callout: none`, `-webkit-user-drag: none`, `user-select: none`) + lapisan transparan anti-klik-kanan di `LazyImage`, `LazyVideo`, `HeroSection`, dan `ProtectedVideoPlayer` untuk mencegah klik kanan, drag gambar/video, tekan tahan mobile, serta pintasan keyboard `F12` / `Ctrl+U` / `Ctrl+S` / `Ctrl+Shift+I/J/C`.
- **Toast Global**: `showToast(message, type)` auto-dismiss setelah 4 detik via `ToastContainer`.
- **Session User**: Disimpan di `localStorage` dengan key `'user'` (`logout()` menghapus key dan mengarahkan ke `/`).

---

## 10. Arsitektur Scroll, Header, Navigasi & Layout

### 10.1 Single Document Scroll (Anti Nested Scroll Trap)
- Aplikasi **tidak lagi** memakai wrapper `#main-scroll-container`. Seluruh scrolling vertikal menggunakan **native `window` / document scroll** melalui `src/utils/scroll.ts` (`getPageScrollTop`, `scrollPageToTop`).
- Semua carousel horizontal di Beranda dan Unit (`section-curriculum`, `section-team`, `section-news`, `section-testimonial`, `unit/section-context`) wajib memakai kombinasi:
  ```
  overflow-x-auto overflow-y-hidden overscroll-x-contain md:overflow-visible md:snap-none snap-x snap-proximity
  ```
  dengan `style={{ touchAction: 'pan-x pan-y' }}`. Hal ini mencegah CSS mengubah `overflow-y` menjadi `auto` yang menjebak gesture scroll vertikal di mobile.
- Helper `useAutoScroll` di `src/pages/beranda/shared.tsx` otomatis **berhenti saat pengguna melakukan scroll vertikal** dan melewati eksekusi saat elemen di luar viewport.

### 10.2 Transisi Fade Header Kontinu (`Header.tsx`)
- `HEADER_FADE_DISTANCE = 100` (px).
- Dua layer background (`solidBgRef` putih dan `scrimBgRef` gradient gelap transparan) dimanipulasi langsung via `ref.current.style.opacity` dalam `requestAnimationFrame` + `useLayoutEffect`.
- **Tidak ada** garis pembatas bawah (`border-b`) atau divider vertikal pada navbar/desktop navigation.
- **Invariant:** Jangan pernah menulis `opacity` di JSX `style={{ ... }}` untuk `solidBgRef` atau `scrimBgRef`, karena React akan menimpa nilai rAF dan membuat transisi terputus (*snap*).

### 10.3 Bottom Navigation Mobile (`BottomNav.tsx`)
- Muncul hanya di mobile (`md:hidden`), `fixed bottom-0`, aman terhadap notch/home-indicator (`env(safe-area-inset-bottom)`).
- Animasi masuk/keluar halus menggunakan `translate-y` + `opacity` (`duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`) **tanpa drag indicator line**.
- Terdiri dari 3 kolom sejajar: **Beranda** (ikon rumah), **Daftar** (ikon orang di dalam lingkaran melayang `w-14 h-14 -top-7` setengah keluar/setengah masuk border atas), dan **Unit** (ikon gedung). Seluruh label teks sejajar pada garis dasar piksel yang sama (`items-end pb-2.5 leading-none`).

---

## 11. Standar Global Modal & Bottom Sheet

Seluruh modal/dialog aplikasi menggunakan **`src/components/Modal.tsx`** (dipakai oleh 6 modal konsumen) dan **`src/components/WelcomePopup.tsx`** dengan standar global yang seragam:

| Aspek | Standar Implementasi |
|---|---|
| **Transformasi Responsif** | **Mobile (`< 640px`)**: *bottom sheet* penuh menempel bawah (`rounded-t-[1.75rem] rounded-b-none`, slide `y: '100%' -> 0 -> '100%'`, tanpa *drag line indicator*). **Desktop (`>= 640px`)**: modal di tengah (`rounded-3xl`, fade + subtle scale). |
| **Backdrop Global** | Class `.bottom-sheet-backdrop` di `src/index.css`: **`background-color: rgba(0, 0, 0, 0.15)`** (gelap 15%) + **`backdrop-filter: blur(3px)`** (buram halus 15%) pada layer *compositor* GPU (`will-change: opacity; transform: translateZ(0)`). |
| **Animasi Backdrop Ringan** | Backdrop adalah **sibling terpisah** (`absolute inset-0`) dari panel konten (`relative z-10`). Yang dianimasikan **hanya `opacity: 0 -> 1 -> 0`** (`duration: 0.3s, ease: [0.22, 1, 0.36, 1]`), sehingga gelap & blur naik bersamaan secara mulus tanpa komputasi ulang `backdrop-filter` per frame dan tanpa membuat panel putih ikut transparan. |
| **Ikon Tutup (`X`)** | Semua tombol tutup di pojok kanan atas **tanpa lingkaran hitam/abu di belakangnya**, ukuran konsisten (`22px`, stroke halus), tap target nyaman (`p-2`), hover/press smooth (`hover:scale-110 active:scale-90 transition-all duration-200 ease-out`). Pada header foto terang diberi `drop-shadow` tipis pada *stroke* ikon saja agar tetap terbaca tanpa menambah kotak/lingkaran. |
| **Auto-Close** | Wajib tertutup otomatis saat: (1) klik backdrop/area di luar panel (event `onClick={onClose}` di wrapper + backdrop, `stopPropagation()` di panel), (2) tombol `Escape`. |
| **Exit Content Preservation** | `Modal.tsx` menyimpan `lastChildrenRef` agar isi modal tidak langsung kosong saat animasi slide-down penutupan masih berlangsung. |
| **Scroll Lock** | `useLockBodyScroll(isOpen)` mencegah scroll halaman belakang saat dialog terbuka. |

**Daftar lengkap konsumen modal:**
1. `src/components/WelcomePopup.tsx`
2. `src/pages/beranda/section-team.tsx` (`TeamModal`)
3. `src/pages/beranda/section-news.tsx` (`NewsModal`)
4. `src/pages/beranda/section-gallery.tsx` (`GalleryModal`)
5. `src/pages/prestasi/DetailBerita.tsx` (`DetailBeritaModal`)
6. `src/pages/prestasi/DetailPrestasi.tsx` (`DetailPrestasiModal`)
7. `src/pages/prestasi/modal-image.tsx` (`ImageViewModal`)

---

## 12. Standar UI, Kartu & Formulir

- **Input Angka Global (`src/index.css` & `FloatingField.tsx`)**: Semua spinner panah atas/bawah `<input type="number">` disembunyikan di Chrome/Safari/Firefox, dan event `onWheel` mem-blur input angka yang sedang fokus agar nilai tidak berubah tidak sengaja saat scroll.
- **Tinggi Kartu Seragam**: Semua deretan kartu pada Kurikulum (`section-curriculum`), Testimoni (`section-testimonial`), Berita (`section-news`), serta Misi & Program Unggulan Unit (`unit/section-context`) memakai `items-stretch` pada container dan `self-stretch` / `flex-1` pada kartu sehingga tinggi seluruh kartu **identik** meski panjang teks berbeda.
- **Penyesuaian Beranda Mobile**:
  - **Quick Access** (`section-search-category.tsx`): Label mobile dipersingkat (`Pendaftaran` tanpa `PPDB`, `Kurikulum` tanpa `Terpadu`); desktop tetap lengkap.
  - **Deskripsi Profil** (`section-profile.tsx`): Mode ringkas `Ponpes Minnatul Huda ... Selengkapnya` (ikon chevron bawah abu-abu, ukuran `text-sm md:text-[15px]`); saat dibuka tampil penuh rata kiri-kanan (`text-justify`) dengan tombol `Tutup`.
  - **Sistem Pendidikan Terbaik** & **Bersama Kami**: Deskripsi diperkecil seragam (`text-sm md:text-[15px] leading-relaxed`); padding/jarak vertikal pada kartu hijau dirapatkan khusus mobile agar nyaman tanpa bertabrakan.
  - **Visi & Misi** (`section-vision.tsx`): Pada mobile menggunakan *text tab* dengan garis bawah hijau beranimasi (`layoutId`) dan daftar kartu misi vertikal tanpa terpotong.
  - **Section Pendaftaran Beranda** (`section-registration.tsx`): Tidak memuat kolom input formulir di beranda — hanya ringkasan hingga badge `150+ Pendaftar` dan tombol CTA **Daftar Sekarang** yang mengarah ke `/pendaftaran`.

---

## 13. Strategi Caching, Preloading & PWA

Tiga lapis caching aktif secara bersamaan agar navigasi dan scroll terasa instan tanpa *re-download* gambar berulang:

1. **In-Memory & Preload (`src/utils/mediaCache.ts`)**:
   - `loadedImageCache` & `loadedVideoCache` (`Set<string>`) agar `LazyImage`/`LazyVideo` yang telah terload tidak menampilkan ulang placeholder/spinner saat remount atau scroll balik.
   - `preloadImage()` melakukan deduplikasi request paralel melalui `inFlightImagePreloads`.
   - `TtlCache<T>`: cache generik memory + `localStorage` dengan TTL dan deduplikasi *in-flight promise* (tidak menyimpan hasil kosong/gagal).
2. **Idle Preloading (`src/App.tsx`)**:
   - Setelah halaman idle (`requestIdleCallback` timeout `1500ms`), aplikasi mem-preload chunk halaman sekunder (`unit`, `prestasi`, `pendaftaran`, `login`) serta gambar lokal kritis (`CRITICAL_LOCAL_IMAGES` & `SECONDARY_PRELOAD_IMAGES`).
3. **HTTP Cache & Service Worker v2 (`public/service-worker.js`)**:
   - Server mengirim `Cache-Control: public, max-age=604800, stale-while-revalidate=86400` untuk `/gambar/*`.
   - Service Worker v2 (`minnatul-huda-images-v2`) **hanya** mengintersep `GET` same-origin dengan prefix `/gambar/`. Tidak pernah mengintersep `/api/*`, HTML, modul Vite dev, atau origin eksternal — dan membersihkan cache versi lama secara otomatis saat `activate`.
   - Registrasi SW di `index.html` memakai path absolut **`/service-worker.js`** agar tidak gagal (404/HTML MIME error) saat pengguna membuka rute bertingkat seperti `/unit/smk` atau `/pendaftaran/formulir`.

---

## 14. SEO, Domain Kanonik & Preview WhatsApp

Seluruh situs dikunci ke domain kanonik **`https://www.minnatulhuda.com`**:

- **Sumber Kebenaran Tunggal (`src/utils/seo.ts`)**:
  - `CANONICAL_ORIGIN = 'https://www.minnatulhuda.com'`
  - `DEFAULT_OG_IMAGE = 'https://www.minnatulhuda.com/gambar/og-logo.png'`
  - `getRouteMeta(pathname)` menentukan `title`, `description`, `canonicalPath`, `ogImage`, `ogImageAlt`, `robots` (`noindex, nofollow` pada `/admin`, `/login`, `/daftar`), `manifest`, dan `favicon`.
  - `injectRouteMeta(html, pathname)` dipakai `server.ts` pada build produksi untuk menyuntikkan tag `<head>` akurat langsung di HTML server (untuk crawler tanpa JS).
  - `useDocumentMeta(pathname)` menyinkronkan tag `<head>` yang sama saat navigasi SPA di browser.
- **Optimalisasi Preview WhatsApp (termasuk ketik `www.minnatulhuda.com` tanpa `https://`)**:
  - WhatsApp mewajibkan URL gambar absolut `https://`, ukuran file `< 300 KB`, dan rasio bersih. Aset lama `metatag_umum.png` berukuran ~495 KB portrait sehingga sering gagal tampil.
  - Solusi aktif: `public/gambar/og-logo.png` — **512×512 px**, RGB opaque berlatar putih (aman di Light maupun Dark Mode WhatsApp), **~135 KB**.
  - Tag lengkap di `index.html`: `og:site_name`, `og:type`, `og:locale` (`id_ID`), `og:url`, `og:title`, `og:description`, `og:image`, `og:image:secure_url`, `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt`, `twitter:card="summary"`, serta microdata `itemprop="name|description|image"`.
  - Root favicon lengkap: `/favicon.ico` (16/32/48 multi-res), `/apple-touch-icon.png` (180×180), `/gambar/logo.png` (480×480), `/gambar/og-logo.png` (512×512).
  - Redirect `301` di `server.ts`: `minnatulhuda.com` dan `http://www.minnatulhuda.com` diarahkan permanen ke `https://www.minnatulhuda.com`.
- **Structured Data & Crawling**:
  - JSON-LD `@graph` berisi `EducationalOrganization` (nama resmi, URL, logo, telepon, email, alamat Purwakarta, `sameAs` sosial media resmi) dan `WebSite`.
  - `public/robots.txt` dan `public/sitemap.xml` mencakup seluruh rute publik kanonik.

> **Catatan Cache WhatsApp:** Setelah perubahan di-deploy ke domain utama `www.minnatulhuda.com` dengan HTTPS aktif, jika tautan lama pernah dikirim sebelumnya, WhatsApp menyimpan cache pratinjau selama beberapa waktu. Gunakan pengujian pesan baru atau segarkan melalui *Meta Sharing Debugger* jika diperlukan.

---

## 15. Pengujian (Unit Test) & Verifikasi

```bash
# Unit test utilitas murni (cache media, CORS/range proxy, proteksi media, SEO, dan auto-translate)
npx tsx --test src/utils/mediaCache.test.ts src/utils/mediaProxy.test.ts src/utils/mediaProtection.test.ts src/utils/seo.test.ts src/utils/translateEngine.test.ts

# Type checking TypeScript
npm run lint

# Build produksi (memastikan bundle Vite & aset public/ utuh)
npm run build
```

Cakupan unit test saat ini:
- `src/utils/mediaCache.test.ts`: cache gambar/video, persistensi `TtlCache` + kedaluwarsa TTL, deduplikasi *in-flight*, tidak meng-cache respons gagal/kosong.
- `src/utils/mediaProxy.test.ts`: allowlist origin CORS, parse header `Range`, lookup registry asset aman, dan ekstraksi form konfirmasi virus-scan Google Drive.
- `src/utils/mediaProtection.test.ts`: pemblokiran pintasan sumber (`F12`, `Ctrl/Cmd+U/S`, DevTools) tanpa mengganggu input formulir.
- `src/utils/seo.test.ts`: canonical URL, metadata per rute (`/`, `/pendaftaran`, `/unit/smk`, fallback unit tak dikenal), `noindex` pada `/admin`/`/login`/`/daftar`, serta output HTML `injectRouteMeta()`.
- `src/utils/translateEngine.test.ts`: validasi respons terjemahan rusak, pemulihan placeholder `{year}`, eviksi/kedaluwarsa `TtlLruCache`, `SlidingWindowRateLimiter`, `ProviderCircuitBreaker`, dan batching/splitting.

---

## 16. Catatan Kritis & Invariant (Jangan Dirubah Sembarangan)

Checklist cepat untuk developer / AI saat melakukan upgrade:

1. **Jangan** mengembalikan wrapper scroll kedua (`#main-scroll-container`) — gunakan native document scroll (`src/utils/scroll.ts`).
2. **Jangan** menghapus `overflow-y-hidden` pada carousel horizontal mobile — tanpa itu `overflow-x: auto` menciptakan *nested vertical scroll trap*.
3. **Jangan** menambahkan `opacity` di prop JSX `style={{ ... }}` pada background layer `Header.tsx` — kendali opacity harus tetap melalui `ref` + `rAF`.
4. **Jangan** menambahkan `border-b` / divider vertikal pada header, *drag line indicator* pada bottom sheet / `BottomNav`, atau lingkaran hitam di belakang tombol `X` modal.
5. **Jangan** menganimasikan `backdrop-filter: blur(...)` secara langsung per frame — tetap gunakan `.bottom-sheet-backdrop` sebagai sibling dengan animasi `opacity` saja.
6. **Jangan** mengubah URL `og:image`, `canonical`, atau `service-worker.js` kembali menjadi path relatif (`./...` atau `/gambar/...` untuk OG).
7. **Jangan** mengarahkan redirect `minnatulhuda.com` ke `localhost` / `*.run.app` — jaga guard `host === 'minnatulhuda.com' || (host === 'www.minnatulhuda.com' && proto === 'http')`.
8. **Jangan** meng-cache `/api/*`, dokumen HTML, atau request cross-origin di `service-worker.js`.
9. **Jangan** memakai `sessionStorage` key yang salah saat testing otomatis: `IntroSplash` dan `WelcomePopup` memakai **`sessionStorage`** (`hasSeenIntro`, `hasSeenWelcomePopup`), bukan `localStorage`.
10. **Jangan** berasumsi slug SMP adalah `smpbp` — slug resmi di `unitData.ts` dan `sitemap.xml` adalah **`/unit/smp`**.

---

## 17. Panduan Upgrade ke Produksi

Saat aplikasi ini ditingkatkan untuk skala produksi penuh, prioritas teknis yang disarankan:

1. **Database Persisten**: Ganti array in-memory di `server.ts` (`adminStore`, `guruStore`, `waliStore`, `siswaStore`) dengan database persisten (PostgreSQL/Cloud SQL atau Firestore). Skema awal SQL tersedia sebagai referensi di `public/sql/`.
2. **Keamanan Autentikasi & Otorisasi**:
   - Hash password dengan `argon2` atau `bcrypt` (hapus seluruh password seed *plaintext*).
   - Tambahkan autentikasi berbasis token/cookie `HttpOnly` + middleware otorisasi di seluruh endpoint `/api/admin/*`, `/api/account/update`, `/api/siswa/*`, dan `/api/accounts`.
   - Validasi dan sanitasi seluruh input body (misalnya dengan `zod`), serta ganti `dangerouslySetInnerHTML` di `src/pages/prestasi/DetailBerita.tsx` dengan renderer teks aman atau sanitizer HTML (mis. `DOMPurify`).
3. **DNS & SSL Produksi**:
   - Pastikan DNS `minnatulhuda.com` (apex) dan `www.minnatulhuda.com` sama-sama mengarah ke server produksi dengan sertifikat SSL valid agar redirect `301` dan crawler WhatsApp (termasuk saat mengetik `www.minnatulhuda.com` tanpa `https://`) selalu mendarat di `https://www.minnatulhuda.com/`.
4. **Optimasi Media Lanjutan**:
   - Jika suatu saat ingin menggunakan banner OG khusus halaman (bukan logo persegi), pastikan formatnya `1200x630` JPG/WebP terkompresi **`< 300 KB`** dengan URL absolut HTTPS.
5. **Pengujian End-to-End**:
   - Tambahkan suite verifikasi otomatis untuk alur PPDB `/pendaftaran`, login/CRUD admin, dan uji tag `<head>` pada server produksi (`NODE_ENV=production npm start`).
