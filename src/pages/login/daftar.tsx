import { useApp } from '../../context/AppContext';
import { Icons } from './icons';

export const DaftarForm = ({
  formData,
  handleChange,
  handleRegister,
  ROLES,
  currentRoleConfig,
  isPhoneValid,
  phoneError,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  passwordCriteria,
  isPasswordValid,
  isTermsAccepted,
  setIsTermsAccepted,
  isLoading,
  t
}: any) => {
  const { showToast } = useApp();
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
                    <p className="text-xs font-bold text-blue-700 dark:text-blue-300">{t.employee_notice_title}</p>
                    <p className="text-[11px] text-blue-600/80 dark:text-blue-400/80 leading-relaxed mt-1 font-medium">
                        {t.employee_notice_desc}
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
                {!isPhoneValid && <p className="text-[11px] text-red-500 mt-1.5 font-bold animate-fade-in-fast ml-2">{phoneError || t.validation.phone_invalid}</p>}
            </div>
        </div>
        {/* Email */}
        <div className="relative w-full">
            <input type="email" id="regEmail" name="email" placeholder=" " className="peer w-full px-5 pt-7 pb-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 font-medium text-sm md:text-base outline-none transition-all shadow-sm" value={formData.email} onChange={handleChange} required />
            <label htmlFor="regEmail" className="absolute left-5 top-2.5 text-slate-400 dark:text-slate-500 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold">{t.email_label} <span className="text-emerald-500">*</span></label>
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
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">{t.password_rules_title}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4">
                {[
                    { valid: passwordCriteria.hasMinLength, label: t.validation.pass_min },
                    { valid: passwordCriteria.hasUpper, label: t.validation.pass_upper },
                    { valid: passwordCriteria.hasLower, label: t.validation.pass_lower },
                    { valid: passwordCriteria.hasNumber, label: t.validation.pass_number },
                    { valid: passwordCriteria.hasSpecial, label: t.validation.pass_special },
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
                {t.agree_terms} <a href="#" onClick={(e) => { e.preventDefault(); showToast(t.terms_toast, 'info'); }} className="text-emerald-600 dark:text-emerald-400 font-bold hover:text-emerald-700 transition-colors">{t.terms_privacy}</a>
            </label>
        </div>
        <button type="submit" disabled={isLoading || !isPasswordValid || !isTermsAccepted} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-600/30 transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center text-sm">{isLoading ? <Icons.spin /> : t.btn_register}</button>
    </form>
  );
};
