import type { ViceCurrency, ViceLanguage } from '../utils/preferencesLogic';
import type { CurrencyOptionMeta, LanguageOption } from './types';

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  {
    code: 'es',
    nativeName: 'Español',
    label: 'Español',
    shortCode: 'ES',
  },
  {
    code: 'en',
    nativeName: 'English',
    label: 'English',
    shortCode: 'EN',
  },
];

const CURRENCY_META_BY_LANGUAGE: Record<ViceLanguage, readonly CurrencyOptionMeta[]> = {
  es: [
    { code: 'ARS', name: 'Peso argentino', regionLabel: 'Argentina' },
    { code: 'USD', name: 'Dólar estadounidense', regionLabel: 'Estados Unidos' },
    { code: 'EUR', name: 'Euro', regionLabel: 'Unión Europea' },
    { code: 'BRL', name: 'Real brasileño', regionLabel: 'Brasil' },
    { code: 'CLP', name: 'Peso chileno', regionLabel: 'Chile' },
    { code: 'COP', name: 'Peso colombiano', regionLabel: 'Colombia' },
    { code: 'MXN', name: 'Peso mexicano', regionLabel: 'México' },
    { code: 'PEN', name: 'Sol peruano', regionLabel: 'Perú' },
    { code: 'UYU', name: 'Peso uruguayo', regionLabel: 'Uruguay' },
  ],
  en: [
    { code: 'ARS', name: 'Argentine peso', regionLabel: 'Argentina' },
    { code: 'USD', name: 'US dollar', regionLabel: 'United States' },
    { code: 'EUR', name: 'Euro', regionLabel: 'European Union' },
    { code: 'BRL', name: 'Brazilian real', regionLabel: 'Brazil' },
    { code: 'CLP', name: 'Chilean peso', regionLabel: 'Chile' },
    { code: 'COP', name: 'Colombian peso', regionLabel: 'Colombia' },
    { code: 'MXN', name: 'Mexican peso', regionLabel: 'Mexico' },
    { code: 'PEN', name: 'Peruvian sol', regionLabel: 'Peru' },
    { code: 'UYU', name: 'Uruguayan peso', regionLabel: 'Uruguay' },
  ],
};

export function getCurrencyOptions(language: ViceLanguage): readonly CurrencyOptionMeta[] {
  return CURRENCY_META_BY_LANGUAGE[language] ?? CURRENCY_META_BY_LANGUAGE.es;
}

export function getCurrencyMeta(
  currency: ViceCurrency,
  language: ViceLanguage,
): CurrencyOptionMeta {
  const list = getCurrencyOptions(language);
  return (
    list.find((item) => item.code === currency) ??
    CURRENCY_META_BY_LANGUAGE.es[0]
  );
}

export function getLanguageOption(language: ViceLanguage): LanguageOption {
  return LANGUAGE_OPTIONS.find((item) => item.code === language) ?? LANGUAGE_OPTIONS[0];
}
