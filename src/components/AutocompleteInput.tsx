
import React, { useState, useEffect, useRef } from 'react';

interface Option {
  id: string;
  name: string;
}

interface AutocompleteInputProps {
  label: string;
  name: string;
  value: string;
  options: Option[];
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelect: (item: Option) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string; // Allow custom classes
}

const ChevronDownIcon = () => (
  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
  </svg>
);

const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  label,
  name,
  value,
  options,
  onChange,
  onSelect,
  disabled = false,
  placeholder = "Pilih...",
  className = ""
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState<Option[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Filter options based on user input
  useEffect(() => {
    if (!options) {
        setFilteredOptions([]);
        return;
    }
    if (value) {
      const lowerVal = value.toLowerCase();
      setFilteredOptions(options.filter(opt => opt.name.toLowerCase().includes(lowerVal)));
    } else {
      setFilteredOptions(options);
    }
  }, [value, options]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSelect = (item: Option) => {
    onSelect(item);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={wrapperRef}>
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
          onFocus={() => setIsOpen(true)}
          disabled={disabled}
          placeholder=" "
          autoComplete="off"
          className={`
            peer w-full px-4 pt-6 pb-2
            rounded-xl border border-slate-300 dark:border-slate-700
            bg-slate-50 dark:bg-slate-800
            text-slate-900 dark:text-slate-100
            focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40
            outline-none transition-all
            ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-900' : ''}
            ${className}
          `}
        />
        <label
          htmlFor={name}
          className={`
            absolute left-4 top-2
            text-slate-500 dark:text-slate-400
            text-xs font-bold
            pointer-events-none
            transition-all duration-200
            peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal
            peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold
          `}
        >
          {label || placeholder}
        </label>
        
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-200" style={{ transform: isOpen ? 'rotate(180deg) translateY(50%)' : 'translateY(-50%)' }}>
          <ChevronDownIcon />
        </div>
      </div>

      {/* Dropdown Popup */}
      {isOpen && !disabled && filteredOptions.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl animate-fade-in-down scrollbar-hide">
          {filteredOptions.map((item) => (
            <li
              key={item.id}
              onClick={() => handleSelect(item)}
              className="px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 cursor-pointer border-b border-gray-50 dark:border-slate-800 last:border-none"
            >
              {item.name}
            </li>
          ))}
        </ul>
      )}
      
      {isOpen && !disabled && filteredOptions.length === 0 && value && (
         <div className="absolute z-50 w-full mt-1 p-3 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg text-sm text-center text-slate-400">
             Tidak ditemukan
         </div>
      )}
    </div>
  );
};

export default AutocompleteInput;
