import { useTheme } from '../context/ThemeContext';
import { formatArs } from '../utils/format';
import type { ViceLanguage } from '../utils/preferencesLogic';
import {
  getCurrencyMeta,
  getCurrencyOptions,
  getLanguageOption,
  LANGUAGE_OPTIONS,
} from './currencies';
import { EN_DICTIONARY } from './en';
import { ES_DICTIONARY } from './es';
import type { ViceDictionary } from './types';

export {
  getCurrencyMeta,
  getCurrencyOptions,
  getLanguageOption,
  LANGUAGE_OPTIONS,
} from './currencies';
export {
  localizeCategory,
  localizeGame,
  localizeGiftCardBrand,
  localizePlatform,
  localizeProduct,
  localizeVariant,
  localizeWorldMediaAlt,
} from './catalogTranslations';
export {
  getLocalizedFaqCategories,
  getLocalizedFaqItems,
  getLocalizedHomeFaqItems,
} from './faqTranslations';
export type { CurrencyOptionMeta, LanguageOption, ViceDictionary } from './types';

const DICTIONARIES: Record<ViceLanguage, ViceDictionary> = {
  es: ES_DICTIONARY,
  en: EN_DICTIONARY,
};

export function getDictionary(language: ViceLanguage): ViceDictionary {
  return DICTIONARIES[language] ?? ES_DICTIONARY;
}

/**
 * Resuelve un texto traducido desde el diccionario objetivo con fallback automático al español
 * si la clave o cadena resulta ausente o vacía.
 */
export function resolveTranslationWithFallback(
  language: ViceLanguage,
  selectFromDict: (dict: ViceDictionary) => string | undefined | null,
  customDictionaryMap?: Partial<Record<ViceLanguage, ViceDictionary>>,
): string {
  const targetDict = customDictionaryMap?.[language] ?? getDictionary(language);
  const candidate = selectFromDict(targetDict);
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate;
  }

  const fallbackDict = customDictionaryMap?.es ?? ES_DICTIONARY;
  const fallback = selectFromDict(fallbackDict);
  return typeof fallback === 'string' ? fallback : '';
}

export function useTranslation() {
  const { language, setLanguage, currency, setCurrency } = useTheme();
  const t = getDictionary(language);

  return {
    language,
    setLanguage,
    currency,
    setCurrency,
    t,
    languageOptions: LANGUAGE_OPTIONS,
    activeLanguageMeta: getLanguageOption(language),
    currencyOptions: getCurrencyOptions(language),
    activeCurrencyMeta: getCurrencyMeta(currency, language),
    formatPriceArs: (amount: number) => formatArs(amount, language),
    arsOnlyNotice: t.common.arsOnlyNotice,
  };
}
