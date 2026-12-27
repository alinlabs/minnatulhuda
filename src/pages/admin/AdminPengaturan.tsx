import React, { useState, useEffect } from 'react';
import { Settings, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function AdminPengaturan({ user }: { user?: any }) {
  const { setUser, showToast } = useApp();
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    telpon: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        nama: user.name || '',
        email: user.email || '',
        telpon: user.telpon || '',
        password: user.password || ''
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/account/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: user.id,
          tableName: 'admin',
          nama: formData.nama,
          email: formData.email,
          telpon: formData.telpon,
          password: formData.password
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage({ type: 'success', text: 'Profil admin berhasil diperbarui!' });
        showToast('Profil admin berhasil diperbarui!', 'success');
        const updatedUser = {
          ...user,
          name: formData.nama,
          email: formData.email,
          telpon: formData.telpon,
          password: formData.password
        };
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      } else {
        throw new Error(data.error || 'Gagal menyimpan data.');
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="p-8 text-center text-slate-500">Memuat profil...</div>;
  }

  return (
    <div className="flex flex-col animate-fade-in-up w-full mx-auto block">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-full shadow-sm flex items-center justify-center border border-slate-100 dark:border-slate-800">
          <Settings size={24} color="#059669" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Pengaturan Profil Admin</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Sesuaikan nama, email, kata sandi, dan info lain Anda.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 dark:border-slate-800/60 p-8">
        
        {message && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 text-sm font-medium border ${message.type === 'error' ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/30 dark:border-rose-800' : 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800'}`}>
            {message.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
            <p>{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Editable Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  name="nama"
                  value={formData.nama}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 hover:text-emerald-500 transition-colors">Alamat Email</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-bold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 hover:text-emerald-500 transition-colors">Nomor Telepon</label>
                <input 
                  type="text" 
                  name="telpon"
                  value={formData.telpon}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-bold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 hover:text-emerald-500 transition-colors">Kata Sandi</label>
                <input 
                  type="text" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-slate-800 dark:text-slate-100 transition-all font-bold"
                  required
                />
              </div>
            </div>

            {/* Readonly Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">ID Akun</label>
                <input
                  type="text"
                  value={user.accountId || user.id || ''}
                  className="w-full px-4 py-2 border border-transparent rounded-lg bg-slate-100 dark:bg-slate-800/50 outline-none text-slate-500 dark:text-slate-400 font-mono text-sm"
                  readOnly
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Kode Unik</label>
                <input 
                  type="text" 
                  value={user.uniquecode || ''}
                  className="w-full px-4 py-2 border border-transparent rounded-lg bg-slate-100 dark:bg-slate-800/50 outline-none text-slate-500 dark:text-slate-400 font-mono text-sm"
                  readOnly
                  disabled
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Akses Admin</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {user.akses && user.akses.length > 0 ? user.akses.map((a: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-md text-xs font-bold uppercase tracking-wider">
                      {a}
                    </span>
                  )) : (
                    <span className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-slate-500 rounded-md text-xs font-medium">None</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">Bergabung Sejak</label>
                <input 
                  type="text" 
                  value={user.createdAt ? new Date(user.createdAt).toLocaleString('id-ID') : '-'}
                  className="w-full px-4 py-2 border border-transparent rounded-lg bg-slate-100 dark:bg-slate-800/50 outline-none text-slate-500 dark:text-slate-400 text-sm"
                  readOnly
                  disabled
                />
              </div>
            </div>

          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-600/30 hover:shadow-xl hover:bg-emerald-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
              ) : (
                <><Save size={18} /> Simpan Perubahan</>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

