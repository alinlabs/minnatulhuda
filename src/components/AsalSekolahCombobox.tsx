import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { TtlCache } from '../utils/mediaCache';

const schoolSearchCache = new TtlCache<any[]>({
  storagePrefix: 'mh-sekolah-v1',
  ttlMs: 30 * 60 * 1000,
});

interface AsalSekolahComboboxProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: any) => void;
  required?: boolean;
  className?: string;
}

const AsalSekolahCombobox: React.FC<AsalSekolahComboboxProps> = ({
  label,
  name,
  value,
  onChange,
  required = false,
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLUListElement>(null);
  const [dropdownStyles, setDropdownStyles] = useState<React.CSSProperties>({});
  
  // Debounce API call with cache
  useEffect(() => {
    if (!value || value.length < 3) {
      setOptions([]);
      return;
    }

    const queryKey = value.trim().toLowerCase();
    const cached = schoolSearchCache.get(queryKey);
    if (cached) {
      setOptions(cached);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const result = await schoolSearchCache.getOrLoad(
          queryKey,
          async () => {
            const res = await fetch(`https://api-sekolah-indonesia.vercel.app/sekolah/s?sekolah=${encodeURIComponent(value.trim())}`);
            if (!res.ok) return [];
            const data = await res.json();
            return Array.isArray(data.dataSekolah) ? data.dataSekolah : [];
          },
          (items) => items.length > 0
        );
        if (!cancelled) setOptions(result);
      } catch (err) {
        console.error(err);
        if (!cancelled) setOptions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value]);

  const updatePosition = () => {
    if (wrapperRef.current && popupRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        setDropdownStyles({
            position: 'fixed',
            top: rect.bottom + 4,
            left: rect.left,
            width: rect.width,
            zIndex: 9999999
        });
    }
  };

  useEffect(() => {
    if (isOpen) {
        updatePosition();
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        
        // requestAnimationFrame as a fallback to ensure position is correct right after render
        requestAnimationFrame(updatePosition);
    }
    return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, options, loading]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideWrapper = wrapperRef.current && !wrapperRef.current.contains(event.target as Node);
      const isOutsidePopup = popupRef.current && !popupRef.current.contains(event.target as Node);
      
      if (isOutsideWrapper && isOutsidePopup) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (item: any) => {
    onChange({ target: { name, value: item.sekolah } });
    setIsOpen(false);
  };

  // Calculate initial styles instead of relying on useEffect for first render
  const initialStyles: React.CSSProperties = wrapperRef.current ? {
    position: 'fixed',
    top: wrapperRef.current.getBoundingClientRect().bottom + 4,
    left: wrapperRef.current.getBoundingClientRect().left,
    width: wrapperRef.current.getBoundingClientRect().width,
    zIndex: 9999999
  } : {};
  
  const mergedStyles = dropdownStyles.position ? dropdownStyles : initialStyles;

  return (
    <div className={`relative w-full ${className}`} ref={wrapperRef}>
      <div className="relative">
        <input
          type="text"
          id={name}
          name={name}
          value={value}
          onChange={(e) => {
            onChange(e);
            setIsOpen(true);
          }}
          onClick={() => setIsOpen(true)}
          placeholder=" "
          autoComplete="off"
          required={required}
          className={`
            peer w-full px-4 pt-6 pb-2
            rounded-xl border border-emerald-100/50 dark:border-slate-700
            bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
            text-slate-900 dark:text-slate-100
            focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
            outline-none shadow-sm
          `}
        />
        <label
          htmlFor={name}
          className={`
            absolute left-4 top-2
            text-xs font-bold
            pointer-events-none
            ${value || isOpen ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}
            peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal
            peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold
          `}
        >
          {label}
        </label>
      </div>

      {isOpen && typeof document !== 'undefined' && (value.length >= 3) && createPortal(
        <ul 
          ref={popupRef}
          style={mergedStyles}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto scrollbar-hide py-1 m-0 list-none p-0"
        >
          {loading ? (
            <li className="px-4 py-3 text-sm text-center text-slate-400">
               Mencari sekolah...
            </li>
          ) : options.length > 0 ? (
            options.map((item, idx) => (
              <li
                key={item.id || idx}
                onClick={() => handleSelect(item)}
                className="px-4 py-2 text-sm cursor-pointer border-b border-slate-50 dark:border-slate-800/50 last:border-none text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-900/20 dark:hover:text-emerald-400"
              >
                <div className="font-semibold">{item.sekolah}</div>
                <div className="text-xs text-slate-500">
                   {item.bentuk} • {item.alamat_jalan}, {item.kabupaten_kota}, {item.propinsi}
                </div>
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-sm text-center text-slate-400">
              Tidak ditemukan. Anda tetap bisa menggunakan "{value}"
            </li>
          )}
        </ul>,
        document.body
      )}
    </div>
  );
};

export default AsalSekolahCombobox;
