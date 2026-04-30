import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import { logoBase64 } from '../../utils/logoBase64';
import { Users, Search, Filter, Edit, Trash2, Eye, MoreVertical, ChevronUp, ChevronDown, Check, Download, FileJson, FileText, FileDown, Plus, X, Save, ArrowLeft } from 'lucide-react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Reusable Export Helper (Could be moved to utils, but keeping it here for now as requested)
const generateDetailedPDF = (
  title: string, 
  columns: string[], 
  rows: any[][], 
  filename: string, 
  orientation: 'portrait' | 'landscape' = 'landscape'
) => {
  const doc = new jsPDF(orientation, 'pt', 'a4');
  const pageWidth = doc.internal.pageSize.width;
  
  // Basic Styling
  const primaryColor: [number, number, number] = [5, 150, 105]; // emerald-600
  
  // Add Logo
  if (logoBase64) {
    doc.addImage(logoBase64, 'PNG', 40, 40, 40, 40);
  }

  doc.setFontSize(22);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  
  doc.text("MINNATUL HUDA", 90, 55);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont('helvetica', 'normal');
  doc.text("Sistem Informasi Akademik & Administrasi", 90, 70);
  doc.text("Dokumen di-generate secara otomatis", 90, 85);

  // Title
  doc.setFontSize(16);
  doc.setTextColor(40);
  doc.setFont('helvetica', 'bold');
  doc.text(title, pageWidth / 2, 120, { align: 'center' });

  // Add Table
  autoTable(doc, {
    head: [columns],
    body: rows,
    startY: 140,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 6,
      lineColor: [230, 230, 230],
      lineWidth: 0.5,
      textColor: [60, 60, 60],
      valign: 'middle',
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
      // Footer
      const str = 'Halaman ' + (doc as any).internal.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(str, data.settings.margin.left, doc.internal.pageSize.height - 20);
      doc.text(new Date().toLocaleString('id-ID'), pageWidth - data.settings.margin.right, doc.internal.pageSize.height - 20, { align: 'right' });
    }
  });

  doc.save(filename);
};

export const AdminPesertaDidik: React.FC<{ user?: any }> = ({ user }) => {
  const [siswa, setSiswa] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Filtering and Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>(null);

  // Action Menu State
  const [activeMenu, setActiveMenu] = useState<any>(null);
  const [activeStatusMenu, setActiveStatusMenu] = useState<any>(null);

  // Inline Status Edit State
  const [editingRowId, setEditingRowId] = useState<any>(null);
  const [tempStatus, setTempStatus] = useState<string>('');

  // Form State (for Full Page form)
  const isFormPage = location.pathname.includes('/form');
  const pathParts = location.pathname.split('/');
  const editId = pathParts[pathParts.length - 1] !== 'form' ? pathParts[pathParts.length - 1] : null;
  const editingData = editId ? siswa.find((s:any) => s.id?.toString() === editId || s.nisn?.toString() === editId) : null;

  useEffect(() => {
    fetchSiswa();
    
    // Click outside handler for menu
    const handleClickOutside = (event: MouseEvent) => {
      setActiveMenu(null);
      setActiveStatusMenu(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchSiswa = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/siswa');
      const data = await response.json();
      setSiswa(data);
    } catch (error) {
      console.error('Error fetching siswa:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const updateStatus = async (item: any, newStatus: string) => {
    const diterima_pada = newStatus === 'diterima' ? new Date().toISOString() : null;

    // Optimistic update locally
    setSiswa(prev => prev.map(s => {
      const isMatch = s === item || (s.nisn && s.nisn === item.nisn) || (s.id && s.id === item.id);
      return isMatch ? { ...s, status: newStatus, diterima_pada } : s;
    }));
    setActiveStatusMenu(null);
    setActiveMenu(null);
    setEditingRowId(null);
    
    try {
      const res = await fetch('/api/siswa/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, status: newStatus, diterima_pada })
      });
      
      let errorData = null;
      if (!res.ok) {
        try {
          const text = await res.text();
          console.error("Server 500 error body:", text);
          errorData = JSON.parse(text);
        } catch(e) {}
        throw new Error(`HTTP error! status: ${res.status}. Details: ${errorData?.error || 'unknown'}`);
      }
    } catch (err) {
      console.error("Error updating status:", err);
      // Revert on error
      fetchSiswa();
    }
  };

  const handleDelete = async (item: any) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data ini?")) return;
    
    setSiswa(prev => prev.filter(s => s !== item && s.nisn !== item.nisn && s.id !== item.id));
    setActiveMenu(null);

    try {
      const res = await fetch('/api/siswa/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id })
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    } catch (err) {
      console.error("Error deleting:", err);
      fetchSiswa();
    }
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", `peserta_didik_${Date.now()}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const exportCSV = () => {
    const csv = Papa.unparse(filteredData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `peserta_didik_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const tableColumn = ["Nama & NISN", "Pilihan & Asal Sekolah", "Data Orang Tua", "Kontak & Alamat", "Status"];
    const tableRows = filteredData.map((item, idx) => [
      `${item.nama || '-'}\nNISN: ${item.nisn || '-'}\nKIP: ${item.kip || '-'}`,
      `Jenjang: ${(item.jenjang || '-').toUpperCase()}\nJurusan: ${item.jurusan || '-'}\nAsal: ${item.asal_sekolah || '-'}`,
      `Ayah: ${item.nama_ayah || '-'} (${item.pekerjaan_ayah || '-'})\nIbu: ${item.nama_ibu || '-'} (${item.pekerjaan_ibu || '-'})`,
      `Telp: ${item.telepon || '-'}\nAlamat: ${item.alamat_detail || '-'} RT${item.rt || '-'}/RW${item.rw || '-'}, ${item.desa || '-'}, ${item.kecamatan || '-'}, ${item.kota || '-'}`,
      `Status: ${(item.status || 'PENDAFTAR').toUpperCase()}\nDaftar: ${new Date(item.didaftarkan).toLocaleDateString('id-ID')}`
    ]);

    generateDetailedPDF(
      "Laporan Data Peserta Didik", 
      tableColumn, 
      tableRows, 
      `Laporan_Peserta_Didik_${Date.now()}.pdf`,
      'landscape'
    );
  };

  const sortedData = React.useMemo(() => {
    let sortableItems = [...siswa];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        
        if (aVal === null || aVal === undefined) aVal = '';
        if (bVal === null || bVal === undefined) bVal = '';

        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();

        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortableItems;
  }, [siswa, sortConfig]);

  const filteredData = React.useMemo(() => {
    let result = sortedData;
    
    // Filter by admin access level if not super
    if (user && user.akses && !user.akses.includes('super')) {
       result = result.filter(item => {
           const itemJenjang = item.jenjang ? item.jenjang.toLowerCase() : '';
           return user.akses.includes(itemJenjang);
       });
    }

    if (!searchQuery) return result;
    const q = searchQuery.toLowerCase();
    return result.filter(item => {
      // Check every string/number value in the item
      return Object.values(item).some(val => 
        val !== null && val !== undefined && val.toString().toLowerCase().includes(q)
      );
    });
  }, [sortedData, searchQuery, user]);

  const SortableHeader = ({ label, sortKey }: { label: string, sortKey: string }) => {
    const isSorted = sortConfig?.key === sortKey;
    return (
      <th 
        className="p-3 font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors select-none group"
        onClick={() => handleSort(sortKey)}
      >
        <div className="flex items-center gap-1">
          {label}
          <div className="text-slate-400 dark:text-slate-500">
            {isSorted ? (
              sortConfig.direction === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
            ) : (
               <ChevronDown size={14} className="opacity-0 group-hover:opacity-50" />
            )}
          </div>
        </div>
      </th>
    );
  };

  if (isFormPage) {
     if (editId && !editingData && loading) {
       return <div className="p-8 text-center text-slate-500 flex-1">Memuat data...</div>;
     }
     return (
        <div className="flex flex-col animate-fade-in-up w-full h-[calc(100vh-140px)] bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 flex-1 overflow-hidden">
            <div className="flex justify-between items-center p-8 border-b border-slate-100 dark:border-slate-800 shrink-0">
               <div>
                   <button onClick={() => navigate('/admin/pesertadidik')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-600 mb-2 transition-colors font-medium">
                       <ArrowLeft size={16} /> Kembali ke Data Pokok
                   </button>
                   <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                     {editingData ? 'Edit Data Peserta Didik' : 'Tambah Data Pendaftaran Baru'}
                   </h3>
                   <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Lengkapi formulir di bawah ini dengan data yang valid.</p>
               </div>
            </div>
            
            <div className="p-6 overflow-y-auto w-full flex-1">
               <form 
                   onSubmit={async (e) => {
                     e.preventDefault();
                     const formData = new FormData(e.currentTarget);
                     const data = Object.fromEntries(formData.entries());
                     
                     if (editingData) {
                       // Optimistic local update
                       setSiswa(prev => prev.map(s => s.id === editingData.id || s.nisn === editingData.nisn ? { ...s, ...data } : s));
                       try {
                         const res = await fetch('/api/update-siswa', {
                           method: 'POST',
                           headers: { 'Content-Type': 'application/json' },
                           body: JSON.stringify({ id: editingData.id, ...data })
                         });
                         if (!res.ok) throw new Error("Update failed");
                         fetchSiswa(); // ensure syncing
                       } catch (err) {
                         console.error(err);
                         fetchSiswa(); // revert
                       }
                     } else {
                       const didaftarkan = new Date().toISOString();
                       setSiswa(prev => [{ id: Date.now(), didaftarkan, status: 'pendaftar', ...data }, ...prev]);
                       try {
                         const res = await fetch('/api/register-siswa', {
                           method: 'POST',
                           headers: { 'Content-Type': 'application/json' },
                           body: JSON.stringify({ didaftarkan, status: 'pendaftar', ...data })
                         });
                         if (!res.ok) throw new Error("Register failed");
                         fetchSiswa(); // ensure syncing to get actual rowid
                       } catch (err) {
                         console.error(err);
                         fetchSiswa(); // revert
                       }
                     }
                     navigate('/admin/pesertadidik');
                  }}
                  className="space-y-6 max-w-5xl mx-auto"
               >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* INFO PRIBADI */}
                    <div className="col-span-full border-b border-slate-100 dark:border-slate-800 pb-2">
                      <h4 className="font-bold text-base text-emerald-600 dark:text-emerald-500 flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">1</span>
                          Informasi Pribadi & Akademik
                      </h4>
                    </div>

                    <div className="relative w-full">
                       <input id="input-nama" name="nama" type="text" defaultValue={editingData?.nama || ''} required placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nama Lengkap Sesuai Ijazah</label>
                    </div>

                    <div className="relative w-full">
                       <select id="input-jenjang" name="jenjang" defaultValue={editingData?.jenjang || 'mts'} required className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all">
                         <option value="mts">MTs</option>
                         <option value="smp">SMP BP</option>
                         <option value="smk">SMK</option>
                         <option value="ma">MA</option>
                       </select>
                       <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Jenjang Tujuan</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-jurusan" name="jurusan" type="text" defaultValue={editingData?.jurusan || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Jurusan (opsional, untuk SMK)</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-nik" name="nik" type="text" defaultValue={editingData?.nik || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nomor Induk Kependudukan (NIK)</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-nisn" name="nisn" type="text" defaultValue={editingData?.nisn || ''} required placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">NISN Nasional Sesuai Dapodik</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-kip" name="kip" type="text" defaultValue={editingData?.kip || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nomor KIP (Opsional)</label>
                    </div>

                    <div className="relative w-full">
                       <select id="input-jenis_kelamin" name="jenis_kelamin" defaultValue={editingData?.jenis_kelamin || 'L'} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all">
                         <option value="L">Laki-laki</option>
                         <option value="P">Perempuan</option>
                       </select>
                       <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Jenis Kelamin</label>
                    </div>
                    
                    <div className="relative w-full">
                       <input id="input-tempat_lahir" name="tempat_lahir" type="text" defaultValue={editingData?.tempat_lahir || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Tempat Lahir</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-tanggal_lahir" name="tanggal_lahir" type="date" defaultValue={editingData?.tanggal_lahir ? editingData.tanggal_lahir.substring(0,10) : ''} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Tanggal Lahir</label>
                    </div>

                    {/* KONTAK & ASAL SEKOLAH */}
                    <div className="col-span-full border-b border-slate-100 dark:border-slate-800 pb-2 mt-4 mt-min">
                      <h4 className="font-bold text-base text-emerald-600 dark:text-emerald-500 flex items-center gap-2">
                           <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">2</span>
                           Kontak & Asal Sekolah
                      </h4>
                    </div>

                    <div className="relative w-full md:col-span-2">
                       <input id="input-asal_sekolah" name="asal_sekolah" type="text" defaultValue={editingData?.asal_sekolah || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Asal Sekolah Siswa</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-telepon" name="telepon" type="text" defaultValue={editingData?.telepon || ''} required placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">No. WhatsApp Utama</label>
                    </div>

                    <div className="relative w-full">
                       <input id="input-telepon2" name="telepon2" type="text" defaultValue={editingData?.telepon2 || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">No. Telp Alternatif (Opsional)</label>
                    </div>

                    <div className="relative w-full md:col-span-2">
                       <input id="input-email" name="email" type="email" defaultValue={editingData?.email || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Alamat Email Aktif</label>
                    </div>

                    {/* ORANG TUA */}
                    <div className="col-span-full border-b border-slate-100 dark:border-slate-800 pb-2 flex gap-4 mt-4">
                      <h4 className="font-bold text-base text-emerald-600 dark:text-emerald-500 flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">3</span>
                          Data Orang Tua / Wali
                      </h4>
                    </div>

                    <div className="flex flex-col gap-6 col-span-full md:col-span-1 lg:col-span-1 xl:col-span-1 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      <h5 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-2 border-b border-slate-200 dark:border-slate-700 pb-2">Identitas Ayah</h5>
                      <div className="relative w-full">
                         <input name="nama_ayah" type="text" defaultValue={editingData?.nama_ayah || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nama Lengkap Ayah</label>
                      </div>
                      <div className="relative w-full">
                         <select name="status_ayah" defaultValue={editingData?.status_ayah || 'masih hidup'} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm">
                           <option value="masih_hidup">Masih Hidup</option><option value="sudah_meninggal">Sudah Meninggal</option><option value="tidak_diketahui">Tidak Diketahui</option>
                         </select>
                         <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Status Kehidupan</label>
                      </div>
                      <div className="relative w-full">
                         <input name="pekerjaan_ayah" type="text" defaultValue={editingData?.pekerjaan_ayah || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Pekerjaan Saat Ini</label>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6 col-span-full md:col-span-1 lg:col-span-1 xl:col-span-1 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      <h5 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-2 border-b border-slate-200 dark:border-slate-700 pb-2">Identitas Ibu</h5>
                      <div className="relative w-full">
                         <input name="nama_ibu" type="text" defaultValue={editingData?.nama_ibu || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Nama Lengkap Ibu</label>
                      </div>
                      <div className="relative w-full">
                         <select name="status_ibu" defaultValue={editingData?.status_ibu || 'masih hidup'} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm">
                           <option value="masih_hidup">Masih Hidup</option><option value="sudah_meninggal">Sudah Meninggal</option><option value="tidak_diketahui">Tidak Diketahui</option>
                         </select>
                         <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Status Kehidupan</label>
                      </div>
                      <div className="relative w-full">
                         <input name="pekerjaan_ibu" type="text" defaultValue={editingData?.pekerjaan_ibu || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Pekerjaan Saat Ini</label>
                      </div>
                    </div>

                    <div className="flex flex-col gap-6 col-span-full md:col-span-2 lg:col-span-1 xl:col-span-1 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                      <h5 className="font-bold text-slate-700 dark:text-slate-300 text-sm mb-2 border-b border-slate-200 dark:border-slate-700 pb-2">Ekonomi</h5>
                      <div className="relative w-full">
                         <select name="penghasilan_ayah" defaultValue={editingData?.penghasilan_ayah || ''} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm">
                           <option value="">-- Pilih --</option><option value="< 1 Juta">{'<'} 1 Juta</option><option value="1 Juta - 3 Juta">1 Juta - 3 Juta</option><option value="> 3 Juta">{'>'} 3 Juta</option>
                         </select>
                         <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Rentang Penghasilan Ayah</label>
                      </div>
                      <div className="relative w-full mt-2">
                         <select name="penghasilan_ibu" defaultValue={editingData?.penghasilan_ibu || ''} className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all shadow-sm">
                           <option value="">-- Pilih --</option><option value="< 1 Juta">{'<'} 1 Juta</option><option value="1 Juta - 3 Juta">1 Juta - 3 Juta</option><option value="> 3 Juta">{'>'} 3 Juta</option>
                         </select>
                         <label className="absolute left-4 top-2 text-emerald-600 dark:text-emerald-500 text-xs font-bold pointer-events-none transition-all duration-200">Rentang Penghasilan Ibu</label>
                      </div>
                    </div>

                    {/* ALAMAT */}
                    <div className="col-span-full border-b border-slate-100 dark:border-slate-800 pb-2 mt-4">
                      <h4 className="font-bold text-base text-emerald-600 dark:text-emerald-500 flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">4</span>
                          Alamat Domisili Tetap
                      </h4>
                    </div>

                    <div className="relative w-full md:col-span-2">
                       <input name="alamat_detail" type="text" defaultValue={editingData?.alamat_detail || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Spesifik (Menuliskan Nama Jalan / Dusun Beserta Nomor / Blok Rumah)</label>
                    </div>

                    <div className="grid grid-cols-2 gap-4 w-full">
                      <div className="relative w-full">
                         <input name="rt" type="text" defaultValue={editingData?.rt || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">RT</label>
                      </div>
                      <div className="relative w-full">
                         <input name="rw" type="text" defaultValue={editingData?.rw || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                         <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">RW</label>
                      </div>
                    </div>

                    <div className="relative w-full">
                       <input name="desa" type="text" defaultValue={editingData?.desa || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Desa / Kelurahan</label>
                    </div>

                    <div className="relative w-full">
                       <input name="kecamatan" type="text" defaultValue={editingData?.kecamatan || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Kecamatan</label>
                    </div>

                    <div className="relative w-full">
                       <input name="kota" type="text" defaultValue={editingData?.kota || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Kota / Kabupaten</label>
                    </div>

                    <div className="relative w-full">
                       <input name="provinsi" type="text" defaultValue={editingData?.provinsi || ''} placeholder=" " className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all" />
                       <label className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Provinsi</label>
                    </div>

                  </div>

                  <div className="flex justify-end gap-3 mt-10 pt-4 border-t border-slate-100 dark:border-slate-800 sticky bottom-0 bg-white dark:bg-slate-900 p-4 rounded-xl shadow-[0_-5px_15px_-5px_rgba(0,0,0,0.05)] dark:shadow-none">
                     <button type="button" onClick={() => navigate('/admin/pesertadidik')} className="px-6 py-3 rounded-xl text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 font-bold transition-colors">
                        Batal
                     </button>
                     <button type="submit" className="px-6 py-3 rounded-xl text-white bg-emerald-600 hover:bg-emerald-700 font-bold transition-colors shadow-lg hover:shadow-emerald-600/30 flex items-center gap-2">
                        <Save size={18} /> {editingData ? 'Simpan Perubahan' : 'Submit Pendaftaran'}
                     </button>
                  </div>
               </form>
            </div>
        </div>
     );
  }

  return (
    <div className="flex flex-col animate-fade-in-up w-full h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Users color="#059669" /> Manajemen Peserta Didik
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Kelola data siswa, pendaftaran PPDB, dan status.</p>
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
             onClick={() => {
               navigate('/admin/pesertadidik/form');
             }} 
             className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2 transition-colors shadow-sm"
           >
              <Plus size={16} /> Tambah Data
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6 w-full mb-6 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 relative">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white sm:text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
              placeholder="Ketik untuk mencari data spesifik..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Menampilkan {filteredData.length} dari {siswa.length} data
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 w-full h-[600px] overflow-hidden flex flex-col relative">
        <div className="overflow-x-auto overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse whitespace-nowrap min-w-max relative text-sm">
            <thead className="sticky top-0 bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm z-10 shadow-sm">
              <tr className="border-b border-slate-100 dark:border-slate-700/50 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="p-3 font-semibold text-center w-10"></th>
                <SortableHeader label="TGL DAFTAR" sortKey="didaftarkan" />
                <SortableHeader label="STATUS" sortKey="status" />
                <SortableHeader label="NAMA LENGKAP" sortKey="nama" />
                <SortableHeader label="JENJANG" sortKey="jenjang" />
                <SortableHeader label="JURUSAN" sortKey="jurusan" />
                <SortableHeader label="ASAL SEKOLAH" sortKey="asal_sekolah" />
                <SortableHeader label="NISN" sortKey="nisn" />
                <SortableHeader label="KIP" sortKey="kip" />
                <SortableHeader label="TTL" sortKey="tempat_lahir" />
                <SortableHeader label="NO. HP" sortKey="telepon" />
                <SortableHeader label="NO. HP ALT" sortKey="telepon2" />
                <SortableHeader label="EMAIL" sortKey="email" />
                <SortableHeader label="NAMA AYAH" sortKey="nama_ayah" />
                <SortableHeader label="STATUS AYAH" sortKey="status_ayah" />
                <SortableHeader label="PEKERJAAN AYAH" sortKey="pekerjaan_ayah" />
                <SortableHeader label="PENGHASILAN AYAH" sortKey="penghasilan_ayah" />
                <SortableHeader label="NAMA IBU" sortKey="nama_ibu" />
                <SortableHeader label="STATUS IBU" sortKey="status_ibu" />
                <SortableHeader label="PEKERJAAN IBU" sortKey="pekerjaan_ibu" />
                <SortableHeader label="PENGHASILAN IBU" sortKey="penghasilan_ibu" />
                <SortableHeader label="PROVINSI" sortKey="provinsi" />
                <SortableHeader label="KOTA/KAB" sortKey="kota" />
                <SortableHeader label="KECAMATAN" sortKey="kecamatan" />
                <SortableHeader label="DESA" sortKey="desa" />
                <th className="p-3 font-semibold">RT/RW</th>
                <th className="p-3 font-semibold">ALAMAT DETAIL</th>
                <SortableHeader label="DITERIMA PADA" sortKey="diterima_pada" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 relative">
              {loading ? (
                <tr>
                  <td colSpan={28} className="p-8 text-center text-slate-500">Memuat data...</td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={28} className="p-8 text-center text-slate-500">Tidak ada data yang sesuai.</td>
                </tr>
              ) : (
                filteredData.map((item, idx) => {
                  const rowId = item.id !== undefined && item.id !== null ? item.id : `row-${idx}`;
                  return (
                  <tr key={rowId} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm text-slate-700 dark:text-slate-300">
                    <td className="p-3 text-center relative">
                      {editingRowId === rowId ? (
                        <button 
                          onClick={(e) => { e.stopPropagation(); updateStatus(item, tempStatus); }}
                          className="p-1 text-emerald-600 hover:text-emerald-700 bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors"
                          title="Simpan Status"
                        >
                          <Save size={16} />
                        </button>
                      ) : (
                        <button 
                          onClick={(e) => { e.stopPropagation(); setActiveMenu(activeMenu === rowId ? null : rowId); }}
                          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        >
                          <MoreVertical size={16} />
                        </button>
                      )}
                      
                      {activeMenu === rowId && editingRowId !== rowId && (
                        <div className="absolute left-10 top-2 mt-2 w-32 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-[99] py-1" onClick={(e) => e.stopPropagation()}>
                          <button 
                            onClick={() => {
                               navigate(`/admin/pesertadidik/form/${item.id || item.nisn}`);
                               setActiveMenu(null);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2"
                          >
                            <Edit size={14} /> Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(item)}
                            className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-2"
                          >
                            <Trash2 size={14} /> Hapus
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="p-3">{new Date(item.didaftarkan).toLocaleString('id-ID')}</td>
                    <td className="p-3 relative cursor-pointer" onClick={(e) => { e.stopPropagation(); setActiveStatusMenu(activeStatusMenu === rowId ? null : rowId); setActiveMenu(null); }}>
                       <span 
                         className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase select-none inline-block ${
                           (editingRowId === rowId ? tempStatus : item.status) === 'diterima' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                           (editingRowId === rowId ? tempStatus : item.status) === 'ditolak' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400' :
                           'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                         }`}
                       >
                         {editingRowId === rowId ? tempStatus : (item.status || 'PENDAFTAR')}
                       </span>
                       {activeStatusMenu === rowId && (
                        <div className="absolute left-0 top-full mt-1 w-36 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-[90] py-1" onClick={(e) => e.stopPropagation()}>
                          <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ubah Status</div>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingRowId(rowId); setTempStatus('diterima'); setActiveStatusMenu(null); }}
                            className="w-full text-left px-4 py-2 text-sm text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 flex items-center gap-2 transition-colors"
                          >
                            Set Diterima
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingRowId(rowId); setTempStatus('ditolak'); setActiveStatusMenu(null); }}
                            className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center gap-2 transition-colors"
                          >
                            Set Ditolak
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingRowId(rowId); setTempStatus('pendaftar'); setActiveStatusMenu(null); }}
                            className="w-full text-left px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 flex items-center gap-2 transition-colors"
                          >
                            Set Pendaftar
                          </button>
                        </div>
                       )}
                    </td>
                    <td className="p-3 font-medium text-slate-900 dark:text-white">{item.nama}</td>
                    <td className="p-3 uppercase">{item.jenjang}</td>
                    <td className="p-3">{item.jurusan || '-'}</td>
                    <td className="p-3">{item.asal_sekolah}</td>
                    <td className="p-3">{item.nisn}</td>
                    <td className="p-3">{item.kip || '-'}</td>
                    <td className="p-3">{item.tempat_lahir}, {item.tanggal_lahir ? new Date(item.tanggal_lahir).toLocaleDateString('id-ID') : '-'}</td>
                    <td className="p-3">{item.telepon}</td>
                    <td className="p-3">{item.telepon2 || '-'}</td>
                    <td className="p-3">{item.email || '-'}</td>
                    <td className="p-3">{item.nama_ayah}</td>
                    <td className="p-3">{item.status_ayah}</td>
                    <td className="p-3">{item.pekerjaan_ayah}</td>
                    <td className="p-3">{item.penghasilan_ayah}</td>
                    <td className="p-3">{item.nama_ibu}</td>
                    <td className="p-3">{item.status_ibu}</td>
                    <td className="p-3">{item.pekerjaan_ibu}</td>
                    <td className="p-3">{item.penghasilan_ibu}</td>
                    <td className="p-3">{item.provinsi}</td>
                    <td className="p-3">{item.kota}</td>
                    <td className="p-3">{item.kecamatan}</td>
                    <td className="p-3">{item.desa}</td>
                    <td className="p-3">RT {item.rt} / RW {item.rw}</td>
                    <td className="p-3 max-w-[200px] truncate" title={item.alamat_detail}>{item.alamat_detail}</td>
                    <td className="p-3">{item.diterima_pada ? new Date(item.diterima_pada).toLocaleString('id-ID') : '-'}</td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

