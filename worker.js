export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, PATCH',
      'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, X-Requested-With',
      'Access-Control-Max-Age': '86400'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);

    if (url.pathname === '/api/accounts' && request.method === 'GET') {
      try {
        const query = `
          SELECT id, idAccount, 'admin' as sebagai, nama, telpon, email, password, uniquecode, akses, createdAt FROM admin
          UNION ALL
          SELECT id, idAccount, 'guru' as sebagai, nama, telpon, email, password, uniquecode, '[]' as akses, createdAt FROM guru
          UNION ALL
          SELECT id, idAccount, 'wali' as sebagai, nama, telpon, email, password, uniquecode, '[]' as akses, createdAt FROM wali
        `;
        const result = await env.data.prepare(query).all();
        // Return array of objects for the frontend to find the match
        // The frontend expects the JSON response to have an array directly or inside data
        return new Response(JSON.stringify(result.results || []), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/register' && request.method === 'POST') {
      try {
        const payload = await request.json();
        const { sebagai, nama, telpon, email, password, uniquecode } = payload;
        
        let idAccount = '';
        let tableName = '';
        if (sebagai === 'admin') {
          idAccount = `MHAC-AD-${Date.now()}`;
          tableName = 'admin';
        } else if (sebagai === 'employee' || sebagai === 'guru') {
          idAccount = `MHAC-GR-${Date.now()}`;
          tableName = 'guru';
        } else {
          // Default to wali/parrent
          idAccount = `MHAC-WS-${Date.now()}`;
          tableName = 'wali';
        }

        const stmt = env.data.prepare(`
          INSERT INTO ${tableName} (idAccount, nama, telpon, email, password, uniquecode)
          VALUES (?, ?, ?, ?, ?, ?)
        `);

        await stmt.bind(idAccount, nama || '', telpon || '', email || '', password || '', uniquecode || '').run();

        return new Response(JSON.stringify({ success: true, message: "User registered" }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/account/update' && request.method === 'POST') {
      try {
        const payload = await request.json();
        const { id, tableName, nama, telpon, email, password } = payload;
        
        if (!id || !tableName) throw new Error("ID and tableName required");

        const stmt = env.data.prepare(`
          UPDATE ${tableName} SET nama = ?, telpon = ?, email = ?, password = ? WHERE id = ?
        `);
        
        await stmt.bind(nama, telpon, email, password, id).run();

        return new Response(JSON.stringify({ success: true, message: "Account updated" }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/admin/update' && request.method === 'POST') {
      try {
        const p = await request.json();
        const { id, nama, telpon, email, password, akses, uniquecode } = p;
        if (!id) throw new Error("ID required");
        let aksesStr = '[]';
        if (Array.isArray(akses)) aksesStr = JSON.stringify(akses);
        else if (typeof akses === 'string') aksesStr = akses;
        await env.data.prepare(`UPDATE admin SET nama = ?, telpon = ?, email = ?, password = ?, uniquecode = ?, akses = ? WHERE id = ?`)
          .bind(nama || '', telpon || '', email || '', password || '', uniquecode || '-', aksesStr, id).run();
        return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    if (url.pathname === '/api/admin/create' && request.method === 'POST') {
      try {
        const p = await request.json();
        const { nama, telpon, email, password, akses, uniquecode } = p;
        let aksesStr = '[]';
        if (Array.isArray(akses)) aksesStr = JSON.stringify(akses);
        else if (typeof akses === 'string') aksesStr = akses;
        const idAccount = `MHAC-AD-${Date.now()}`;
        await env.data.prepare(`INSERT INTO admin (idAccount, nama, telpon, email, password, uniquecode, akses) VALUES (?, ?, ?, ?, ?, ?, ?)`)
          .bind(idAccount, nama || '', telpon || '', email || '', password || '', uniquecode || '-', aksesStr).run();
        return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    if (url.pathname === '/api/admin/delete' && request.method === 'POST') {
      try {
        const { id } = await request.json();
        if (!id) throw new Error("ID required");
        await env.data.prepare(`DELETE FROM admin WHERE id = ?`).bind(id).run();
        return new Response(JSON.stringify({ success: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      }
    }

    if (url.pathname === '/api/siswa' && request.method === 'GET') {
      try {
        const query = `SELECT rowid as id, * FROM siswa ORDER BY didaftarkan DESC`;
        const result = await env.data.prepare(query).all();
        return new Response(JSON.stringify(result.results || []), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/siswa/status' && request.method === 'POST') {
      try {
        const p = await request.json();
        const { id, status, diterima_pada } = p;
        if (!id) throw new Error("ID required");

        const stmt = env.data.prepare(`
          UPDATE siswa SET status = ?, diterima_pada = ? WHERE rowid = ?
        `);
        await stmt.bind(status, diterima_pada, id).run();

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/siswa/delete' && request.method === 'POST') {
      try {
        const p = await request.json();
        const { id } = p;
        if (!id) throw new Error("ID required");

        const stmt = env.data.prepare(`
          DELETE FROM siswa WHERE rowid = ?
        `);
        await stmt.bind(id).run();

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/register-siswa' && request.method === 'POST') {
      try {
        const p = await request.json();
        
        const stmt = env.data.prepare(`
          INSERT INTO siswa (
            jenjang, jurusan, nisn, kip, asal_sekolah, nama, tempat_lahir,
            tanggal_lahir, nama_ayah, status_ayah, pekerjaan_ayah, penghasilan_ayah,
            nama_ibu, status_ibu, pekerjaan_ibu, penghasilan_ibu, telepon, telepon2,
            email, provinsi, kota, kecamatan, desa, rt, rw, alamat_detail,
            didaftarkan, status, diterima_pada
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        // If not provided in payload, default in worker
        const didaftarkan = p.didaftarkan || new Date().toISOString();
        const status = p.status || 'pendaftar';
        const diterima_pada = p.diterima_pada || null;

        await stmt.bind(
            p.jenjang || '', p.jurusan || '', p.nisn || '', p.kip || '', p.asalSekolah || p.asal_sekolah || '', p.nama || '', p.tempatLahir || p.tempat_lahir || '',
            p.tanggalLahir || p.tanggal_lahir || '', p.namaAyah || p.nama_ayah || '', p.statusAyah || p.status_ayah || '', p.pekerjaanAyah || p.pekerjaan_ayah || '', p.penghasilanAyah || p.penghasilan_ayah || '',
            p.namaIbu || p.nama_ibu || '', p.statusIbu || p.status_ibu || '', p.pekerjaanIbu || p.pekerjaan_ibu || '', p.penghasilanIbu || p.penghasilan_ibu || '', p.telepon || '', p.telepon2 || '',
            p.email || '', p.provinsi || '', p.kota || '', p.kecamatan || '', p.desa || '', p.rt || 0, p.rw || 0, p.alamatDetail || p.alamat_detail || '',
            didaftarkan, status, diterima_pada
        ).run();

        return new Response(JSON.stringify({ success: true, message: "Siswa registered" }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (url.pathname === '/api/update-siswa' && request.method === 'POST') {
      try {
        const p = await request.json();
        if (!p.id) throw new Error("ID (rowid) required");
        
        const stmt = env.data.prepare(`
          UPDATE siswa SET 
            jenjang = ?, jurusan = ?, nisn = ?, kip = ?, asal_sekolah = ?, nama = ?, tempat_lahir = ?,
            tanggal_lahir = ?, nama_ayah = ?, status_ayah = ?, pekerjaan_ayah = ?, penghasilan_ayah = ?,
            nama_ibu = ?, status_ibu = ?, pekerjaan_ibu = ?, penghasilan_ibu = ?, telepon = ?, telepon2 = ?,
            email = ?, provinsi = ?, kota = ?, kecamatan = ?, desa = ?, rt = ?, rw = ?, alamat_detail = ?
          WHERE rowid = ?
        `);

        await stmt.bind(
            p.jenjang || '', p.jurusan || '', p.nisn || '', p.kip || '', p.asalSekolah || p.asal_sekolah || '', p.nama || '', p.tempatLahir || p.tempat_lahir || '',
            p.tanggalLahir || p.tanggal_lahir || '', p.namaAyah || p.nama_ayah || '', p.statusAyah || p.status_ayah || '', p.pekerjaanAyah || p.pekerjaan_ayah || '', p.penghasilanAyah || p.penghasilan_ayah || '',
            p.namaIbu || p.nama_ibu || '', p.statusIbu || p.status_ibu || '', p.pekerjaanIbu || p.pekerjaan_ibu || '', p.penghasilanIbu || p.penghasilan_ibu || '', p.telepon || '', p.telepon2 || '',
            p.email || '', p.provinsi || '', p.kota || '', p.kecamatan || '', p.desa || '', p.rt || 0, p.rw || 0, p.alamatDetail || p.alamat_detail || '',
            p.id
        ).run();

        return new Response(JSON.stringify({ success: true, message: "Siswa updated" }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Default response
    return new Response(JSON.stringify({ message: "Cloudflare D1 Worker OK" }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
};
