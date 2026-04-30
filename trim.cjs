const fs = require('fs');
let data = fs.readFileSync('src/pages/admin/AdminPesertaDidik.tsx', 'utf8');

const regex = /<div className="relative bg-white dark:bg-slate-900 w-full mb-10 max-w-2xl[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/;
const match = data.match(regex);
if (match) {
    data = data.replace(match[0], '');
    console.log('Removed modal');
}

data = data.replace(/const \[isModalOpen, setIsModalOpen\] = useState\(false\);\n?/g, '');
fs.writeFileSync('src/pages/admin/AdminPesertaDidik.tsx', data);
