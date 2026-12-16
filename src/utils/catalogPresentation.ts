import { getDictionary, localizeProduct } from '../i18n';
import type { Category, CategoryVertical, Game, Product, ProductKind } from '../types/catalog';
import type { ViceLanguage } from './preferencesLogic';

export interface ProductPassVisualSpec {
  badgeCode: string;
  unitLabel: string;
  kindLabel: string;
  productKind: ProductKind;
  regionShort: string;
  accentHex: string;
  secondaryHex: string;
  surfaceTint: string;
  lightAccentTint: string;
}

export interface CommercialVerticalTile {
  id: string;
  vertical: CategoryVertical | 'entrega-automatica' | 'entrega-manual';
  label: string;
  subtitle: string;
  to: string;
  productCount: number;
  iconKey: 'coins' | 'layers' | 'card' | 'zap' | 'clock' | 'gift';
  tone: 'sky' | 'violet' | 'yellow' | 'cyan' | 'orange';
}

const DEFAULT_VISUAL_SPEC = {
  accentHex: '#2FD4E0',
  secondaryHex: '#F7C948',
  surfaceTint: 'rgba(47, 212, 224, 0.2)',
  lightAccentTint: '#E6F9FB',
};

export const VERTICAL_LABELS: Record<CategoryVertical, string> = {
  'monedas-virtuales': 'Monedas virtuales',
  'pases-y-lotes': 'Pases y lotes',
  'tarjetas-saldo': 'Tarjetas de saldo',
  'gift-cards': 'Gift Cards',
};

export function resolveProductKindLabel(
  kind: ProductKind,
  language: ViceLanguage = 'es',
): string {
  return getDictionary(language).common.productKindLabels[kind];
}

/**
 * Resuelve la presentación editorial de cualquier SKU leyendo directamente los datos del
 * `Product` y del `Game`, eliminando mapas acoplados por slug dentro de componentes.
 */
export function resolveProductPassSpec(
  product?: Pick<
    Product,
    'productKind' | 'badgeCode' | 'unitLabel' | 'region' | 'regionShort'
  > &
    Partial<Pick<Product, 'slug'>>,
  game?: Pick<Game, 'visualSpec'>,
  language: ViceLanguage = 'es',
): ProductPassVisualSpec {
  const gameVisual = game?.visualSpec;
  const productKind: ProductKind = product?.productKind ?? 'CURRENCY';
  const kindLabel = resolveProductKindLabel(productKind, language);
  const localizedProduct =
    product && product.slug && 'variants' in product
      ? localizeProduct(product as Product, language)
      : product;

  const badgeCode =
    language === 'en' && localizedProduct?.badgeCode
      ? localizedProduct.badgeCode
      : product?.badgeCode === 'PASE' && language === 'en'
        ? 'PASS'
        : product?.badgeCode === 'LOTE' && language === 'en'
          ? 'BUNDLE'
          : product?.badgeCode === 'PAVOS' && language === 'en'
            ? 'V-BUCKS'
            : product?.badgeCode || gameVisual?.emblemCode || 'ARS';

  const unitLabel =
    language === 'en' && product?.slug
      ? localizedProduct?.unitLabel || kindLabel.toUpperCase()
      : product?.unitLabel || kindLabel.toUpperCase();

  return {
    badgeCode,
    unitLabel,
    kindLabel,
    productKind,
    regionShort:
      localizedProduct?.regionShort || product?.regionShort || product?.region || 'ARGENTINA',
    accentHex: gameVisual?.accentHex ?? DEFAULT_VISUAL_SPEC.accentHex,
    secondaryHex: gameVisual?.secondaryHex ?? DEFAULT_VISUAL_SPEC.secondaryHex,
    surfaceTint: gameVisual?.surfaceTint ?? DEFAULT_VISUAL_SPEC.surfaceTint,
    lightAccentTint: gameVisual?.lightAccentTint ?? DEFAULT_VISUAL_SPEC.lightAccentTint,
  };
}

/**
 * Construye los accesos por vertical comercial desde los productos y categorías activas,
 * evitando mostrar múltiples tarjetas vacías o contadores repetitivos en la portada.
 */
export function resolveCommercialVerticalTiles(
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage = 'es',
): CommercialVerticalTile[] {
  const dict = getDictionary(language);
  const categoriesById = new Map(categories.map((c) => [c.id, c]));
  const activeProducts = products.filter((p) => p.isActive);

  const countByVertical = new Map<CategoryVertical, number>();
  let automaticCount = 0;
  let manualCount = 0;

  for (const product of activeProducts) {
    const cat = categoriesById.get(product.categoryId);
    if (cat) {
      countByVertical.set(cat.vertical, (countByVertical.get(cat.vertical) ?? 0) + 1);
    }
    if (product.deliveryType === 'AUTOMATIC') {
      automaticCount += 1;
    } else {
      manualCount += 1;
    }
  }

  const tiles: CommercialVerticalTile[] = [];

  const monedasCount = countByVertical.get('monedas-virtuales') ?? 0;
  if (monedasCount > 0) {
    tiles.push({
      id: 'vertical-monedas',
      vertical: 'monedas-virtuales',
      label: dict.common.verticalLabels['monedas-virtuales'],
      subtitle: dict.common.verticalSubtitles['monedas-virtuales'],
      to: '/catalogo?vertical=monedas-virtuales',
      productCount: monedasCount,
      iconKey: 'coins',
      tone: 'sky',
    });
  }

  const pasesCount = countByVertical.get('pases-y-lotes') ?? 0;
  if (pasesCount > 0) {
    tiles.push({
      id: 'vertical-pases-lotes',
      vertical: 'pases-y-lotes',
      label: dict.common.verticalLabels['pases-y-lotes'],
      subtitle: dict.common.verticalSubtitles['pases-y-lotes'],
      to: '/catalogo?vertical=pases-y-lotes',
      productCount: pasesCount,
      iconKey: 'layers',
      tone: 'violet',
    });
  }

  const tarjetasCount = countByVertical.get('tarjetas-saldo') ?? 0;
  if (tarjetasCount > 0) {
    tiles.push({
      id: 'vertical-tarjetas',
      vertical: 'tarjetas-saldo',
      label: dict.common.verticalLabels['tarjetas-saldo'],
      subtitle: dict.common.verticalSubtitles['tarjetas-saldo'],
      to: '/catalogo?vertical=tarjetas-saldo',
      productCount: tarjetasCount,
      iconKey: 'card',
      tone: 'yellow',
    });
  }

  if (automaticCount > 0) {
    tiles.push({
      id: 'vertical-automatica',
      vertical: 'entrega-automatica',
      label: dict.common.automaticLabel,
      subtitle: dict.common.verticalSubtitles['entrega-automatica'],
      to: '/catalogo?entrega=AUTOMATIC',
      productCount: automaticCount,
      iconKey: 'zap',
      tone: 'cyan',
    });
  }

  if (manualCount > 0) {
    tiles.push({
      id: 'vertical-manual',
      vertical: 'entrega-manual',
      label: dict.common.manualLabel === 'Manual delivery' ? 'Assisted delivery' : 'Entrega asistida',
      subtitle: dict.common.verticalSubtitles['entrega-manual'],
      to: '/catalogo?entrega=MANUAL',
      productCount: manualCount,
      iconKey: 'clock',
      tone: 'orange',
    });
  }

  tiles.push({
    id: 'vertical-gift-cards',
    vertical: 'gift-cards',
    label: dict.common.verticalLabels['gift-cards'],
    subtitle: dict.common.verticalSubtitles['gift-cards'],
    to: '/gift-cards',
    productCount: 0,
    iconKey: 'gift',
    tone: 'violet',
  });

  return tiles;
}
