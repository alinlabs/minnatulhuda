import {
  createContext,
  use,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Language,
  fetchTranslations,
  subscribeTranslations,
  getTranslationSnapshot,
} from '../utils/translations';
import { ToastContainer, type ToastItem, type ToastType } from '../components/Toast';
import type { ThemeMode, UserSession } from '../types';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  translationVersion: number;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  user: UserSession | null;
  setUser: (user: UserSession | null) => void;
  logout: () => void;
  showToast: (message: string, type?: ToastType) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStoredUser(): UserSession | null {
  try {
    const saved = localStorage.getItem('user');
    return saved ? (JSON.parse(saved) as UserSession) : null;
  } catch {
    return null;
  }
}

function readInitialTheme(): ThemeMode {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark' || saved === 'light') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem('language');
    if (saved === 'id' || saved === 'en' || saved === 'ar') return saved;
  } catch {
    // Ignore storage access failures
  }
  return 'id';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [languageState, setLanguageState] = useState<Language>(readInitialLanguage);
  const language = languageState;
  const setLanguage = useCallback((nextLang: Language) => {
    const resolved = nextLang === 'en' || nextLang === 'ar' ? nextLang : 'id';
    setLanguageState(resolved);
    try {
      localStorage.setItem('language', resolved);
    } catch {
      // Ignore storage failures
    }
  }, []);
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [user, setUser] = useState<UserSession | null>(readStoredUser);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextToastId = useRef(1);

  const translationVersion = useSyncExternalStore(
    subscribeTranslations,
    getTranslationSnapshot,
    getTranslationSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = language;
    if (language !== 'id') {
      void fetchTranslations(language);
    }
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  }, [navigate]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = nextToastId.current++;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      translationVersion,
      theme,
      setTheme,
      toggleTheme,
      user,
      setUser,
      logout,
      showToast,
    }),
    [language, translationVersion, theme, toggleTheme, user, logout, showToast]
  );

  return (
    <AppContext value={value}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </AppContext>
  );
}

export function useApp(): AppContextValue {
  const ctx = use(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
