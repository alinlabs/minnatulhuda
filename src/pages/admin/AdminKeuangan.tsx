import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation, useParams } from 'react-router-dom';
import { logoBase64 } from '../../utils/logoBase64';
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, Search, Filter, Trash2, Download, Upload, FileJson, FileText, FileSpreadsheet, ArrowLeft, Save, Edit } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Papa from 'papaparse';

interface Transaction {
  id: string;
  date: string;
  description: string;
  type: 'Pemasukan' | 'Pengeluaran';
  amount: number;
  category: string;
}

const DEFAULT_TRANSACTIONS: Transaction[] = [];

export const AdminKeuangan: React.FC<{ user?: any }> = ({ user }) => {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'All' | 'Pemasukan' | 'Pengeluaran'>('All');
  
  const navigate = useNavigate();
  const location = useLocation();

  const transactions = useMemo(() => {
     let tx = allTransactions;
     const isSuper = !user || !user.akses || user.akses.includes('super');
     if (!isSuper && Array.isArray(user.akses)) {
        tx = tx.filter((t: any) => user.akses.some((a: string) => t.category.toLowerCase().includes(a.toLowerCase())));
     }
     return tx;
  }, [allTransactions, user]);

  // Form state
  const isFormPage = location.pathname.includes('/form');
  const pathParts = location.pathname.split('/');
  const editId = pathParts[pathParts.length - 1] !== 'form' ? pathParts[pathParts.length - 1] : null;
  const editingData = editId ? allTransactions.find(t => t.id === editId) : null;

  const [formData, setFormData] = useState<Partial<Transaction>>({
    type: 'Pemasukan',
    amount: 0,
    description: '',
    category: '',
    date: new Date().toISOString().slice(0, 10)
  });

  useEffect(() => {
    if (editingData) {
      setFormData({
        type: editingData.type,
        amount: editingData.amount,
        description: editingData.description,
        category: editingData.category,
        date: new Date(editingData.date).toISOString().slice(0, 10)
      });
    } else {
      setFormData({
        type: 'Pemasukan',
        amount: 0,
        description: '',
        category: '',
        date: new Date().toISOString().slice(0, 10)
      });
    }
  }, [editingData, isFormPage]);

  useEffect(() => {
    const stored = localStorage.getItem('minnatulhuda_finance');
    if (stored) {
      try {
        setAllTransactions(JSON.parse(stored));
      } catch (e) {
        setAllTransactions(DEFAULT_TRANSACTIONS);
      }
    } else {
      setAllTransactions(DEFAULT_TRANSACTIONS);
      localStorage.setItem('minnatulhuda_finance', JSON.stringify(DEFAULT_TRANSACTIONS));
    }
  }, []);

  const saveTransactions = (newTx: Transaction[]) => {
    setAllTransactions(newTx);
    localStorage.setItem('minnatulhuda_finance', JSON.stringify(newTx));
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || !formData.category) return;

    if (editingData) {
       const updatedTx = allTransactions.map(t => {
          if (t.id === editingData.id) {
             return {
                ...t,
                date: formData.date ? new Date(formData.date).toISOString() : t.date,
                description: formData.description as string,
                type: formData.type as 'Pemasukan' | 'Pengeluaran',
                amount: Number(formData.amount),
                category: formData.category as string
             };
          }
          return t;
       });
       saveTransactions(updatedTx);
    } else {
       const newTx: Transaction = {
         id: Math.random().toString(36).substring(2, 9),
         date: formData.date ? new Date(formData.date).toISOString() : new Date().toISOString(),
         description: formData.description,
         type: formData.type as 'Pemasukan' | 'Pengeluaran',
         amount: Number(formData.amount),
         category: formData.category
       };
       saveTransactions([newTx, ...allTransactions]);
    }
    
    navigate('/admin/keuangan');
    setFormData({
      type: 'Pemasukan',
      amount: 0,
      description: '',
      category: '',
      date: new Date().toISOString().slice(0, 10)
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Hapus transaksi ini?')) {
      const newTx = allTransactions.filter(t => t.id !== id);
      saveTransactions(newTx);
    }
  };

  const filteredData = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchType = filterType === 'All' || t.type === filterType;
      return matchSearch && matchType;
    });
  }, [transactions, searchQuery, filterType]);

  const totalPemasukan = transactions.filter(t => t.type === 'Pemasukan').reduce((sum, t) => sum + t.amount, 0);
  const totalPengeluaran = transactions.filter(t => t.type === 'Pengeluaran').reduce((sum, t) => sum + t.amount, 0);
  const saldo = totalPemasukan - totalPengeluaran;
  
  // Calculate category totals over ALL transactions
  const categoryTotals = useMemo(() => {
    const totals: Record<string, { pemasukan: number, pengeluaran: number }> = {};
    transactions.forEach(t => {
      if (!totals[t.category]) {
        totals[t.category] = { pemasukan: 0, pengeluaran: 0 };
      }
      if (t.type === 'Pemasukan') {
        totals[t.category].pemasukan += t.amount;
      } else {
        totals[t.category].pengeluaran += t.amount;
      }
    });
    return Object.entries(totals).sort((a, b) => a[0].localeCompare(b[0]));
  }, [transactions]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showImportMenu, setShowImportMenu] = useState(false);

  // Close menus on click outside
  useEffect(() => {
    const closeMenus = () => {
      setShowExportMenu(false);
      setShowImportMenu(false);
    };
    document.addEventListener('click', closeMenus);
    return () => document.removeEventListener('click', closeMenus);
  }, []);

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'data_keuangan.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleExportCSV = () => {
    const currData = transactions.map(t => ({
      ID: t.id,
      Tanggal: new Date(t.date).toLocaleDateString('id-ID'),
      Keterangan: t.description,
      Kategori: t.category,
      Jenis: t.type,
      Jumlah: t.amount
    }));
    const csv = Papa.unparse(currData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'data_keuangan.csv');
    link.style.visibility = 'hidden';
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

    const finalY = (doc as any).lastAutoTable.finalY || 30;
    doc.setFontSize(10);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text(`Total Pemasukan: ${formatRupiah(totalPemasukan)}`, 40, finalY + 20);
    
    doc.setTextColor(225, 29, 72); // rose-600
    doc.text(`Total Pengeluaran: ${formatRupiah(totalPengeluaran)}`, 40, finalY + 35);
    
    doc.setTextColor(60, 60, 60);
    doc.text(`Saldo Akhir: ${formatRupiah(saldo)}`, 40, finalY + 50);

    doc.save(filename);
  };

  const handleExportPDF = () => {
    const tableColumn = ["Tanggal", "Keterangan", "Kategori", "Jenis", "Jumlah"];
    const tableRows = transactions.map(t => [
      new Date(t.date).toLocaleDateString('id-ID'),
      t.description,
      t.category,
      t.type,
      formatRupiah(t.amount)
    ]);

    generateDetailedPDF(
       "Laporan Buku Kas Keuangan",
       tableColumn,
       tableRows,
       `Laporan_Keuangan_${Date.now()}.pdf`,
       'portrait'
    );
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.name.endsWith('.json')) {
        try {
          const data = JSON.parse(content);
          if (Array.isArray(data)) {
            saveTransactions(data);
            alert('Data JSON berhasil diimpor!');
          }
        } catch (error) {
          alert('Format JSON tidak valid!');
        }
      } else if (file.name.endsWith('.csv')) {
        Papa.parse(content, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            try {
              const data = results.data.map((row: any) => ({
                id: row.ID || Math.random().toString(36).substring(2, 9),
                date: new Date(row.Tanggal.split('/').reverse().join('-')).toISOString() || new Date().toISOString(),
                description: row.Keterangan || '',
                category: row.Kategori || '',
                type: (row.Jenis === 'Pemasukan' || row.Jenis === 'Pengeluaran') ? row.Jenis : 'Pemasukan',
                amount: Number(row.Jumlah) || 0
              }));
              saveTransactions(data);
              alert('Data CSV berhasil diimpor!');
            } catch (error) {
              alert('Format CSV tidak sesuai. Pastikan kolom sesuai dengan format ekspor.');
            }
          }
        });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (isFormPage) {
    return (
      <div className="flex flex-col animate-fade-in-up w-full h-full">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate('/admin/keuangan')} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {editingData ? 'Edit Data Keuangan' : 'Tambah Data Keuangan'}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              Isi formulir di bawah ini dengan lengkap dan benar.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-8 mb-6">
          <form onSubmit={handleAddTransaction} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Tanggal</label>
              <input 
                type="date" required
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-medium"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Jenis</label>
              <select 
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-medium"
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as any})}
              >
                <option value="Pemasukan">Pemasukan</option>
                <option value="Pengeluaran">Pengeluaran</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Keterangan</label>
              <input 
                type="text" required placeholder="Contoh: Beli alat tulis"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-medium"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Kategori</label>
              <input 
                type="text" required placeholder="Contoh: Operasional"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-medium"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Jumlah (Rp)</label>
              <input 
                type="number" required min="1"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-medium"
                value={formData.amount || ''}
                onChange={e => setFormData({...formData, amount: Number(e.target.value)})}
              />
            </div>
            <div className="md:col-span-2 flex justify-end gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button" 
                onClick={() => navigate('/admin/keuangan')}
                className="px-5 py-2.5 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Batal
              </button>
              <button 
                type="submit"
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-medium text-sm hover:bg-emerald-700 transition-colors shadow-md flex items-center gap-2"
              >
                <Save size={16} /> {editingData ? 'Simpan Perubahan' : 'Tambah Transaksi'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col animate-fade-in-up w-full">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Wallet color="#059669" /> Keuangan
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Kelola arus kas, pemasukan, dan pengeluaran operasional.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Import Dropdown */}
          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowImportMenu(!showImportMenu); setShowExportMenu(false); }}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 border border-slate-200 dark:border-slate-700"
            >
              <Upload size={16} /> Import
            </button>
            {showImportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-50 py-1" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => { fileInputRef.current?.click(); setShowImportMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                  <FileJson size={14} /> Import JSON
                </button>
                <button onClick={() => { fileInputRef.current?.click(); setShowImportMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                  <FileSpreadsheet size={14} /> Import CSV
                </button>
              </div>
            )}
          </div>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImportFile} 
            accept=".json,.csv" 
            className="hidden" 
          />

          {/* Export Dropdown */}
          <div className="relative">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowExportMenu(!showExportMenu); setShowImportMenu(false); }}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 border border-slate-200 dark:border-slate-700"
            >
              <Download size={16} /> Export
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg border border-slate-200 dark:border-slate-700 z-50 py-1" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => { handleExportJSON(); setShowExportMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                  <FileJson size={14} /> Export JSON
                </button>
                <button onClick={() => { handleExportCSV(); setShowExportMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                  <FileSpreadsheet size={14} /> Export CSV
                </button>
                <button onClick={() => { handleExportPDF(); setShowExportMenu(false); }} className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2">
                  <FileText size={14} /> Export PDF
                </button>
                <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                <button 
                  onClick={() => { 
                    if(window.confirm('Apakah Anda yakin ingin me-reset (0 kan) semua data keuangan? Operasi ini tidak dapat dibatalkan.')) {
                       setAllTransactions([]);
                       localStorage.removeItem('minnatulhuda_finance');
                    }
                    setShowExportMenu(false); 
                  }} 
                  className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 flex items-center gap-2"
                >
                  <Trash2 size={14} /> Reset Data ke 0
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={() => navigate('/admin/keuangan/form')}
            className="px-4 py-2 bg-[#059669] hover:bg-emerald-700 text-white rounded-lg font-medium text-sm shadow-sm transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Transaksi Baru
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6">
          <div className="text-slate-500 dark:text-slate-400 text-sm mb-1">Total Pemasukan</div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatRupiah(totalPemasukan)}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6">
          <div className="text-slate-500 dark:text-slate-400 text-sm mb-1">Total Pengeluaran</div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">{formatRupiah(totalPengeluaran)}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6">
          <div className="text-slate-500 dark:text-slate-400 text-sm mb-1">Saldo Akhir</div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{formatRupiah(saldo)}</div>
        </div>
      </div>
      
      {/* Category Totals */}
      {categoryTotals.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-8 mb-8">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100 mb-4">Total per Kategori</h3>
          <div className="flex flex-wrap gap-4">
            {categoryTotals.map(([cat, amounts]) => (
              <div key={cat} className="flex-1 min-w-[200px] border border-slate-100 dark:border-slate-800 rounded-lg p-3 bg-slate-50 dark:bg-slate-800/50">
                <div className="font-medium text-slate-800 dark:text-slate-200 mb-2">{cat}</div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Masuk:</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatRupiah(amounts.pemasukan)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Keluar:</span>
                  <span className="font-semibold text-rose-600 dark:text-rose-400">{formatRupiah(amounts.pengeluaran)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Filters and List */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-6 w-full flex-1 flex flex-col min-h-[400px]">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
          <div className="relative w-full sm:w-96">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white sm:text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
              placeholder="Cari transaksi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter size={18} className="text-slate-500" />
            <select
              className="block w-full sm:w-auto py-3 px-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-white sm:text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
            >
              <option value="All">Semua Jenis</option>
              <option value="Pemasukan">Pemasukan</option>
              <option value="Pengeluaran">Pengeluaran</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto flex-1 h-[400px]">
          <table className="w-full text-left border-collapse whitespace-nowrap text-sm">
            <thead className="sticky top-0 bg-slate-50/90 dark:bg-slate-800/90 backdrop-blur-sm z-10 shadow-sm text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr className="border-b border-slate-100 dark:border-slate-700/50">
                <th className="p-3 font-semibold w-12 text-center"></th>
                <th className="p-3 font-semibold">Tanggal</th>
                <th className="p-3 font-semibold">Keterangan</th>
                <th className="p-3 font-semibold">Kategori</th>
                <th className="p-3 font-semibold text-right">Jumlah</th>
                <th className="p-3 font-semibold w-16 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">Tidak ada transaksi ditemukan.</td>
                </tr>
              ) : (
                filteredData.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm">
                    <td className="p-3 text-center">
                      {item.type === 'Pemasukan' ? (
                        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
                          <ArrowDownRight size={16} />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto text-rose-600 dark:text-rose-400">
                          <ArrowUpRight size={16} />
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-slate-600 dark:text-slate-300">
                      {new Date(item.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-3 font-medium text-slate-800 dark:text-slate-200">
                      {item.description}
                    </td>
                    <td className="p-3 text-slate-500">
                      <span className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-md text-xs">{item.category}</span>
                    </td>
                    <td className={`p-3 text-right font-medium ${item.type === 'Pemasukan' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {item.type === 'Pemasukan' ? '+' : '-'}{formatRupiah(item.amount)}
                    </td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => navigate(`/admin/keuangan/form/${item.id}`)}
                          className="p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors"
                          title="Edit Transaksi"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-md transition-colors"
                          title="Hapus Transaksi"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
