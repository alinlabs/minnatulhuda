import http from 'http';

const req = http.request({
  hostname: 'localhost',
  port: 3000,
  path: '/api/update-siswa',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  }
}, (res) => {
  let data = '';
  res.on('data', d => data += d);
  res.on('end', () => console.log('Status code:', res.statusCode, 'Body:', data));
});

req.on('error', console.error);
req.write(JSON.stringify({ 
  id: 1,
  nama: 'Test', 
  telepon: '123',
  jenis_kelamin: 'L',
  nisn: '1111111'
}));
req.end();
