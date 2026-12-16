import { MotionConfig } from 'motion/react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createDefaultPreferences,
  isViceCurrency,
  isViceLanguage,
  parseStoredPreferences,
  resolveEffectiveReducedMotion,
  resolveHtmlLang,
  serializePreferences,
  VICE_PREFERENCES_STORAGE_KEY,
  type ViceCurrency,
  type ViceLanguage,
  type ViceMotionPreference,
  type VicePreferences,
  type ViceThemeMode,
} from '../utils/preferencesLogic';

export interface ThemeContextValue {
  theme: ViceThemeMode;
  isDark: boolean;
  setTheme: (theme: ViceThemeMode) => void;
  toggleTheme: () => void;
  motionPreference: ViceMotionPreference;
  setMotionPreference: (motion: ViceMotionPreference) => void;
  language: ViceLanguage;
  setLanguage: (language: ViceLanguage) => void;
  currency: ViceCurrency;
  setCurrency: (currency: ViceCurrency) => void;
  osPrefersReducedMotion: boolean;
  effectiveReducedMotion: boolean;
  resetPreferences: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readInitialPreferences(): VicePreferences {
  if (typeof window === 'undefined') {
    return createDefaultPreferences();
  }
  try {
    return parseStoredPreferences(window.localStorage.getItem(VICE_PREFERENCES_STORAGE_KEY));
  } catch {
    return createDefaultPreferences();
  }
}

function applyDocumentThemeState(
  theme: ViceThemeMode,
  reducedMotion: boolean,
  language: ViceLanguage,
) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.lang = resolveHtmlLang(language);
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  root.dataset.motion = reducedMotion ? 'reduced' : 'full';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<VicePreferences>(readInitialPreferences);
  const [osPrefersReducedMotion, setOsPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setOsPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const effectiveReducedMotion = resolveEffectiveReducedMotion(
    preferences.motion,
    osPrefersReducedMotion,
  );

  useEffect(() => {
    applyDocumentThemeState(preferences.theme, effectiveReducedMotion, preferences.language);
    try {
      window.localStorage.setItem(
        VICE_PREFERENCES_STORAGE_KEY,
        serializePreferences(preferences),
      );
    } catch {
      // Storage deshabilitado en modo privado estricto: mantener estado en memoria.
    }
  }, [preferences, effectiveReducedMotion]);

  const setTheme = useCallback((theme: ViceThemeMode) => {
    setPreferences((prev) => ({ ...prev, theme }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setMotionPreference = useCallback((motion: ViceMotionPreference) => {
    setPreferences((prev) => ({ ...prev, motion }));
  }, []);

  const setLanguage = useCallback((language: ViceLanguage) => {
    if (!isViceLanguage(language)) return;
    setPreferences((prev) => ({ ...prev, language }));
  }, []);

  const setCurrency = useCallback((currency: ViceCurrency) => {
    if (!isViceCurrency(currency)) return;
    setPreferences((prev) => ({ ...prev, currency }));
  }, []);

  const resetPreferences = useCallback(() => {
    setPreferences(createDefaultPreferences());
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: preferences.theme,
      isDark: preferences.theme === 'dark',
      setTheme,
      toggleTheme,
      motionPreference: preferences.motion,
      setMotionPreference,
      language: preferences.language,
      setLanguage,
      currency: preferences.currency,
      setCurrency,
      osPrefersReducedMotion,
      effectiveReducedMotion,
      resetPreferences,
    }),
    [
      preferences.theme,
      preferences.motion,
      preferences.language,
      preferences.currency,
      setTheme,
      toggleTheme,
      setMotionPreference,
      setLanguage,
      setCurrency,
      osPrefersReducedMotion,
      effectiveReducedMotion,
      resetPreferences,
    ],
  );

  return (
    <ThemeContext.Provider value={value}>
      <MotionConfig reducedMotion={effectiveReducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme debe usarse dentro de un ThemeProvider');
  }
  return ctx;
}
