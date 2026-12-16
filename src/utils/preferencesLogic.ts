export type ViceThemeMode = 'dark' | 'light';
export type ViceMotionPreference = 'system' | 'reduce';
export type ViceLanguage = 'es' | 'en';
export type ViceCurrency =
  | 'ARS'
  | 'USD'
  | 'EUR'
  | 'BRL'
  | 'CLP'
  | 'COP'
  | 'MXN'
  | 'PEN'
  | 'UYU';

export const VICE_LANGUAGES: readonly ViceLanguage[] = ['es', 'en'];

export const VICE_CURRENCIES: readonly ViceCurrency[] = [
  'ARS',
  'USD',
  'EUR',
  'BRL',
  'CLP',
  'COP',
  'MXN',
  'PEN',
  'UYU',
];

export interface VicePreferences {
  theme: ViceThemeMode;
  motion: ViceMotionPreference;
  language: ViceLanguage;
  currency: ViceCurrency;
}

export const VICE_PREFERENCES_STORAGE_KEY = 'vice_preferences_v1';

export const DEFAULT_VICE_PREFERENCES: VicePreferences = {
  theme: 'light',
  motion: 'system',
  language: 'es',
  currency: 'ARS',
};

export function isViceLanguage(value: unknown): value is ViceLanguage {
  return typeof value === 'string' && (VICE_LANGUAGES as readonly string[]).includes(value);
}

export function isViceCurrency(value: unknown): value is ViceCurrency {
  return typeof value === 'string' && (VICE_CURRENCIES as readonly string[]).includes(value);
}

export function resolveHtmlLang(language: ViceLanguage): 'es-AR' | 'en' {
  return language === 'en' ? 'en' : 'es-AR';
}

/**
 * Sanitiza las preferencias de experiencia y región persistidas en el navegador.
 * Nunca guarda ni acepta datos personales, tokens, credenciales o información de pago.
 */
export function sanitizeVicePreferences(raw: unknown): VicePreferences {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_VICE_PREFERENCES };
  }

  const candidate = raw as Record<string, unknown>;
  const theme: ViceThemeMode =
    candidate.theme === 'light' || candidate.theme === 'dark'
      ? candidate.theme
      : DEFAULT_VICE_PREFERENCES.theme;

  const motion: ViceMotionPreference =
    candidate.motion === 'reduce' || candidate.motion === 'system'
      ? candidate.motion
      : DEFAULT_VICE_PREFERENCES.motion;

  const language: ViceLanguage = isViceLanguage(candidate.language)
    ? candidate.language
    : DEFAULT_VICE_PREFERENCES.language;

  const currency: ViceCurrency = isViceCurrency(candidate.currency)
    ? candidate.currency
    : DEFAULT_VICE_PREFERENCES.currency;

  return { theme, motion, language, currency };
}

export function parseStoredPreferences(rawJson: string | null): VicePreferences {
  if (!rawJson) return { ...DEFAULT_VICE_PREFERENCES };
  try {
    return sanitizeVicePreferences(JSON.parse(rawJson));
  } catch {
    return { ...DEFAULT_VICE_PREFERENCES };
  }
}

export function serializePreferences(prefs: VicePreferences): string {
  const clean = sanitizeVicePreferences(prefs);
  return JSON.stringify(clean);
}

export function createDefaultPreferences(): VicePreferences {
  return { ...DEFAULT_VICE_PREFERENCES };
}

/**
 * Determina si las animaciones decorativas deben desactivarse.
 * Siempre respeta la configuración de accesibilidad del sistema operativo.
 */
export function resolveEffectiveReducedMotion(
  preference: ViceMotionPreference,
  osPrefersReducedMotion: boolean,
): boolean {
  return osPrefersReducedMotion || preference === 'reduce';
}
