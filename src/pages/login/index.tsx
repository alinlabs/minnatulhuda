
import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { translations, Language } from '../../utils/translations';
import emailjs from '@emailjs/browser';
import DashboardAdmin from '../admin/DashboardAdmin';
import { LoginForm } from './login';
import { DaftarForm } from './daftar';
import { Icons } from './icons';

// CONFIG
const WORKER_URL = ''; 
const EMAILJS_SERVICE = 'service_yer158u';
const EMAILJS_TEMPLATE = 'template_bq5blic'; // Template OTP Universal
const EMAILJS_KEY = 'mNgGPZEPoYywu9liZ';
const HISTORY_KEY = 'minnatul_history';
const ADMIN_EMAIL_TARGET = 'halo.minnatulhuda@gmail.com'; // Central Admin Email

// --- STATIC ASSETS ---
const ASSETS = {
    loginBackground: 'https://images.pexels.com/photos/159752/pencil-office-design-creative-159752.jpeg',
    logo: '/gambar/logo.png'
};

// --- ADMIN CREDENTIALS LIST ---
const ADMIN_CREDENTIALS = [
    { u: 'minnatulhuda@admin', p: 'admin', n: 'Super Administrator', id: 'MHAC-AD-SUPER-001' },
    { u: '@admin', p: 'admin', n: 'General Administrator', id: 'MHAC-AD-GEN-002' },
    { u: '@miadmin', p: 'miadmin', n: 'Admin MI', id: 'MHAC-AD-MI-003' },
    { u: '@mtsnadmin', p: 'mtsnadmin', n: 'Admin MTsN', id: 'MHAC-AD-MTS-004' },
    { u: '@smksitadmin', p: 'smksitadmin', n: 'Admin SMKS IT', id: 'MHAC-AD-SMK-005' },
    { u: '@maadmin', p: 'maadmin', n: 'Admin MA', id: 'MHAC-AD-MA-006' },
    { u: '@keuangan', p: 'keuangan', n: 'Keuangan', id: 'MHAC-AD-FIN-007' },
    { u: '@sekretaris', p: 'sekretaris', n: 'Sekretaris', id: 'MHAC-AD-SEC-008' },
    { u: '@bendahara', p: 'bendahara', n: 'Bendahara', id: 'MHAC-AD-TRE-009' }
];

interface MainAkunProps {
    language?: Language;
    user: any;
    setUser: (user: any) => void;
    onLogout: () => void;
    adminTab?: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees';
    setAdminTab?: (tab: 'overview' | 'finance' | 'content' | 'unit' | 'database' | 'fees') => void;
    setHideNav?: (hide: boolean) => void;
}

const MainAkun: React.FC<MainAkunProps> = ({ language = 'id', user, setUser, onLogout, adminTab = 'finance', setAdminTab, setHideNav }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);

  useEffect(() => {
    setIsLogin(true);
    if (location.pathname.startsWith('/daftar')) {
      navigate('/login', { replace: true });
    }
  }, [location.pathname, navigate]);

  const [isForgotPass, setIsForgotPass] = useState(false); 
  const [showHistory, setShowHistory] = useState(true); 
  const [savedAccounts, setSavedAccounts] = useState<any[]>([]); 
  const [regSuccess, setRegSuccess] = useState(false); 
  
  const t = translations[language].auth;

  // ROLES CONFIGURATION
  const ROLES = [
    { id: 'user', label: t.role_visitor, code: 'PG', uniqueField: null, disabled: false },
    { id: 'parrent', label: t.role_parent, code: 'WS', uniqueField: 'NISN', disabled: false },
    { id: 'employee', label: t.role_employee || 'Pegawai (Guru/Staff)', code: 'PGW', uniqueField: 'NIP', disabled: false },
  ];

  // ... (State definitions remain same)
  const [formData, setFormData] = useState({
      role: 'user', 
      uniquecode: '',
      nama: '',
      telpon: '', 
      email: '',
      otpInput: '',
      password: '',
      confirmPassword: ''
  });

  const [loginData, setLoginData] = useState({ emailOrPhone: '', password: '' });
  const [forgotEmail, setForgotEmail] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [timer, setTimer] = useState(0);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordCriteria, setPasswordCriteria] = useState({
      hasUpper: false, hasLower: false, hasNumber: false, hasSpecial: false, hasMinLength: false
  });
  const [isPhoneValid, setIsPhoneValid] = useState(true);
  const [phoneError, setPhoneError] = useState('');

  // --- LOAD SAVED ACCOUNTS ---
  useEffect(() => {
      const history = localStorage.getItem(HISTORY_KEY);
      if (history) {
          try {
              const parsed = JSON.parse(history);
              if (Array.isArray(parsed) && parsed.length > 0) {
                  setSavedAccounts(parsed);
                  setShowHistory(true); 
              } else {
                  setShowHistory(false);
              }
          } catch (e) {
              setSavedAccounts([]);
              setShowHistory(false);
          }
      } else {
          setShowHistory(false);
      }
  }, []);

  const saveAccountToHistory = (account: any) => {
      let currentHistory = [...savedAccounts];
      currentHistory = currentHistory.filter(acc => acc.id !== account.id);
      
      const savedItem = {
          ...account,
          lastLogin: new Date().toISOString()
      };

      currentHistory.unshift(savedItem);
      if (currentHistory.length > 5) currentHistory.pop();

      setSavedAccounts(currentHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(currentHistory));
  };

  const removeAccountFromHistory = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const newHistory = savedAccounts.filter(acc => acc.id !== id);
      setSavedAccounts(newHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      if (newHistory.length === 0) {
          setShowHistory(false);
      }
  };

  // --- AUTO LOGIN HANDLER ---
  const handleQuickLogin = async (account: any) => {
      setIsLoading(true);
      setErrorMsg('');
      try {
          const { ok, data: accounts } = await safeFetch(WORKER_URL + '/api/accounts', {
              method: 'GET',
              mode: 'cors',
              headers: { 'Accept': 'application/json' }
          });

          if (!ok) throw new Error(t.err_server || "Gagal terhubung ke server.");

          const foundUser = accounts.find((acc: any) => acc.idAccount === account.id && acc.password === account.password);

          if (foundUser) {
              const updatedAccount = { ...account, akses: foundUser.akses ? (typeof foundUser.akses === 'string' ? JSON.parse(foundUser.akses) : foundUser.akses) : [] };
              saveAccountToHistory(updatedAccount); 
              setUser(updatedAccount); 
              localStorage.setItem('user', JSON.stringify(updatedAccount));
          } else {
              setErrorMsg(t.err_session || "Sesi telah kadaluarsa atau password berubah. Silakan login ulang.");
              const newHistory = savedAccounts.filter(acc => acc.id !== account.id);
              setSavedAccounts(newHistory);
              localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
              if(newHistory.length === 0) setShowHistory(false);
          }
      } catch (e: any) {
          console.error("Auto login error", e);
          setErrorMsg((t.err_auto_login || "Gagal login otomatis: ") + e.message);
      } finally {
          setIsLoading(false);
      }
  };

  const currentRoleConfig = ROLES.find(r => r.id === formData.role) || ROLES[0];

  useEffect(() => {
      let interval: any;
      if (timer > 0) {
          interval = setInterval(() => setTimer(prev => prev - 1), 1000);
      } else if (timer === 0) {
          // Timer finished
          if (otpSent && !otpVerified) {
              setOtpSent(false); setGeneratedOtp(null); setErrorMsg(t.err_otp_timeout || "Waktu OTP habis. Silakan kirim ulang.");
          }
      }
      return () => clearInterval(interval);
  }, [timer, otpSent, otpVerified]);

  useEffect(() => {
      const pwd = formData.password;
      setPasswordCriteria({
          hasUpper: /[A-Z]/.test(pwd),
          hasLower: /[a-z]/.test(pwd),
          hasNumber: /[0-9]/.test(pwd),
          hasSpecial: /[^A-Za-z0-9]/.test(pwd), // Broad special char check
          hasMinLength: pwd.length >= 8
      });
  }, [formData.password]);

  const isPasswordValid = Object.values(passwordCriteria).every(Boolean);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      if (name === 'telpon') {
          let cleanVal = value.replace(/\D/g, '');
          if (cleanVal.startsWith('0')) cleanVal = cleanVal.substring(1);
          setFormData(prev => ({ ...prev, [name]: cleanVal }));
          if (cleanVal.length > 0) {
              if (!cleanVal.startsWith('8')) { setIsPhoneValid(false); setPhoneError(t.validation.phone_start); } 
              else if (cleanVal.length < 9) { setIsPhoneValid(false); setPhoneError(t.validation.phone_length); } 
              else { setIsPhoneValid(true); setPhoneError(''); }
          } else { setIsPhoneValid(true); setPhoneError(''); }
      } else {
          setFormData(prev => ({ ...prev, [name]: value }));
      }
      setErrorMsg('');
  };

  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setLoginData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSendOTP = async () => {
      if (!formData.email || !formData.nama) { setErrorMsg(t.validation.error_incomplete); return; }
      setIsLoading(true); setErrorMsg('');
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedOtp(code);
      
      const templateParams = { 
          title: "Verifikasi Akun",
          message: "Terima kasih telah mendaftar. Gunakan kode berikut untuk memverifikasi akun Anda:",
          otp: code, 
          to_email: formData.email, 
          email: formData.email, 
          nama: formData.nama,
          footer_note: `Kode ini bersifat rahasia dan berlaku selama 100 detik.`
      };

      try {
          await emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, templateParams, EMAILJS_KEY);
          setOtpSent(true); setTimer(100); alert(`${t.msg_otp_sent || 'OTP terkirim ke'} ${formData.email}.`);
      } catch (error) {
          console.error('EmailJS Error:', error); setErrorMsg("Gagal mengirim OTP. Periksa koneksi/email.");
      } finally { setIsLoading(false); }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!forgotEmail) { setErrorMsg(t.err_fill_email || "Mohon isi email anda."); return; }
      setIsLoading(true);
      setErrorMsg('');
      try {
          const { ok, data: accounts } = await safeFetch(WORKER_URL + '/api/accounts', {
              method: 'GET',
              mode: 'cors',
              headers: { 'Accept': 'application/json' }
          });
          if (!ok) throw new Error(t.err_server || "Gagal terhubung ke server.");
          const foundAccount = accounts.find((acc: any) => acc.email && acc.email.toLowerCase() === forgotEmail.toLowerCase());
          if (foundAccount) {
              const templateParams = {
                  title: t.forgot_password_title || "Pemulihan Kata Sandi",
                  message: "Berikut adalah kata sandi untuk akun Anda:",
                  otp: foundAccount.password, 
                  to_email: foundAccount.email,
                  nama: foundAccount.nama,
                  email: foundAccount.email,
                  footer_note: "Jaga kerahasiaan kata sandi Anda. Jangan berikan kepada siapapun."
              };
              await emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE, templateParams, EMAILJS_KEY);
              alert(`${t.msg_password_sent || 'Kata sandi telah dikirim ke email'} ${forgotEmail}. Silakan cek inbox/spam.`);
              setIsForgotPass(false);
              setForgotEmail('');
          } else {
              setErrorMsg(t.err_email_not_found || "Email tidak ditemukan dalam database.");
          }
      } catch (err: any) {
          console.error("Forgot Password Error:", err);
          setErrorMsg((t.err_process || "Gagal memproses permintaan. ") + err.message);
      } finally {
          setIsLoading(false);
      }
  };

  const handleVerifyOTP = () => {
      if (formData.otpInput === generatedOtp) { setOtpVerified(true); setTimer(0); } else { setErrorMsg(t.err_otp_wrong || "Kode OTP salah!"); }
  };

  useEffect(() => {
      if (otpSent && !otpVerified && formData.otpInput.length === 6) handleVerifyOTP();
  }, [formData.otpInput]);

  const safeFetch = async (url: string, options: any) => {
      const res = await fetch(url, options);
      const text = await res.text();
      try { return { ok: res.ok, status: res.status, data: JSON.parse(text) }; } 
      catch (e) { throw new Error("Server Error: Respon tidak valid (Bukan JSON)."); }
  };

  const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault(); setErrorMsg('');
      if (!isPhoneValid || formData.telpon.length < 9) return setErrorMsg(phoneError || t.validation.phone_length);
      if (!isPasswordValid) return setErrorMsg(t.err_criteria || "Password belum memenuhi kriteria.");
      if (!otpVerified) return setErrorMsg(t.validation.error_otp);
      if (formData.password !== formData.confirmPassword) return setErrorMsg(t.validation.error_match);
      if (!isTermsAccepted) return setErrorMsg(t.err_terms || "Anda harus menyetujui Syarat & Ketentuan.");
      
      const needsUniqueCode = ["parrent", "teacher", "staff", "employee"].includes(formData.role);
      if (needsUniqueCode && !formData.uniquecode) return setErrorMsg(`${currentRoleConfig.uniqueField || 'Kode Unik'} ${t.err_unique ? t.err_unique.split(' ').slice(1).join(' ') : 'wajib diisi.'}`);

      setIsLoading(true);
      try {
          const fullPhone = "+62" + formData.telpon;
          const payload = { sebagai: formData.role, nama: formData.nama, telpon: fullPhone, email: formData.email, password: formData.password, uniquecode: needsUniqueCode ? formData.uniquecode.trim() : "" };
          const { ok, data } = await safeFetch(WORKER_URL + '/api/register', {
              method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
          });

          if (data.error) throw new Error(data.details || data.error);
          if (!ok) throw new Error("Gagal menyimpan data.");

          setRegSuccess(true);
          
      } catch (err: any) {
          let msg = err.message; if (msg === 'Failed to fetch') msg = "Gagal terhubung ke Server."; setErrorMsg(msg);
      } finally { setIsLoading(false); }
  };

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault(); setIsLoading(true); setErrorMsg('');
      
      try {
          const { ok, data: accounts } = await safeFetch(WORKER_URL + '/api/accounts', { method: 'GET', mode: 'cors', headers: { 'Accept': 'application/json' } });
          if (!ok) throw new Error(accounts.details || accounts.error || "Koneksi Gagal.");
          const input = loginData.emailOrPhone; const inputPassword = loginData.password;
          
          const normalizePhone = (p: string) => {
             if (!p) return "";
             let digits = p.replace(/\D/g, '');
             if (digits.startsWith('62')) digits = digits.substring(2);
             else if (digits.startsWith('0')) digits = digits.substring(1);
             return digits;
          };
          
          const normalizedInputPhone = normalizePhone(input);

          const foundUser = accounts.find((acc: any) => {
              const isEmailMatch = acc.email && acc.email.toLowerCase() === input.toLowerCase();
              const isPhoneMatch = Boolean(normalizedInputPhone && normalizePhone(acc.telpon) === normalizedInputPhone);
              return (isEmailMatch || isPhoneMatch) && acc.password === inputPassword;
          });

          if (foundUser) {
              const idParts = foundUser.idAccount ? foundUser.idAccount.split('-') : [];
              const roleCode = idParts.length > 1 ? idParts[1] : 'PG';
              let mappedRole = 'student'; 
              
              if (roleCode === 'WS') mappedRole = 'student'; 
              else if (roleCode === 'GR') mappedRole = 'teacher'; 
              else if (roleCode === 'ST') mappedRole = 'internal'; 
              else if (roleCode === 'AD') mappedRole = 'admin'; 
              else if (foundUser.sebagai === 'admin') mappedRole = 'admin';
              else if (foundUser.sebagai === 'staff') mappedRole = 'internal';
              else if (foundUser.sebagai === 'teacher') mappedRole = 'teacher';

              const aksesArray = foundUser.akses ? (typeof foundUser.akses === 'string' ? JSON.parse(foundUser.akses) : foundUser.akses) : [];

              const userSession = {
                  name: foundUser.nama, email: foundUser.email, telpon: foundUser.telpon,
                  role: mappedRole, originalRole: foundUser.sebagai, id: foundUser.idAccount,
                  uniquecode: foundUser.uniquecode || '', password: foundUser.password, createdAt: foundUser.createdAt || new Date().toISOString(),
                  akses: aksesArray
              };

              saveAccountToHistory(userSession); 
              setUser(userSession); localStorage.setItem('user', JSON.stringify(userSession));
          } else { throw new Error("Email/No.HP atau password salah."); }
      } catch (err: any) {
          let msg = err.message; if (msg === 'Failed to fetch') msg = "Gagal terhubung ke Server."; setErrorMsg(msg);
      } finally { setIsLoading(false); }
  };

  if (user) {
      if (user.role === 'admin' || user.role === 'administrator') {
          if (!location.pathname.startsWith('/admin')) {
             setTimeout(() => navigate('/admin', { replace: true }), 0);
          }
          return <div className="h-screen w-full bg-slate-50 dark:bg-slate-950"></div>;
      }
      
      // All employee roles go to DashboardEmployee
      if (['internal', 'staff', 'teacher', 'employee', 'guru', 'pengajar'].includes(user.role)) {
          return <div className="p-8 text-center mt-20 text-slate-800 dark:text-slate-200">Dashboard Pegawai (Dalam Pengembangan) <button onClick={onLogout} className="text-blue-500 underline ml-4">Logout</button></div>;
      }
      
      return <div className="p-8 text-center mt-20 text-slate-800 dark:text-slate-200">Dashboard User (Dalam Pengembangan) <button onClick={onLogout} className="text-blue-500 underline ml-4">Logout</button></div>;
  }

  const getInitials = (name: string) => {
      return name ? name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase() : '??';
  };

  return (
    <div className="flex flex-col md:flex-row bg-slate-50 dark:bg-slate-950 w-full min-h-screen" dir={language === 'ar' ? 'rtl' : 'ltr'}>
        
        {/* LEFT SIDE (Branding - Full Height on Desktop) */}
        <div className="w-full md:w-5/12 lg:w-1/2 bg-emerald-900 relative flex flex-col p-5 sm:p-8 md:p-12 text-white overflow-hidden shrink-0 min-h-[28vh] sm:min-h-[35vh] md:min-h-screen pb-14 md:pb-12 justify-between">
            <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay" style={{ backgroundImage: `url('${ASSETS.loginBackground}')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-900/80 to-transparent"></div>
            
            {/* Animated Ambient Shapes */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-emerald-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-teal-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>

            {/* Top Bar for Mobile */}
            <div className="relative z-20 flex md:hidden justify-between items-center w-full">
                <button 
                  onClick={() => navigate('/')}
                  className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full transition-colors text-white"
                >
                  <Icons.arrowLeft />
                </button>
                <div className="text-[9px] font-bold tracking-widest uppercase text-emerald-200/80 bg-black/20 px-2.5 py-1 rounded-full backdrop-blur-md">Portal Akademik</div>
            </div>

            <div className="relative z-10 flex items-center justify-center md:justify-start gap-3 mt-4 md:mt-0">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-full p-2 shadow-[0_0_30px_rgba(16,185,129,0.3)] relative group shrink-0">
                    <img src={ASSETS.logo} alt="Logo" className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div className="hidden md:block">
                    <h1 className="text-xl md:text-3xl font-lora font-bold tracking-tight text-white drop-shadow-md">Minnatul Huda</h1>
                    <p className="hidden md:block text-emerald-300 text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase mt-0.5">Portal Akademik</p>
                </div>
            </div>

            <div className="relative z-10 hidden md:flex flex-col mt-auto pb-8">
                <blockquote className="space-y-6">
                    <p className="text-3xl lg:text-4xl font-lora font-medium leading-tight text-emerald-50 max-w-lg drop-shadow-lg">
                        "Pendidikan adalah senjata paling mematikan di dunia, karena dengan pendidikan, Anda dapat mengubah dunia."
                    </p>
                    <div className="w-12 h-1.5 bg-emerald-500 rounded-full"></div>
                    <footer className="text-emerald-400 font-bold tracking-wider text-sm uppercase">
                        — Membangun Generasi Rabbani
                    </footer>
                </blockquote>
            </div>

            <div className="relative z-10 block md:hidden mt-auto pb-2 text-center">
                <h2 className="text-2xl font-bold font-lora drop-shadow-lg leading-tight text-white mb-1">
                    {isForgotPass ? "Pemulihan Akun" : (isLogin ? (showHistory && savedAccounts.length > 0 ? "Selamat Datang" : t.login_title) : t.register_title)}
                </h2>
                <p className="text-emerald-100/90 text-xs font-medium max-w-[250px] mx-auto leading-relaxed">
                    {isForgotPass ? "Dapatkan kembali akses Anda." : (isLogin ? t.login_desc : t.register_desc)}
                </p>
            </div>
        </div>

        {/* RIGHT SIDE (Form Area) */}
        <div className="w-full md:w-7/12 lg:w-1/2 flex flex-col items-center justify-center p-5 sm:p-8 md:p-12 lg:px-24 relative min-h-max bg-white dark:bg-slate-950 rounded-t-[2rem] md:rounded-none -mt-6 md:mt-0 shadow-[0_-15px_40px_rgb(0,0,0,0.15)] md:shadow-none z-20 flex-1">
            
            {/* Grabber indicator for mobile */}
            <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full absolute top-3 left-1/2 -translate-x-1/2 md:hidden"></div>
            {/* Back to Home Button (Desktop Only) */}
            <button 
                onClick={() => navigate('/')}
                className="hidden md:flex absolute top-6 right-6 md:top-8 md:right-8 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 items-center gap-2 text-xs font-bold transition-all bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-full shadow-sm hover:shadow-emerald-500/20 z-10"
            >
                <Icons.arrowLeft /> <span>Kembali ke Beranda</span>
            </button>

            <div className="w-full max-w-[420px] md:space-y-8 mt-2 md:mt-0 animate-fade-in-up pb-6 md:pb-0">
                
                {/* HEADINGS FOR DESKTOP */}
                <div className="hidden md:block space-y-3">
                    <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 dark:text-slate-100 font-lora tracking-tight">
                        {isForgotPass ? "Pemulihan Akun" : (isLogin ? (showHistory && savedAccounts.length > 0 ? "Masuk ke Akun Anda" : t.login_title) : t.register_title)}
                    </h2>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm leading-relaxed">
                        {isForgotPass ? "Jangan khawatir, kami akan membantu Anda mendapatkan kembali akses ke akun Anda." : (isLogin ? "Silakan masukkan detail login Anda untuk melanjutkan ke dashboard akademik." : "Buat akun baru untuk mengakses seluruh layanan akademik sekolah.")}
                    </p>
                </div>

                {/* --- FORGOT PASSWORD VIEW --- */}
                {isForgotPass ? (
                    <div className="animate-fade-in-fast max-w-sm mx-auto w-full">
                        <button onClick={() => { setIsForgotPass(false); setErrorMsg(''); }} className="flex items-center text-slate-500 hover:text-emerald-600 font-bold text-sm mb-6 transition-colors">
                            <Icons.arrowLeft /> <span className="ml-2">Kembali ke Login</span>
                        </button>

                        <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-center">
                            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600 dark:text-blue-300">
                                <Icons.key />
                            </div>
                            <h4 className="font-bold text-blue-700 dark:text-blue-300 text-sm">Lupa Kata Sandi?</h4>
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                Masukkan email yang terdaftar. Kami akan mengirimkan kata sandi Anda melalui email tersebut.
                            </p>
                        </div>

                        <form onSubmit={handleForgotPassword} className="space-y-6">
                            <div className="relative w-full">
                                <input 
                                    type="email" 
                                    id="forgotEmail" 
                                    name="forgotEmail" 
                                    placeholder=" " 
                                    className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm" 
                                    value={forgotEmail} 
                                    onChange={(e) => setForgotEmail(e.target.value)} 
                                    required 
                                />
                                <label htmlFor="forgotEmail" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">Email Terdaftar</label>
                            </div>

                            {errorMsg && (
                                <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg text-center font-bold">
                                    {errorMsg}
                                </div>
                            )}

                            <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center text-sm">
                                {isLoading ? <Icons.spin /> : "Kirim Kata Sandi"}
                            </button>
                        </form>
                    </div>
                ) : (
                    /* --- NORMAL LOGIN / REGISTER / HISTORY FLOW --- */
                    <>
                        {/* REGISTRATION SUCCESS VIEW */}
                        {regSuccess ? (
                            <div className="animate-fade-in-fast max-w-sm mx-auto w-full text-center">
                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Icons.rocket />
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-800 dark:text-emerald-400 mb-2 font-lora">{t.reg_success_title}</h3>
                                <p className="text-slate-600 dark:text-slate-300 text-sm mb-8 leading-relaxed">
                                    {t.reg_success_desc}
                                </p>
                                
                                <div className="text-left space-y-4 mb-8">
                                    {formData.role === 'employee' ? (
                                        <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                                            <div className="w-8 h-8 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                                                <Icons.user />
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Akun Pegawai</p>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400">Verifikasi NIP & Email berhasil. Silakan login untuk akses dashboard internal.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                                                <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0">
                                                    <Icons.school />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Identifikasi Unit</p>
                                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Sistem mendeteksi unit sekolah siswa berdasarkan NISN.</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                                                <div className="w-8 h-8 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                                                    <Icons.bill />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">Generate Tagihan</p>
                                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Tagihan biaya (Tetap/Semester/Bulanan) otomatis dibuat.</p>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <button 
                                    onClick={() => { setRegSuccess(false); setIsLogin(true); }}
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-transform active:scale-95"
                                >
                                    {t.btn_goto_login}
                                </button>
                            </div>
                        ) : (
                            <>
                                {isLogin && showHistory && savedAccounts.length > 0 ? (
                                    /* HISTORY LIST */
                                    <div className="animate-fade-in-fast w-full max-w-sm mx-auto">
                                        <p className="text-center text-slate-500 mb-6 text-sm">Klik salah satu akun untuk login otomatis</p>
                                        
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            {savedAccounts.map((acc: any) => (
                                                <div 
                                                    key={acc.id} 
                                                    onClick={() => handleQuickLogin(acc)}
                                                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-center relative group cursor-pointer hover:shadow-lg hover:border-emerald-200 hover:bg-emerald-50/20 transition-all duration-300"
                                                >
                                                    <button 
                                                        onClick={(e) => removeAccountFromHistory(acc.id, e)}
                                                        className="absolute top-2 right-2 text-slate-300 hover:text-red-500 transition-colors p-1"
                                                        title="Hapus akun ini"
                                                    >
                                                        <Icons.trash />
                                                    </button>
                                                    
                                                    <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center text-xl font-bold mb-3 overflow-hidden border-2 border-white dark:border-slate-700 shadow-sm group-hover:scale-110 transition-transform">
                                                        {getInitials(acc.name)}
                                                    </div>
                                                    <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm text-center line-clamp-1">{acc.name}</h4>
                                                    <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded mt-1">{acc.role === 'student' ? 'Wali Santri' : acc.role}</span>
                                                </div>
                                            ))}
                                            
                                            <button 
                                                onClick={() => setShowHistory(false)}
                                                className="bg-slate-50 dark:bg-slate-800/50 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-center text-slate-400 hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50/10 transition-all duration-300"
                                            >
                                                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-2">
                                                    <Icons.plus />
                                                </div>
                                                <span className="text-xs font-bold">Masuk Akun Lain</span>
                                            </button>
                                        </div>

                                        {isLoading && (
                                            <div className="text-center mb-4">
                                                <span className="inline-flex items-center text-emerald-600 font-bold text-sm animate-pulse">
                                                    <Icons.spin />
                                                    <span className="ml-2">Memverifikasi Akun...</span>
                                                </span>
                                            </div>
                                        )}

                                        {errorMsg && (
                                            <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-lg text-center font-bold">
                                                {errorMsg}
                                            </div>
                                        )}

                                        <div className="text-center">
                                            <button onClick={() => setShowHistory(false)} className="text-sm text-slate-500 hover:text-emerald-600 font-bold underline">
                                                Gunakan Akun Lain
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    /* STANDARD LOGIN / REGISTER */
                                    <>
                                        {/* TABS DISABLED TEMPORARILY
                                        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-6 self-center w-full max-w-xs">
                                            <button onClick={() => navigate('/login')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${isLogin ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>{t.btn_login}</button>
                                            <button onClick={() => navigate('/daftar')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${!isLogin ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>{t.btn_register}</button>
                                        </div>
                                        */}

                                        {errorMsg && (
                                            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded-2xl border border-red-200/50 dark:border-red-800/50 text-center animate-fade-in-fast flex items-center justify-center gap-2 shadow-sm">
                                                <Icons.info />
                                                <span className="text-xs font-bold leading-tight max-w-[90%]">{errorMsg}</span>
                                            </div>
                                        )}

                                        {isLogin ? (
                                            <LoginForm 
                                              loginData={loginData}
                                              handleLoginChange={handleLoginChange}
                                              handleLogin={handleLogin}
                                              showPassword={showPassword}
                                              setShowPassword={setShowPassword}
                                              isLoading={isLoading}
                                              savedAccounts={savedAccounts}
                                              setShowHistory={setShowHistory}
                                              setIsForgotPass={setIsForgotPass}
                                              t={t}
                                            />
                                        ) : (
                                            <DaftarForm 
                                              formData={formData}
                                              handleChange={handleChange}
                                              handleRegister={handleRegister}
                                              ROLES={ROLES}
                                              currentRoleConfig={currentRoleConfig}
                                              isPhoneValid={isPhoneValid}
                                              phoneError={phoneError}
                                              otpSent={otpSent}
                                              otpVerified={otpVerified}
                                              timer={timer}
                                              handleSendOTP={handleSendOTP}
                                              showPassword={showPassword}
                                              setShowPassword={setShowPassword}
                                              showConfirmPassword={showConfirmPassword}
                                              setShowConfirmPassword={setShowConfirmPassword}
                                              passwordCriteria={passwordCriteria}
                                              isPasswordValid={isPasswordValid}
                                              isTermsAccepted={isTermsAccepted}
                                              setIsTermsAccepted={setIsTermsAccepted}
                                              isLoading={isLoading}
                                              setOtpSent={setOtpSent}
                                              setTimer={setTimer}
                                              setGeneratedOtp={setGeneratedOtp}
                                              t={t}
                                            />
                                        )}
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}

            </div>
        </div>
    </div>
  );
};

export default MainAkun;
