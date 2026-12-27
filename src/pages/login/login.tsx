import React from 'react';
import { Icons } from './icons';

export const LoginForm = ({
  loginData,
  handleLoginChange,
  handleLogin,
  showPassword,
  setShowPassword,
  isLoading,
  savedAccounts,
  setShowHistory,
  setIsForgotPass,
  t
}: any) => {
  return (
    <div className="space-y-6 animate-fade-in-fast">
        <form onSubmit={handleLogin} className="space-y-4 md:space-y-6">
            <div className="relative w-full">
                <input type="text" id="emailOrPhone" name="emailOrPhone" placeholder=" " className="peer w-full px-5 pt-6 pb-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm" value={loginData.emailOrPhone} onChange={handleLoginChange} required />
                <label htmlFor="emailOrPhone" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-emerald-500 peer-focus:font-bold">{t.phone_label || "Email / Nomor Telepon"}</label>
            </div>
            <div className="relative w-full">
                <input type={showPassword ? "text" : "password"} id="password" name="password" placeholder=" " className="peer w-full px-5 pt-6 pb-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all font-medium text-sm md:text-base shadow-sm pr-12" value={loginData.password} onChange={handleLoginChange} required />
                <label htmlFor="password" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:text-[10px] peer-focus:text-emerald-500 peer-focus:font-bold">{t.password_label}</label>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all">{showPassword ? <Icons.eyeOff /> : <Icons.eye />}</button>
            </div>
            <div className="flex justify-between items-center sm:px-1 pt-1 md:pt-2">
                {savedAccounts.length > 0 && (
                    <button type="button" onClick={() => setShowHistory(true)} className="text-xs font-bold text-slate-500 hover:text-emerald-600 flex items-center gap-1.5 transition-colors">
                        <Icons.arrowLeft /> <span>{t.choose_saved_account}</span>
                    </button>
                )}
                
                {/* Forgot Password Button Trigger */}
                <button 
                    type="button" 
                    onClick={() => { setIsForgotPass(true); }}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 ml-auto transition-colors"
                >
                    {t.forgot_password}
                </button>
            </div>
            <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 md:py-4 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center text-sm md:mt-2">
                {isLoading ? <Icons.spin /> : t.btn_login}
            </button>
        </form>
    </div>
  );
};
