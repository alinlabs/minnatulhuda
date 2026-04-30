import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import { logoBase64 } from '../../utils/logoBase64';
import { Key, Plus, MoreVertical, Edit2, Trash2, X, Save, Eye, EyeOff, FileJson, FileText, FileDown, ArrowLeft } from 'lucide-react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import autoTable from 'jspdf-autotable';

export const AdminKepegawaian: React.FC<{ user?: any }> = ({ user }) => {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal & Form State
    const [editingAdmin, setEditingAdmin] = useState<any>(null);
  const [formData, setFormData] = useState({ id: '', nama: '', telpon: '', email: '', password: '', uniquecode: '', aksesStr: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState<Record<string, boolean>>({});

  // Menu State
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/accounts');
      const data = await res.json();
      if (Array.isArray(data)) {
        const adminAccounts = data.filter((acc: any) => acc.sebagai === 'admin');
        setAdmins(adminAccounts);
      }
    } catch (err) {
      console.error('Failed to fetch admins', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  if (user && user.akses && !user.akses.includes('super')) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in-up">
        <h2 className="text-2xl font-bold text-rose-500 mb-2">Akses Ditolak</h2>
        <p className="text-slate-500 max-w-md">Anda tidak memiliki izin untuk melihat halaman ini.</p>
      </div>
    );
  }

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(admins, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "admin_kepegawaian.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const exportCSV = () => {
    const csv = Papa.unparse(admins);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "admin_kepegawaian.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateDetailedPDF = (
    title: string, 
    columns: string[], 
    rows: any[][], 
    filename: string, 
    orientation: 'portrait' | 'landscape' = 'portrait'
  ) => {
    const doc = new jsPDF(orientation, 'pt', 'a4');
    const pageWidth = doc.internal.pageSize.width;
    
    const primaryColor: [number, number, number] = [5, 150, 105];
    
    doc.addImage(logoBase64, 'PNG', 40, 30, 40, 40);
    doc.setFontSize(22);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text("MINNATUL HUDA", 90, 50);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text("Sistem Informasi Akademik & Administrasi", 90, 65);
    doc.text("Dokumen di-generate secara otomatis", 90, 80);
  
    doc.setFontSize(16);
    doc.setTextColor(40);
    doc.setFont('helvetica', 'bold');
    doc.text(title, pageWidth / 2, 110, { align: 'center' });
  
    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 130,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 5,
        lineColor: [230, 230, 230],
        lineWidth: 0.5,
        textColor: [60, 60, 60],
      },
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'center',
      },
      alternateRowStyles: {
        fillColor: [250, 250, 250]
      },
      margin: { top: 40, right: 40, bottom: 40, left: 40 },
      didDrawPage: (data: any) => {
        const str = 'Halaman ' + (doc as any).internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 20);
        doc.text(new Date().toLocaleString('id-ID'), pageWidth - data.settings.margin.right, doc.internal.pageSize.height - 20, { align: 'right' });
      }
    });
    doc.save(filename);
  };

  const exportPDF = () => {
    const tableColumn = ["Nama", "Email", "Telepon", "Kode Unik", "Akses"];
    const tableRows = admins.map(item => [
      item.nama || '-',
      item.email || '-',
      item.telpon || '-',
      item.uniquecode || '-',
      item.aksesStr || JSON.stringify(item.akses) || '[]'
    ]);

    generateDetailedPDF(
       "Data Admin Kepegawaian",
       tableColumn,
       tableRows,
       `Admin_Kepegawaian_${Date.now()}.pdf`,
       'landscape'
    );
  };

  const navigate = useNavigate();
  const location = useLocation();

  const isFormPage = location.pathname.includes('/form');
  const pathParts = location.pathname.split('/');
  const editId = pathParts[pathParts.length - 1] !== 'form' ? pathParts[pathParts.length - 1] : null;

  useEffect(() => {
    if (editId && admins.length > 0) {
      const admin = admins.find(a => a.id?.toString() === editId);
      if (admin) {
        setEditingAdmin(admin);
        let aksStr = '[]';
        try { aksStr = typeof admin.akses === 'string' ? admin.akses : JSON.stringify(admin.akses || []); } catch(e){}
        setFormData({
          id: admin.id, nama: admin.nama || '', telpon: admin.telpon || '', 
          email: admin.email || '', password: admin.password || '', uniquecode: admin.uniquecode || '',
          aksesStr: aksStr
        });
      }
    } else {
      setEditingAdmin(null);
      setFormData({ id: '', nama: '', telpon: '', email: '', password: '', uniquecode: '', aksesStr: '[]' });
    }
  }, [editId, admins, isFormPage]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let aksesObj = [];
      try { aksesObj = JSON.parse(formData.aksesStr); } catch(e){}

      const url = editingAdmin 
        ? '/api/admin/update'
        : '/api/admin/create';
        
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, akses: aksesObj })
      });
      if (res.ok) {
        navigate('/admin/kepegawaian');
        fetchAdmins();
      } else {
        alert('Gagal menyimpan data akun admin.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Yakin ingin menghapus admin ini?")) return;
    try {
      const res = await fetch('/api/admin/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        fetchAdmins();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const togglePassword = (id: string) => {
    setShowPassword(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (isFormPage) {
    return (
      <div className="flex flex-col animate-fade-in-up w-full h-full">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/admin/kepegawaian')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {editingAdmin ? 'Edit Admin' : 'Tambah Admin Baru'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Tambahkan atau edit data admin beserta hak aksesnya.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-7 mb-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="relative w-full">
              <input type="text" id="admin_nama" required value={formData.nama} onChange={e => setFormData({...formData, nama: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
              <label htmlFor="admin_nama" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nama Lengkap</label>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative w-full">
                <input type="text" id="admin_telpon" value={formData.telpon} onChange={e => setFormData({...formData, telpon: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                <label htmlFor="admin_telpon" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">No. Telpon</label>
              </div>
              <div className="relative w-full">
                <input type="email" id="admin_email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                <label htmlFor="admin_email" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Email</label>
              </div>
            </div>
            <div className="relative w-full">
              <input type="text" id="admin_password" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all font-mono" />
              <label htmlFor="admin_password" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Kata Sandi</label>
            </div>
            <div className="relative w-full">
              <input type="text" id="admin_uniquecode" value={formData.uniquecode} onChange={e => setFormData({...formData, uniquecode: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all font-mono" />
              <label htmlFor="admin_uniquecode" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Kode Unik / Otorisasi</label>
            </div>
            <div className="relative w-full">
              <textarea rows={3} id="admin_akses" value={formData.aksesStr} onChange={e => setFormData({...formData, aksesStr: e.target.value})} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all font-mono text-xs"></textarea>
              <label htmlFor="admin_akses" className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Akses Sistem (JSON Array)</label>
              <p className="mt-1 text-xs text-slate-500">Isi dengan array JSON valid, misalnya <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">["super"]</code> atau <code className="bg-slate-200 dark:bg-slate-800 px-1 rounded">["finance", "users"]</code>.</p>
            </div>

            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button" 
                onClick={() => navigate('/admin/kepegawaian')}
                className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
               >
                Batal
              </button>
              <button 
                type="submit" disabled={isSubmitting} 
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-medium text-sm hover:bg-emerald-700 transition-colors shadow-md flex items-center justify-center gap-2"
              >
                {isSubmitting ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div> : <><Save size={16} /> {editingAdmin ? 'Simpan Perubahan' : 'Tambah Admin'}</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col animate-fade-in-up w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Key color="#059669" /> Akses Admin
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Kelola kredensial dan hak akses admin sistem.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
           <button onClick={exportJSON} className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors">
              <FileJson size={16} /> JSON
           </button>
           <button onClick={exportCSV} className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors">
              <FileText size={16} /> CSV
           </button>
           <button onClick={exportPDF} className="px-3 py-2 text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-2 transition-colors">
              <FileDown size={16} /> PDF
           </button>
           <button 
             onClick={() => navigate('/admin/kepegawaian/form')} 
             className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg flex items-center gap-2 text-sm font-medium transition-colors shadow-sm"
           >
             <Plus size={16} /> <span className="hidden sm:inline">Tambah Admin</span>
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6 w-full flex-1 min-h-[400px]">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-emerald-500 animate-spin"></div>
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse whitespace-nowrap text-sm">
              <thead className="bg-slate-50/50 dark:bg-emerald-900/10 text-xs font-bold uppercase text-slate-500 dark:text-slate-400">
                <tr className="border-b border-slate-100 dark:border-emerald-900/30">
                  <th className="p-3 font-bold text-center w-12">No</th>
                  <th className="p-3 font-bold w-12 text-center">Aksi</th>
                  <th className="p-3 font-bold">Nama / No. HP</th>
                  <th className="p-3 font-bold">Email</th>
                  <th className="p-3 font-bold">Password</th>
                  <th className="p-3 font-bold">Kode Unik</th>
                  <th className="p-3 font-bold">Akses</th>
                  <th className="p-3 font-bold">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                {admins.map((admin, idx) => {
                  let parsedAkses = [];
                  try {
                    parsedAkses = admin.akses ? (typeof admin.akses === 'string' ? JSON.parse(admin.akses) : admin.akses) : [];
                  } catch(e) {}
                  const rowId = `row-${admin.id || idx}`;
                  const isPassVisible = !!showPassword[rowId];
                  return (
                    <tr key={rowId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm text-slate-700 dark:text-slate-300">
                      <td className="p-3 font-medium text-center">{idx + 1}</td>
                      <td className="p-3 text-center relative">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === rowId ? null : rowId); }}
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          <MoreVertical size={16} />
                        </button>
                        
                        {activeMenu === rowId && (
                          <div className="absolute left-10 top-2 mt-2 w-32 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-[99] py-1" onClick={(e) => e.stopPropagation()}>
                            <button onClick={() => { setActiveMenu(null); navigate('/admin/kepegawaian/form/'+admin.id); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                              <Edit2 size={14} /> Edit
                            </button>
                            {admin.id !== user?.id && (
                              <button onClick={() => { setActiveMenu(null); handleDelete(admin.id); }} className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2">
                                <Trash2 size={14} /> Hapus
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-100">{admin.nama || '-'}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{admin.telpon || '-'}</div>
                      </td>
                      <td className="p-3">{admin.email || '-'}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-xs select-all">
                            {isPassVisible ? (admin.password || '-') : '••••••••'}
                          </span>
                          <button onClick={() => togglePassword(rowId)} className="text-slate-400 hover:text-slate-600 transition-colors p-1">
                            {isPassVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </td>
                      <td className="p-3 font-mono text-xs">{admin.uniquecode || '-'}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1 max-w-[150px]">
                          {parsedAkses.length > 0 ? parsedAkses.map((a: string, i: number) => (
                            <span key={i} className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] rounded uppercase font-bold text-slate-600 dark:text-slate-400">
                              {a}
                            </span>
                          )) : (
                            <span className="text-slate-400 text-xs italic">-</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3 text-xs text-slate-500">
                        {admin.createdAt ? new Date(admin.createdAt).toLocaleDateString('id-ID') : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

