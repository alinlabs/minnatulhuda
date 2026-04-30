import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

export interface ComboboxOption {
  value: string | number;
  label: string;
  [key: string]: any;
}

interface ComboboxProps {
  label: string;
  name: string;
  value: string | number;
  options: ComboboxOption[];
  onChange?: (e: any) => void;
  onSelectCallback?: (item: ComboboxOption) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

const Combobox: React.FC<ComboboxProps> = ({
  label,
  name,
  value,
  options,
  onChange,
  onSelectCallback,
  disabled = false,
  placeholder = "Pilih...",
  className = "",
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLUListElement>(null);
  const [dropdownStyles, setDropdownStyles] = useState<React.CSSProperties>({});

  const selectedOption = options.find(opt => opt.value === value) || null;
  const displayValue = isOpen ? query : (selectedOption ? selectedOption.label : "");

  const filteredOptions = query === "" 
    ? options 
    : options.filter(opt => opt.label.toLowerCase().includes(query.toLowerCase()));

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
        
        // Ensure position is correct right after render
        requestAnimationFrame(updatePosition);
    }
    return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, filteredOptions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isOutsideWrapper = wrapperRef.current && !wrapperRef.current.contains(event.target as Node);
      const isOutsidePopup = popupRef.current && !popupRef.current.contains(event.target as Node);
      
      if (isOutsideWrapper && isOutsidePopup) {
        setIsOpen(false);
        if (!selectedOption) setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedOption]);

  const handleSelect = (item: ComboboxOption) => {
    if (onChange) {
      onChange({ target: { name, value: item.value } });
    }
    if (onSelectCallback) {
      onSelectCallback(item);
    }
    setQuery("");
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
          value={displayValue}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            if (value !== "") {
              if (onChange) onChange({ target: { name, value: '' } });
            }
          }}
          onClick={() => !disabled && setIsOpen(true)}
          disabled={disabled}
          placeholder=" "
          autoComplete="off"
          required={required && !value}
          className={`
            peer w-full px-4 pt-6 pb-2
            rounded-xl border border-emerald-100/50 dark:border-slate-700
            bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
            text-slate-900 dark:text-slate-100
            focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20
            outline-none shadow-sm
            ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100/50 dark:bg-slate-900/50' : ''}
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
          {label || placeholder}
        </label>
        
        <div 
          onClick={() => !disabled && setIsOpen(!isOpen)}
          className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400" 
          style={{ transform: isOpen ? 'rotate(180deg) translateY(50%)' : 'translateY(-50%)' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </div>
      </div>

      {isOpen && !disabled && typeof document !== 'undefined' && createPortal(
        <ul 
          ref={popupRef}
          style={mergedStyles}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto scrollbar-hide py-1 m-0 list-none p-0"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((item) => (
              <li
                key={item.value}
                onClick={() => handleSelect(item)}
                className={`
                  px-4 py-2 text-sm cursor-pointer border-b border-slate-50 dark:border-slate-800/50 last:border-none
                  ${value === item.value ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 font-medium' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}
                `}
              >
                {item.label}
              </li>
            ))
          ) : (
            <li className="px-4 py-3 text-sm text-center text-slate-400">
              Tidak ditemukan
            </li>
          )}
        </ul>,
        document.body
      )}
    </div>
  );
};

export default Combobox;

