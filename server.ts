import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import { CANONICAL_ORIGIN, injectRouteMeta } from './src/utils/seo';
import { SlidingWindowRateLimiter } from './src/utils/translateEngine';
import { translateTextsServer } from './src/utils/translateServer';
import { applyMediaCorsHeaders, handleMediaStream } from './src/utils/mediaProxy';

interface AccountRow {
  id: number;
  idAccount: string;
  nama: string;
  telpon: string;
  email: string;
  password: string;
  uniquecode: string;
  akses?: string;
  createdAt: string;
}

interface SiswaRow {
  id: number;
  jenjang: string;
  jurusan: string;
  nisn: string;
  kip: string;
  asal_sekolah: string;
  nama: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  nama_ayah: string;
  status_ayah: string;
  pekerjaan_ayah: string;
  penghasilan_ayah: string;
  nama_ibu: string;
  status_ibu: string;
  pekerjaan_ibu: string;
  penghasilan_ibu: string;
  telepon: string;
  telepon2: string;
  email: string;
  provinsi: string;
  kota: string;
  kecamatan: string;
  desa: string;
  rt: number;
  rw: number;
  alamat_detail: string;
  didaftarkan: string;
  status: string;
  diterima_pada: string | null;
}

// MOCKED — in-memory database (replaces native better-sqlite3, seeded from public/sql/*.sql)
const nowIso = () => new Date().toISOString();

const adminStore: AccountRow[] = [
  { id: 1, idAccount: 'MHAC-AD-001', nama: 'Admin Utama', telpon: '+6281234567890', email: 'admin@minnatulhuda.com', password: 'admin123', uniquecode: 'ADM001', akses: '["super"]', createdAt: nowIso() },
  { id: 2, idAccount: 'MHAC-AD-002', nama: 'Admin MI', telpon: '+6281234567891', email: 'miadmin@minnatulhuda.com', password: 'miadmin', uniquecode: 'ADM002', akses: '["mi"]', createdAt: nowIso() },
  { id: 3, idAccount: 'MHAC-AD-003', nama: 'Admin MTs', telpon: '+6281234567892', email: 'mtsadmin@minnatulhuda.com', password: 'mtsadmin', uniquecode: 'ADM003', akses: '["mts"]', createdAt: nowIso() },
  { id: 4, idAccount: 'MHAC-AD-004', nama: 'Admin SMP BP', telpon: '+6281234567893', email: 'smpbpadmin@minnatulhuda.com', password: 'smpbpadmin', uniquecode: 'ADM004', akses: '["smpbp"]', createdAt: nowIso() },
  { id: 5, idAccount: 'MHAC-AD-005', nama: 'Admin MA', telpon: '+6281234567894', email: 'maadmin@minnatulhuda.com', password: 'maadmin', uniquecode: 'ADM005', akses: '["ma"]', createdAt: nowIso() },
  { id: 6, idAccount: 'MHAC-AD-006', nama: 'Admin SMK', telpon: '+6281234567895', email: 'smkadmin@minnatulhuda.com', password: 'smkadmin', uniquecode: 'ADM006', akses: '["smk"]', createdAt: nowIso() },
];

const guruStore: AccountRow[] = [
  { id: 1, idAccount: 'MHAC-GR-001', nama: 'Teacher Utama', telpon: '+628111222333', email: 'guru@minnatulhuda.com', password: 'guru123', uniquecode: 'NIP001', createdAt: nowIso() },
];

const waliStore: AccountRow[] = [
  { id: 1, idAccount: 'MHAC-WS-001', nama: 'Ahmad Wali', telpon: '+6281987654321', email: 'wali@example.com', password: 'wali123', uniquecode: 'NISN001', createdAt: nowIso() },
];

const siswaStore: SiswaRow[] = [
  { id: 1, jenjang: 'mi', jurusan: '-', nisn: '0011223344', kip: 'KIP-001', asal_sekolah: 'RA Al-Hidayah', nama: 'Aisyah Putri', tempat_lahir: 'Purwakarta', tanggal_lahir: '2016-03-10', nama_ayah: 'Ahmad Rizal', status_ayah: 'Hidup', pekerjaan_ayah: 'PNS', penghasilan_ayah: '2jt - 5jt', nama_ibu: 'Siti Maryam', status_ibu: 'Hidup', pekerjaan_ibu: 'PNS', penghasilan_ibu: '2jt - 5jt', telepon: '081234567891', telepon2: '', email: 'aisyah@example.com', provinsi: 'Jawa Barat', kota: 'Purwakarta', kecamatan: 'Plered', desa: 'Plered', rt: 1, rw: 1, alamat_detail: 'Jl. Raya Plered No. 5', didaftarkan: nowIso(), status: 'diterima', diterima_pada: null },
  { id: 2, jenjang: 'mts', jurusan: '-', nisn: '0123456789', kip: 'KIP-123', asal_sekolah: 'MI Al-Falah', nama: 'Budi Santoso', tempat_lahir: 'Jakarta', tanggal_lahir: '2010-05-12', nama_ayah: 'Agus Santoso', status_ayah: 'Hidup', pekerjaan_ayah: 'Karyawan Swasta', penghasilan_ayah: '2jt - 5jt', nama_ibu: 'Siti Rahma', status_ibu: 'Hidup', pekerjaan_ibu: 'Ibu Rumah Tangga', penghasilan_ibu: '< 1jt', telepon: '081234567890', telepon2: '', email: 'budi@example.com', provinsi: 'Jawa Barat', kota: 'Bandung', kecamatan: 'Coblong', desa: 'Dago', rt: 1, rw: 2, alamat_detail: 'Jl. Dago Asri No. 10', didaftarkan: nowIso(), status: 'pendaftar', diterima_pada: null },
  { id: 3, jenjang: 'smpbp', jurusan: '-', nisn: '9876543210', kip: 'KIP-456', asal_sekolah: 'SDN 2 Maju', nama: 'Andi Firmansyah', tempat_lahir: 'Bandung', tanggal_lahir: '2008-08-17', nama_ayah: 'Rudi Firmansyah', status_ayah: 'Hidup', pekerjaan_ayah: 'Wiraswasta', penghasilan_ayah: '2jt - 5jt', nama_ibu: 'Rina Wati', status_ibu: 'Hidup', pekerjaan_ibu: 'Guru', penghasilan_ibu: '2jt - 5jt', telepon: '081298765432', telepon2: '', email: 'andi@example.com', provinsi: 'Jawa Barat', kota: 'Bandung', kecamatan: 'Cidadap', desa: 'Hegarmanah', rt: 3, rw: 4, alamat_detail: 'Jl. Hegarmanah No. 15', didaftarkan: nowIso(), status: 'diterima', diterima_pada: null },
  { id: 4, jenjang: 'smks it', jurusan: 'TKJ', nisn: '1122334455', kip: '', asal_sekolah: 'SMPN 3 Purwakarta', nama: 'Cici Lestari', tempat_lahir: 'Surabaya', tanggal_lahir: '2007-11-20', nama_ayah: 'Bambang', status_ayah: 'Wafat', pekerjaan_ayah: 'Lainnya', penghasilan_ayah: '-', nama_ibu: 'Susi', status_ibu: 'Hidup', pekerjaan_ibu: 'Pedagang', penghasilan_ibu: '1jt - 2jt', telepon: '081311223344', telepon2: '', email: 'cici@example.com', provinsi: 'Jawa Timur', kota: 'Surabaya', kecamatan: 'Gubeng', desa: 'Airlangga', rt: 5, rw: 6, alamat_detail: 'Jl. Airlangga No. 20', didaftarkan: nowIso(), status: 'pendaftar', diterima_pada: null },
  { id: 5, jenjang: 'ma', jurusan: 'IPA', nisn: '5566778899', kip: 'KIP-789', asal_sekolah: 'MTsN 1 Purwakarta', nama: 'Dedi Kurniawan', tempat_lahir: 'Makassar', tanggal_lahir: '2008-02-28', nama_ayah: 'Hasan', status_ayah: 'Hidup', pekerjaan_ayah: 'Petani', penghasilan_ayah: '< 1jt', nama_ibu: 'Fatimah', status_ibu: 'Hidup', pekerjaan_ibu: 'Ibu Rumah Tangga', penghasilan_ibu: '< 1jt', telepon: '081455667788', telepon2: '081455667789', email: 'dedi@example.com', provinsi: 'Sulawesi Selatan', kota: 'Makassar', kecamatan: 'Ujung Pandang', desa: 'Maloku', rt: 7, rw: 8, alamat_detail: 'Jl. Maloku No. 25', didaftarkan: nowIso(), status: 'diterima', diterima_pada: null },
];

let nextAdminId = 7;
let nextGuruId = 2;
let nextWaliId = 2;
let nextSiswaId = 6;

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.set('trust proxy', 1);
  app.use(
    cors({
      origin: true,
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Range', 'If-Range'],
      exposedHeaders: ['Content-Length', 'Content-Range', 'Accept-Ranges', 'Content-Type'],
    })
  );
  app.use(express.json());

  // Enforce canonical HTTPS + www host in production for minnatulhuda.com
  app.use((req, res, next) => {
    const host = (req.hostname || '').toLowerCase();
    const proto = String(req.headers['x-forwarded-proto'] || req.protocol).split(',')[0].trim();
    if (host === 'minnatulhuda.com' || (host === 'www.minnatulhuda.com' && proto === 'http')) {
      return res.redirect(301, `${CANONICAL_ORIGIN}${req.originalUrl}`);
    }
    next();
  });

  // API Routes
  app.get('/api/accounts', (req, res) => {
    try {
      const result = [
        ...adminStore.map(a => ({ ...a, sebagai: 'admin', akses: a.akses || '[]' })),
        ...guruStore.map(g => ({ ...g, sebagai: 'guru', akses: '[]' })),
        ...waliStore.map(w => ({ ...w, sebagai: 'wali', akses: '[]' })),
      ];
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/register', (req, res) => {
    try {
      const { sebagai, nama, telpon, email, password, uniquecode } = req.body;
      if (sebagai === 'admin') {
        const idAccount = `MHAC-AD-${Date.now()}`;
        adminStore.push({
          id: nextAdminId++,
          idAccount,
          nama: nama || '',
          telpon: telpon || '',
          email: email || '',
          password: password || '',
          uniquecode: uniquecode || '',
          akses: '["super"]',
          createdAt: nowIso(),
        });
      } else if (sebagai === 'employee' || sebagai === 'guru') {
        const idAccount = `MHAC-GR-${Date.now()}`;
        guruStore.push({
          id: nextGuruId++,
          idAccount,
          nama: nama || '',
          telpon: telpon || '',
          email: email || '',
          password: password || '',
          uniquecode: uniquecode || '',
          createdAt: nowIso(),
        });
      } else {
        const idAccount = `MHAC-WS-${Date.now()}`;
        waliStore.push({
          id: nextWaliId++,
          idAccount,
          nama: nama || '',
          telpon: telpon || '',
          email: email || '',
          password: password || '',
          uniquecode: uniquecode || '',
          createdAt: nowIso(),
        });
      }
      res.json({ success: true, message: "User registered" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/update', (req, res) => {
    try {
      const { id, tableName, nama, telpon, email, password } = req.body;
      if (!id || !tableName) throw new Error("ID and tableName required");

      const store =
        tableName === 'admin' ? adminStore :
        tableName === 'guru' ? guruStore :
        tableName === 'wali' ? waliStore : null;

      if (!store) throw new Error("Invalid tableName");

      const row = store.find(r => r.id === Number(id) || r.idAccount === String(id));
      if (!row) {
        return res.status(404).json({ error: "Account not found" });
      }
      row.nama = nama;
      row.telpon = telpon;
      row.email = email;
      row.password = password;
      res.json({ success: true, message: "Account updated" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/update', (req, res) => {
    try {
      const { id, nama, telpon, email, password, akses, uniquecode } = req.body;
      if (!id) throw new Error("ID required");
      let aksesStr = '[]';
      if (Array.isArray(akses)) aksesStr = JSON.stringify(akses);
      else if (typeof akses === 'string') aksesStr = akses;

      const row = adminStore.find(a => a.id === Number(id));
      if (row) {
        row.nama = nama || '';
        row.telpon = telpon || '';
        row.email = email || '';
        row.password = password || '';
        row.uniquecode = uniquecode || '-';
        row.akses = aksesStr;
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/create', (req, res) => {
    try {
      const { nama, telpon, email, password, akses, uniquecode } = req.body;
      let aksesStr = '[]';
      if (Array.isArray(akses)) aksesStr = JSON.stringify(akses);
      else if (typeof akses === 'string') aksesStr = akses;
      const idAccount = `MHAC-AD-${Date.now()}`;
      adminStore.push({
        id: nextAdminId++,
        idAccount,
        nama: nama || '',
        telpon: telpon || '',
        email: email || '',
        password: password || '',
        uniquecode: uniquecode || '-',
        akses: aksesStr,
        createdAt: nowIso(),
      });
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/delete', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) throw new Error("ID required");
      const idx = adminStore.findIndex(a => a.id === Number(id));
      if (idx !== -1) adminStore.splice(idx, 1);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/siswa', (req, res) => {
    try {
      const result = [...siswaStore].sort((a, b) =>
        (b.didaftarkan || '').localeCompare(a.didaftarkan || '')
      );
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/siswa/status', (req, res) => {
    try {
      const { id, status, diterima_pada } = req.body;
      if (!id) throw new Error("ID required");
      const row = siswaStore.find(s => s.id === Number(id));
      if (row) {
        row.status = status;
        row.diterima_pada = diterima_pada;
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/siswa/delete', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) throw new Error("ID required");
      const idx = siswaStore.findIndex(s => s.id === Number(id));
      if (idx !== -1) siswaStore.splice(idx, 1);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/register-siswa', (req, res) => {
    try {
      const p = req.body;
      siswaStore.push({
        id: nextSiswaId++,
        jenjang: p.jenjang || '',
        jurusan: p.jurusan || '',
        nisn: p.nisn || '',
        kip: p.kip || '',
        asal_sekolah: p.asalSekolah || p.asal_sekolah || '',
        nama: p.nama || '',
        tempat_lahir: p.tempatLahir || p.tempat_lahir || '',
        tanggal_lahir: p.tanggalLahir || p.tanggal_lahir || '',
        nama_ayah: p.namaAyah || p.nama_ayah || '',
        status_ayah: p.statusAyah || p.status_ayah || '',
        pekerjaan_ayah: p.pekerjaanAyah || p.pekerjaan_ayah || '',
        penghasilan_ayah: p.penghasilanAyah || p.penghasilan_ayah || '',
        nama_ibu: p.namaIbu || p.nama_ibu || '',
        status_ibu: p.statusIbu || p.status_ibu || '',
        pekerjaan_ibu: p.pekerjaanIbu || p.pekerjaan_ibu || '',
        penghasilan_ibu: p.penghasilanIbu || p.penghasilan_ibu || '',
        telepon: p.telepon || '',
        telepon2: p.telepon2 || '',
        email: p.email || '',
        provinsi: p.provinsi || '',
        kota: p.kota || '',
        kecamatan: p.kecamatan || '',
        desa: p.desa || '',
        rt: Number(p.rt) || 0,
        rw: Number(p.rw) || 0,
        alamat_detail: p.alamatDetail || p.alamat_detail || '',
        didaftarkan: p.didaftarkan || nowIso(),
        status: p.status || 'pendaftar',
        diterima_pada: p.diterima_pada || null,
      });
      res.json({ success: true, message: "Siswa registered" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/update-siswa', (req, res) => {
    try {
      const p = req.body;
      if (!p.id) throw new Error("ID (rowid) required");
      const row = siswaStore.find(s => s.id === Number(p.id));
      if (row) {
        row.jenjang = p.jenjang || '';
        row.jurusan = p.jurusan || '';
        row.nisn = p.nisn || '';
        row.kip = p.kip || '';
        row.asal_sekolah = p.asalSekolah || p.asal_sekolah || '';
        row.nama = p.nama || '';
        row.tempat_lahir = p.tempatLahir || p.tempat_lahir || '';
        row.tanggal_lahir = p.tanggalLahir || p.tanggal_lahir || '';
        row.nama_ayah = p.namaAyah || p.nama_ayah || '';
        row.status_ayah = p.statusAyah || p.status_ayah || '';
        row.pekerjaan_ayah = p.pekerjaanAyah || p.pekerjaan_ayah || '';
        row.penghasilan_ayah = p.penghasilanAyah || p.penghasilan_ayah || '';
        row.nama_ibu = p.namaIbu || p.nama_ibu || '';
        row.status_ibu = p.statusIbu || p.status_ibu || '';
        row.pekerjaan_ibu = p.pekerjaanIbu || p.pekerjaan_ibu || '';
        row.penghasilan_ibu = p.penghasilanIbu || p.penghasilan_ibu || '';
        row.telepon = p.telepon || '';
        row.telepon2 = p.telepon2 || '';
        row.email = p.email || '';
        row.provinsi = p.provinsi || '';
        row.kota = p.kota || '';
        row.kecamatan = p.kecamatan || '';
        row.desa = p.desa || '';
        row.rt = Number(p.rt) || 0;
        row.rw = Number(p.rw) || 0;
        row.alamat_detail = p.alamatDetail || p.alamat_detail || '';
      }
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Server-side Gemini API proxy route
  app.post('/api/gemini', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      }
      const { message, history = [], systemInstruction = '' } = req.body || {};
      const ai = new GoogleGenAI({ apiKey });
      const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
        history,
      });
      const response = await chat.sendMessage({ message: message || '' });
      res.json({ text: response.text || '' });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Gemini request failed' });
    }
  });

  // Batched, cached, rate-limited auto-translation endpoint
  const ipTranslateLimiters = new Map<string, SlidingWindowRateLimiter>();
  app.post('/api/translate', async (req, res) => {
    try {
      const targetLang = req.body?.targetLang;
      const texts = req.body?.texts;
      if (targetLang !== 'en' && targetLang !== 'ar') {
        return res.status(400).json({ error: 'Invalid targetLang (expected "en" or "ar")' });
      }
      if (!Array.isArray(texts) || texts.length === 0) {
        return res.status(400).json({ error: 'texts must be a non-empty string array' });
      }

      const clientIp = req.ip || 'unknown';
      let ipLimiter = ipTranslateLimiters.get(clientIp);
      if (!ipLimiter) {
        ipLimiter = new SlidingWindowRateLimiter({ maxRequestsPerMinute: 12, maxCharsPerDay: 40_000 });
        ipTranslateLimiters.set(clientIp, ipLimiter);
        if (ipTranslateLimiters.size > 1000) {
          const oldestIp = ipTranslateLimiters.keys().next().value;
          if (oldestIp) ipTranslateLimiters.delete(oldestIp);
        }
      }

      const sanitized = texts
        .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
        .slice(0, 60)
        .map((t) => t.trim().slice(0, 1200));

      const charVolume = sanitized.reduce((acc, s) => acc + s.length, 0);
      if (!ipLimiter.record(charVolume)) {
        return res.status(429).json({
          error: 'Translation rate limit exceeded. Please wait briefly before retrying.',
        });
      }

      const result = await translateTextsServer(sanitized, targetLang);
      return res.json(result);
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Translation failed' });
    }
  });

  // Protected, CORS-enabled HTTP 206 byte-range video streaming proxy (hides upstream source URLs)
  app.options('/api/media/stream/:key', (req, res) => {
    applyMediaCorsHeaders(req, res);
    res.status(204).end();
  });
  app.get('/api/media/stream/:key', (req, res) => {
    void handleMediaStream(req, res);
  });
  app.head('/api/media/stream/:key', (req, res) => {
    void handleMediaStream(req, res);
  });

  // Serve static images with CORS + aggressive browser caching so scrolling/revisits never re-download
  const publicGambarPath = path.join(process.cwd(), 'public', 'gambar');
  app.options('/gambar/*', (req, res) => {
    applyMediaCorsHeaders(req, res);
    res.status(204).end();
  });
  app.use('/gambar', express.static(publicGambarPath, {
    maxAge: '7d',
    etag: true,
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  }));

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const distIndexPath = path.join(distPath, 'index.html');
    const baseIndexHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : '';

    app.use('/assets', express.static(path.join(distPath, 'assets'), {
      maxAge: '1y',
      immutable: true,
    }));
    app.use(express.static(distPath, {
      maxAge: '1d',
      etag: true,
      index: false,
    }));
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (baseIndexHtml) {
        return res.send(injectRouteMeta(baseIndexHtml, req.path));
      }
      res.sendFile(distIndexPath);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
