import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  type FaqCategoryMeta,
  type FaqItem,
} from '../data/faqData';
import type { ViceLanguage } from '../utils/preferencesLogic';
import { EN_DICTIONARY } from './en';
import { ES_DICTIONARY } from './es';

export function getLocalizedFaqCategories(language: ViceLanguage): readonly FaqCategoryMeta[] {
  const dict = language === 'en' ? EN_DICTIONARY.faq.categories : ES_DICTIONARY.faq.categories;
  return FAQ_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: dict[cat.id] || cat.label,
  }));
}

export function getLocalizedFaqItems(language: ViceLanguage): readonly FaqItem[] {
  if (language === 'es') return FAQ_ITEMS;
  const enItems = EN_DICTIONARY.faq.items;
  return FAQ_ITEMS.map((item) => {
    const translated = enItems[item.id];
    if (!translated) return item;
    return {
      ...item,
      question: translated.question || item.question,
      answer: translated.answer || item.answer,
    };
  });
}

export function getLocalizedHomeFaqItems(language: ViceLanguage): readonly FaqItem[] {
  return getLocalizedFaqItems(language).filter((item) => item.featuredOnHome);
}
