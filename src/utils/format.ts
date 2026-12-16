import type { ViceLanguage } from './preferencesLogic';

const arsEsFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

const arsEnFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'ARS',
  currencyDisplay: 'narrowSymbol',
  maximumFractionDigits: 0,
});

/**
 * Formatea montos enteros en pesos argentinos (ARS) adaptando la convención numérica
 * al idioma activo sin aplicar conversiones ni alterar la moneda real.
 */
export function formatArs(amount: number, language: ViceLanguage = 'es'): string {
  const formatter = language === 'en' ? arsEnFormatter : arsEsFormatter;
  if (!Number.isFinite(amount)) {
    return formatter.format(0);
  }
  const normalized = Object.is(amount, -0) ? 0 : Math.round(amount);
  return formatter.format(normalized);
}
