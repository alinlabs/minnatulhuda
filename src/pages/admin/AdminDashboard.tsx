import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserCog, Wallet, LayoutDashboard } from 'lucide-react';

const StatCard = ({ title, value, detail, icon, bg }: any) => (
  <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between transition-transform hover:-translate-y-1 duration-300">
    <div className="flex items-start justify-between mb-4">
      <div className={`p-3.5 rounded-2xl ${bg}`}>
        {icon}
      </div>
    </div>
    <div>
      <h4 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">{value}</h4>
      <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">{title}</p>
      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800/50">
         <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-md">{detail}</span>
      </div>
    </div>
  </div>
);

export const AdminDashboard: React.FC<{ user?: any }> = ({ user }) => {
  const navigate = useNavigate();
  const [siswaTotal, setSiswaTotal] = useState(0);
  const [pendaftarBaru, setPendaftarBaru] = useState(0);
  const [pegawaiTotal, setPegawaiTotal] = useState(0);
  const [keuanganTotal, setKeuanganTotal] = useState(0);
  
  const [recentActivities, setRecentActivities] = useState<any[]>([]);

  useEffect(() => {
    // 1. Fetch Siswa
    fetch('/api/siswa').then(r => r.json()).then((data: any[]) => {
      let filtered = data;
      if (user && user.akses && !user.akses.includes('super')) {
        filtered = data.filter(item => {
           const jenjang = item.jenjang ? item.jenjang.toLowerCase() : '';
           return user.akses.includes(jenjang);
        });
      }
      setSiswaTotal(filtered.length);
      const baru = filtered.filter(f => f.status !== 'diterima' && f.status !== 'ditolak').length;
      setPendaftarBaru(baru);
      
      const recents = filtered.slice(0, 5).map(f => ({
         title: `Pendaftaran Baru: ${f.nama}`,
         desc: `Jenjang ${(f.jenjang || '').toUpperCase()} - ${f.asal_sekolah}`,
         time: new Date(f.didaftarkan).toLocaleDateString('id-ID')
      }));
      setRecentActivities(recents);
    }).catch(console.error);

    // 2. Fetch Accounts
    fetch('/api/accounts').then(r => r.json()).then((data: any[]) => {
       setPegawaiTotal(data.length);
    }).catch(console.error);

    // 3. Get Keuangan from localStorage (since Keuangan has no jenjang constraint explicitly, we'll try to find any category match if not super, but fallback to global or simple logic)
    try {
       const stored = localStorage.getItem('minnatulhuda_finance');
       if (stored) {
         const tx = JSON.parse(stored);
         let filterTx = tx;
         
         const isSuper = !user || !user.akses || user.akses.includes('super');
         if (!isSuper && Array.isArray(user.akses)) {
            // Very naive check: if the category matches the jenjang (e.g. SMK, MTs)
            filterTx = tx.filter((t: any) => user.akses.some((a: string) => t.category.toLowerCase().includes(a.toLowerCase())));
         }
         
         const totalPemasukan = filterTx.filter((t:any) => t.type === 'Pemasukan').reduce((sum:number, t:any) => sum + t.amount, 0);
         const totalPengeluaran = filterTx.filter((t:any) => t.type === 'Pengeluaran').reduce((sum:number, t:any) => sum + t.amount, 0);
         setKeuanganTotal(totalPemasukan - totalPengeluaran);
       }
    } catch(e) {}
  }, [user]);

  const formatRp = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard title="Total Peserta Didik" value={siswaTotal} detail="Terdaftar di sistem" icon={<Users size={24} className="text-blue-600" />} bg="bg-blue-100 dark:bg-blue-900/30" />
        <StatCard title="Total Pegawai/Admin" value={pegawaiTotal} detail="Akun aktif" icon={<UserCog size={24} className="text-emerald-600" />} bg="bg-emerald-100 dark:bg-emerald-900/30" />
        <StatCard title="Saldo Keuangan" value={formatRp(keuanganTotal)} detail="Tersedia" icon={<Wallet size={24} className="text-amber-600" />} bg="bg-amber-100 dark:bg-amber-900/30" />
        <StatCard title="Pendaftar Baru" value={pendaftarBaru} detail="Menunggu konfirmasi" icon={<LayoutDashboard size={24} className="text-purple-600" />} bg="bg-purple-100 dark:bg-purple-900/30" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/60 p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mb-6 tracking-tight">Aktivitas Terkini</h3>
          <div className="space-y-4">
            {recentActivities.map((act, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-800/20 dark:hover:bg-slate-800/50 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800">
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                  <UserCog size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">{act.title}</p>
                  <p className="text-xs font-medium text-slate-500 truncate mt-0.5">{act.desc}</p>
                </div>
                <div className="text-xs font-bold text-slate-400 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-700 whitespace-nowrap shadow-sm">{act.time}</div>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <div className="text-sm text-slate-500 text-center py-4">Belum ada aktivitas.</div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/60 p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mb-6 tracking-tight">Tindakan Cepat</h3>
          <div className="space-y-3">
            <button onClick={() => navigate('/admin/pesertadidik/form')} className="w-full text-left px-5 py-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold text-sm hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
              + Data Pendaftaran
            </button>
            <button onClick={() => navigate('/admin/keuangan/form')} className="w-full text-left px-5 py-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-bold text-sm hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
              + Tambah Transaksi Keuangan
            </button>
            <button onClick={() => navigate('/admin/pengaturan')} className="w-full text-left px-5 py-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md hover:-translate-y-0.5">
              Buka Pengaturan Sistem
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
