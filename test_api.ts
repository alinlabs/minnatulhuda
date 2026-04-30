import 'dotenv/config';
import http from 'http';

const updateReq = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/siswa/status',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  }
}, (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => console.log('Status code:', res.statusCode, 'Body:', data));
});

updateReq.on('error', console.error);
updateReq.write(JSON.stringify({ id: 1, status: 'pendaftar', diterima_pada: null }));
updateReq.end();
