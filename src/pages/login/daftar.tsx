import React from 'react';
import { Icons } from './icons';

export const DaftarForm = ({
  formData,
  handleChange,
  handleRegister,
  ROLES,
  currentRoleConfig,
  isPhoneValid,
  phoneError,
  otpSent,
  otpVerified,
  timer,
  handleSendOTP,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  passwordCriteria,
  isPasswordValid,
  isTermsAccepted,
  setIsTermsAccepted,
  isLoading,
  setOtpSent,
  setTimer,
  setGeneratedOtp,
  t
}: any) => {
  return (
    <form onSubmit={handleRegister} className="space-y-6 animate-fade-in-fast">
        {/* Roles */}
        <div className="relative w-full">
            <div className="relative">
                <select name="role" id="role" className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base appearance-none shadow-sm cursor-pointer" value={formData.role} onChange={handleChange}>
                    {ROLES.map((r: any) => (<option key={r.id} value={r.id} disabled={r.disabled}>{r.label}</option>))}
                </select>
                <label htmlFor="role" className="absolute left-5 top-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 pointer-events-none">{t.role_label}</label>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                    <Icons.chevronDown />
                </div>
            </div>
        </div>

        {/* INFO KHUSUS PEGAWAI */}
        {formData.role === 'employee' && (
            <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-2xl border border-blue-100/50 dark:border-blue-800/30 flex gap-3 items-start animate-fade-in-fast shadow-sm">
                <div className="mt-0.5 text-blue-500 dark:text-blue-400"><Icons.info /></div>
                <div>
                    <p className="text-xs font-bold text-blue-700 dark:text-blue-300">Khusus Pegawai & Guru</p>
                    <p className="text-[11px] text-blue-600/80 dark:text-blue-400/80 leading-relaxed mt-1 font-medium">
                        Pastikan data <strong>NIP</strong> dan <strong>Email</strong> Anda sudah didaftarkan oleh Administrator di database sekolah. Pendaftaran akan gagal jika data tidak cocok.
                    </p>
                </div>
            </div>
        )}

        {/* Unique Code */}
        {currentRoleConfig.uniqueField && (
            <div className="relative w-full animate-fade-in-fast">
                <input type="text" id="uniquecode" name="uniquecode" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm" value={formData.uniquecode} onChange={handleChange} required />
                <label htmlFor="uniquecode" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{currentRoleConfig.uniqueField} <span className="text-emerald-500">*</span></label>
            </div>
        )}
        {/* Name & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative w-full">
                <input type="text" id="regNama" name="nama" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm" value={formData.nama} onChange={handleChange} required />
                <label htmlFor="regNama" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.name_label} <span className="text-emerald-500">*</span></label>
            </div>
            <div>
                <div className="flex relative shadow-sm rounded-2xl">
                    <div className="flex items-center justify-center bg-slate-100/50 dark:bg-slate-800/50 border border-r-0 border-slate-200 dark:border-slate-700 rounded-l-2xl px-4 text-slate-500 dark:text-slate-400 font-bold text-sm select-none pt-1">+62</div>
                    <div className="relative w-full">
                        <input type="tel" id="telpon" name="telpon" placeholder=" " className={`peer w-full px-5 pt-7 pb-3 bg-slate-50/50 dark:bg-slate-800/50 border rounded-r-2xl focus:ring-2 focus:ring-emerald-500/20 font-medium text-sm md:text-base outline-none transition-all ${!isPhoneValid ? 'border-red-400 focus:border-red-500' : 'border-slate-200 dark:border-slate-700 focus:border-emerald-500'} text-slate-900 dark:text-slate-100`} value={formData.telpon} onChange={handleChange} required />
                        <label htmlFor="telpon" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.phone_label} <span className="text-emerald-500">*</span></label>
                    </div>
                </div>
                {!isPhoneValid && <p className="text-[11px] text-red-500 mt-1.5 font-bold animate-fade-in-fast ml-2">{phoneError || 'Pastikan nomor anda benar!'}</p>}
            </div>
        </div>
        {/* Email & OTP */}
        <div>
            <div className="flex gap-3 relative items-start">
                <div className="relative flex-grow">
                    <input type="email" id="regEmail" name="email" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-medium text-sm md:text-base outline-none transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm" value={formData.email} onChange={handleChange} disabled={otpSent || otpVerified} required />
                    <label htmlFor="regEmail" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.email_label} <span className="text-emerald-500">*</span></label>
                </div>
                <div className="flex-shrink-0 pt-1">
                    {otpVerified ? <div className="h-14 w-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 animate-fade-in-zoom border border-emerald-100 dark:border-emerald-800/50 shadow-sm"><Icons.checkCircle /></div> : otpSent ? <div className="flex flex-col items-end"><span className="text-sm font-bold text-emerald-600 block bg-emerald-50 px-3 py-2 rounded-xl mb-1">{timer}s</span><button type="button" onClick={()=>{setOtpSent(false);setTimer(0);setGeneratedOtp(null);handleChange({target:{name:'otpInput',value:''}} as any);}} className="text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors">Ubah Email</button></div> : <button type="button" onClick={handleSendOTP} disabled={isLoading || !formData.email} className="h-14 px-5 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white rounded-2xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">{isLoading ? <Icons.spin /> : t.btn_otp}</button>}
                </div>
            </div>
            {otpSent && !otpVerified && (
                <div className="mt-4 animate-slide-in-up bg-slate-50/50 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mb-3 font-bold text-center uppercase tracking-wider">{t.otp_sent_info}</p>
                    <input type="text" name="otpInput" value={formData.otpInput} onChange={handleChange} placeholder="- - - - - -" className="w-full text-center tracking-[1em] font-mono text-2xl py-3 border-b-2 border-emerald-500/30 focus:border-emerald-500 outline-none bg-transparent transition-colors text-slate-800 dark:text-slate-100" maxLength={6} />
                </div>
            )}
        </div>
        {/* Password */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative w-full">
                <input type={showPassword ? "text" : "password"} id="regPassword" name="password" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm pr-12" value={formData.password} onChange={handleChange} required />
                <label htmlFor="regPassword" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.password_label} <span className="text-emerald-500">*</span></label>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">{showPassword ? <Icons.eyeOff /> : <Icons.eye />}</button>
            </div>
            <div className="relative w-full">
                <input type={showConfirmPassword ? "text" : "password"} id="confirmPassword" name="confirmPassword" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm pr-12" value={formData.confirmPassword} onChange={handleChange} required />
                <label htmlFor="confirmPassword" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.confirm_password} <span className="text-emerald-500">*</span></label>
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">{showConfirmPassword ? <Icons.eyeOff /> : <Icons.eye />}</button>
            </div>
        </div>
        
        {/* Password Requirements Checklist */}
        <div className="bg-slate-50/50 dark:bg-slate-800/30 p-4 rounded-2xl border border-slate-100/80 dark:border-slate-700/50 animate-fade-in-fast">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">Ketentuan Password:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                {[
                    { valid: passwordCriteria.hasMinLength, label: "Minimal 8 Karakter" },
                    { valid: passwordCriteria.hasUpper, label: "Huruf Besar (A-Z)" },
                    { valid: passwordCriteria.hasLower, label: "Huruf Kecil (a-z)" },
                    { valid: passwordCriteria.hasNumber, label: "Harus ada Angka (0-9)" },
                    { valid: passwordCriteria.hasSpecial, label: "Harus ada Karakter (!@#)" },
                ].map((req, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center border transition-all duration-300 ${req.valid ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-200 dark:text-slate-700'}`}>
                            {req.valid && <Icons.checkSmall />}
                        </div>
                        <span className={`text-[11px] font-bold transition-colors ${req.valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                            {req.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        <div className="flex items-start gap-3 pt-2">
            <div className="flex items-center h-5 mt-0.5">
                <input type="checkbox" id="terms" checked={isTermsAccepted} onChange={(e) => setIsTermsAccepted(e.target.checked)} className="w-5 h-5 text-emerald-600 bg-slate-50 border-slate-200 rounded-md focus:ring-emerald-500 focus:ring-2 cursor-pointer transition-all" />
            </div>
            <label htmlFor="terms" className="text-xs text-slate-500 dark:text-slate-400 select-none cursor-pointer leading-relaxed font-medium">
                {t.agree_terms} <a href="#" onClick={(e) => { e.preventDefault(); alert('Modul Ketentuan Layanan sedang dalam pengembangan.'); }} className="text-emerald-600 dark:text-emerald-400 font-bold hover:text-emerald-700 transition-colors">Ketentuan Layanan & Kebijakan Privasi</a>
            </label>
        </div>
        <button type="submit" disabled={isLoading || !isPasswordValid || !otpVerified || !isTermsAccepted} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center text-sm">{isLoading ? <Icons.spin /> : t.btn_register}</button>
    </form>
  );
};
