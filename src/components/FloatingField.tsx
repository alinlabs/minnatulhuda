import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';

interface FloatingInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  name: string;
  type?: string;
  className?: string;
}

export function FloatingInput({
  label,
  name,
  type = 'text',
  className = '',
  onWheel,
  ...props
}: FloatingInputProps) {
  return (
    <div className={`relative w-full ${className}`}>
      <input
        type={type}
        id={name}
        name={name}
        placeholder=" "
        onWheel={(e) => {
          if (type === 'number' && document.activeElement === e.currentTarget) {
            e.currentTarget.blur();
          }
          onWheel?.(e);
        }}
        className="
          peer w-full px-4 pt-6 pb-2
          rounded-xl border border-emerald-100/50 dark:border-slate-700
          bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
          text-slate-900 dark:text-slate-100
          focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
          outline-none transition-all shadow-sm
          disabled:opacity-50 disabled:cursor-not-allowed
        "
        {...props}
      />
      <label
        htmlFor={name}
        className="
          absolute left-4 top-2
          text-slate-500 dark:text-slate-400
          text-xs font-bold
          pointer-events-none
          transition-all duration-200
          peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal
          peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold
        "
      >
        {label}
      </label>
    </div>
  );
}

interface FloatingSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  name: string;
  options: { value: string; label: string }[];
}

export function FloatingSelect({ label, name, options, ...props }: FloatingSelectProps) {
  return (
    <div className="relative w-full">
      <div className="relative">
        <select
          id={name}
          name={name}
          className="
            peer w-full px-4 pt-6 pb-2
            rounded-xl border border-emerald-100/50 dark:border-slate-700
            bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
            text-slate-900 dark:text-slate-100
            focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
            outline-none transition-all appearance-none shadow-sm
          "
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <label
          htmlFor={name}
          className="
            absolute left-4 top-2
            text-xs font-bold text-emerald-600 dark:text-emerald-400
            pointer-events-none
          "
        >
          {label}
        </label>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
