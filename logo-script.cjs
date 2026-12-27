const fs = require('fs');
const img = fs.readFileSync('public/gambar/logo.png');
const base64 = 'data:image/png;base64,' + img.toString('base64');
fs.writeFileSync('src/utils/logoBase64.ts', `export const logoBase64 = "${base64}";`);
console.log('Done!');
