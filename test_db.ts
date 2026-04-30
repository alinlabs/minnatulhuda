import Database from 'better-sqlite3';
const db = new Database('database.sqlite');
try {
  const stmt = db.prepare(`UPDATE siswa SET status = ?, diterima_pada = ? WHERE rowid = ?`);
  stmt.run('diterima', '2023-01-01', 1);
  console.log('Success updating status');
} catch (e) {
  console.error('Error:', e.message);
}
