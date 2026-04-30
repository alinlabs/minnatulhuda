const fs = require('fs');

const files = [
  'src/pages/admin/AdminPesertaDidik.tsx',
  'src/pages/admin/AdminKeuangan.tsx',
  'src/pages/admin/AdminKepegawaian.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Skip if already imported logo
  if (content.includes('logoBase64')) return;

  // Add import
  content = content.replace(
    /import \{ ([^\}]+) \} from 'react-router-dom';/,
    "import { $1 } from 'react-router-dom';\nimport { logoBase64 } from '../../utils/logoBase64';"
  );
  // fallback if react-router-dom not found (maybe AdminPesertaDidik doesn't have it on top)
  if(!content.includes("import { logoBase64 }")) {
      content = content.replace(
        /import React[\s\S]*?;/,
        "$& \nimport { logoBase64 } from '../../utils/logoBase64';"
      );
  }

  const replacement = `doc.addImage(logoBase64, 'PNG', 40, 30, 40, 40);
    doc.setFontSize(22);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text("MINNATUL HUDA", 90, 50);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text("Sistem Informasi Akademik & Administrasi", 90, 65);
    doc.text("Dokumen di-generate secara otomatis", 90, 80);`;

  // Update generateDetailedPDF
  content = content.replace(
    /doc\.setFontSize\(22\);\s*doc\.setTextColor\(\.\.\.primaryColor\);\s*doc\.setFont\('helvetica', 'bold'\);\s*doc\.text\("MINNATUL HUDA", 40, 50\);\s*doc\.setFontSize\(10\);\s*doc\.setTextColor\(100\);\s*doc\.setFont\('helvetica', 'normal'\);\s*doc\.text\("Sistem Informasi Akademik & Administrasi", 40, 65\);\s*doc\.text\("Dokumen di-generate secara otomatis", 40, 80\);/g,
    replacement
  );

  fs.writeFileSync(file, content);
  console.log("Patched", file);
});
