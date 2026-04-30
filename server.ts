import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // Initialize DB
  const db = new Database('database.sqlite');
  
  // Create tables based on SQL schema if they don't exist
  if (!fs.existsSync('.db_initialized')) {
    try {
      const siswaSql = fs.readFileSync(path.join(process.cwd(), 'public/sql/siswa.sql'), 'utf-8');
      const adminSql = fs.readFileSync(path.join(process.cwd(), 'public/sql/admin.sql'), 'utf-8');
      const guruSql = fs.readFileSync(path.join(process.cwd(), 'public/sql/guru.sql'), 'utf-8');
      const waliSql = fs.readFileSync(path.join(process.cwd(), 'public/sql/wali.sql'), 'utf-8');
      
      db.exec(siswaSql);
      db.exec(adminSql);
      db.exec(guruSql);
      db.exec(waliSql);
      fs.writeFileSync('.db_initialized', 'true');
      console.log("Database initialized with seed data!");
    } catch (err) {
      console.error("Error initializing DB:", err);
    }
  }

  // API Routes
  app.get('/api/accounts', (req, res) => {
    try {
      const query = `
        SELECT id, idAccount, 'admin' as sebagai, nama, telpon, email, password, uniquecode, akses, createdAt FROM admin
        UNION ALL
        SELECT id, idAccount, 'guru' as sebagai, nama, telpon, email, password, uniquecode, '[]' as akses, createdAt FROM guru
        UNION ALL
        SELECT id, idAccount, 'wali' as sebagai, nama, telpon, email, password, uniquecode, '[]' as akses, createdAt FROM wali
      `;
      const result = db.prepare(query).all();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/register', (req, res) => {
    try {
      const { sebagai, nama, telpon, email, password, uniquecode } = req.body;
      let idAccount = '';
      let tableName = '';
      if (sebagai === 'admin') {
        idAccount = `MHAC-AD-${Date.now()}`;
        tableName = 'admin';
      } else if (sebagai === 'employee' || sebagai === 'guru') {
        idAccount = `MHAC-GR-${Date.now()}`;
        tableName = 'guru';
      } else {
        idAccount = `MHAC-WS-${Date.now()}`;
        tableName = 'wali';
      }

      const stmt = db.prepare(`
        INSERT INTO ${tableName} (idAccount, nama, telpon, email, password, uniquecode)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      stmt.run(idAccount, nama || '', telpon || '', email || '', password || '', uniquecode || '');
      res.json({ success: true, message: "User registered" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/account/update', (req, res) => {
    try {
      const { id, tableName, nama, telpon, email, password } = req.body;
      if (!id || !tableName) throw new Error("ID and tableName required");
      
      const stmt = db.prepare(`UPDATE ${tableName} SET nama = ?, telpon = ?, email = ?, password = ? WHERE id = ?`);
      stmt.run(nama, telpon, email, password, id);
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
      db.prepare(`UPDATE admin SET nama = ?, telpon = ?, email = ?, password = ?, uniquecode = ?, akses = ? WHERE id = ?`)
        .run(nama || '', telpon || '', email || '', password || '', uniquecode || '-', aksesStr, id);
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
      db.prepare(`INSERT INTO admin (idAccount, nama, telpon, email, password, uniquecode, akses) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(idAccount, nama || '', telpon || '', email || '', password || '', uniquecode || '-', aksesStr);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/admin/delete', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) throw new Error("ID required");
      db.prepare(`DELETE FROM admin WHERE id = ?`).run(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/siswa', (req, res) => {
    try {
      // In better-sqlite3, we can just select all.
      // If we need 'rowid as id', we must ensure we get rowid without overwriting.
      // But actually, we fixed the frontend to use 'fetch('/api/siswa')'.
      // If we SELECT rowid as id, but also id, better-sqlite3 handles it by keeping the first or last?
      // Best to select explicitly to avoid null overwriting
      const query = `
        SELECT rowid as id, jenjang, jurusan, nisn, kip, asal_sekolah, nama, tempat_lahir,
               tanggal_lahir, nama_ayah, status_ayah, pekerjaan_ayah, penghasilan_ayah,
               nama_ibu, status_ibu, pekerjaan_ibu, penghasilan_ibu, telepon, telepon2,
               email, provinsi, kota, kecamatan, desa, rt, rw, alamat_detail, didaftarkan,
               status, diterima_pada
        FROM siswa ORDER BY didaftarkan DESC`;
      const result = db.prepare(query).all();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/siswa/status', (req, res) => {
    try {
      const { id, status, diterima_pada } = req.body;
      if (!id) throw new Error("ID required");
      const stmt = db.prepare(`UPDATE siswa SET status = ?, diterima_pada = ? WHERE rowid = ?`);
      stmt.run(status, diterima_pada, id);
      res.json({ success: true });
    } catch (err: any) {
      // console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/siswa/delete', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) throw new Error("ID required");
      db.prepare(`DELETE FROM siswa WHERE rowid = ?`).run(id);
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/register-siswa', (req, res) => {
    try {
      const p = req.body;
      const stmt = db.prepare(`
        INSERT INTO siswa (
          jenjang, jurusan, nisn, kip, asal_sekolah, nama, tempat_lahir,
          tanggal_lahir, nama_ayah, status_ayah, pekerjaan_ayah, penghasilan_ayah,
          nama_ibu, status_ibu, pekerjaan_ibu, penghasilan_ibu, telepon, telepon2,
          email, provinsi, kota, kecamatan, desa, rt, rw, alamat_detail,
          didaftarkan, status, diterima_pada
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const didaftarkan = p.didaftarkan || new Date().toISOString();
      const status = p.status || 'pendaftar';
      const diterima_pada = p.diterima_pada || null;

      stmt.run(
          p.jenjang || '', p.jurusan || '', p.nisn || '', p.kip || '', p.asalSekolah || p.asal_sekolah || '', p.nama || '', p.tempatLahir || p.tempat_lahir || '',
          p.tanggalLahir || p.tanggal_lahir || '', p.namaAyah || p.nama_ayah || '', p.statusAyah || p.status_ayah || '', p.pekerjaanAyah || p.pekerjaan_ayah || '', p.penghasilanAyah || p.penghasilan_ayah || '',
          p.namaIbu || p.nama_ibu || '', p.statusIbu || p.status_ibu || '', p.pekerjaanIbu || p.pekerjaan_ibu || '', p.penghasilanIbu || p.penghasilan_ibu || '', p.telepon || '', p.telepon2 || '',
          p.email || '', p.provinsi || '', p.kota || '', p.kecamatan || '', p.desa || '', p.rt || 0, p.rw || 0, p.alamatDetail || p.alamat_detail || '',
          didaftarkan, status, diterima_pada
      );
      res.json({ success: true, message: "Siswa registered" });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/update-siswa', (req, res) => {
    try {
      const p = req.body;
      if (!p.id) throw new Error("ID (rowid) required");
      const stmt = db.prepare(`
        UPDATE siswa SET 
          jenjang = ?, jurusan = ?, nisn = ?, kip = ?, asal_sekolah = ?, nama = ?, tempat_lahir = ?,
          tanggal_lahir = ?, nama_ayah = ?, status_ayah = ?, pekerjaan_ayah = ?, penghasilan_ayah = ?,
          nama_ibu = ?, status_ibu = ?, pekerjaan_ibu = ?, penghasilan_ibu = ?, telepon = ?, telepon2 = ?,
          email = ?, provinsi = ?, kota = ?, kecamatan = ?, desa = ?, rt = ?, rw = ?, alamat_detail = ?
        WHERE rowid = ?
      `);
      stmt.run(
          p.jenjang || '', p.jurusan || '', p.nisn || '', p.kip || '', p.asalSekolah || p.asal_sekolah || '', p.nama || '', p.tempatLahir || p.tempat_lahir || '',
          p.tanggalLahir || p.tanggal_lahir || '', p.namaAyah || p.nama_ayah || '', p.statusAyah || p.status_ayah || '', p.pekerjaanAyah || p.pekerjaan_ayah || '', p.penghasilanAyah || p.penghasilan_ayah || '',
          p.namaIbu || p.nama_ibu || '', p.statusIbu || p.status_ibu || '', p.pekerjaanIbu || p.pekerjaan_ibu || '', p.penghasilanIbu || p.penghasilan_ibu || '', p.telepon || '', p.telepon2 || '',
          p.email || '', p.provinsi || '', p.kota || '', p.kecamatan || '', p.desa || '', p.rt || 0, p.rw || 0, p.alamatDetail || p.alamat_detail || '',
          p.id
      );
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
