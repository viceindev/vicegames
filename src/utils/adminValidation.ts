import type {
  AdaptiveProductFieldConfig,
  AdminCategoryUpsertInput,
  AdminProductUpsertInput,
  AdminSuggestedCategoryTemplate,
} from '../types/admin';
import type { Category, Game, Product, ProductKind } from '../types/catalog';

export const ADMIN_PRODUCT_KINDS: readonly ProductKind[] = [
  'CURRENCY',
  'TOPUP',
  'BATTLE_PASS',
  'BUNDLE',
  'GIFT_CARD',
  'DIGITAL_ITEM',
  'COSMETIC',
  'REWARD',
  'SUBSCRIPTION',
  'CONFIGURABLE',
];

export const ADMIN_SUGGESTED_CATEGORY_TEMPLATES: readonly AdminSuggestedCategoryTemplate[] = [
  {
    key: 'coc-gems',
    gameSlug: 'clash-of-clans',
    slug: 'coc-gemas',
    name: 'Gemas Clash of Clans',
    nameEn: 'Clash of Clans Gems',
    description: 'Paquetes de gemas y recargas compatibles para Clash of Clans.',
    descriptionEn: 'Gem packs and compatible top-ups for Clash of Clans.',
    vertical: 'monedas-virtuales',
  },
  {
    key: 'coc-passes',
    gameSlug: 'clash-of-clans',
    slug: 'coc-pases',
    name: 'Pases de Temporada',
    nameEn: 'Season Passes',
    description: 'Pases dorados y recompensas digitales compatibles sin credenciales.',
    descriptionEn: 'Gold passes and compatible digital rewards without account credentials.',
    vertical: 'pases-y-lotes',
  },
  {
    key: 'coc-packs',
    gameSlug: 'clash-of-clans',
    slug: 'coc-packs-items',
    name: 'Packs e Ítems Digitales',
    nameEn: 'Digital Packs & Items',
    description: 'Lotes especiales y recompensas oficiales compatibles.',
    descriptionEn: 'Special bundles and compatible official rewards.',
    vertical: 'pases-y-lotes',
  },
  {
    key: 'cs2-skins',
    gameSlug: 'counter-strike-2',
    slug: 'cs2-skins',
    name: 'Skins Counter-Strike 2',
    nameEn: 'Counter-Strike 2 Skins',
    description: 'Artículos cosméticos operados directamente por VICE con entrega verificada en Steam.',
    descriptionEn: 'Cosmetic items sold directly by VICE with verified Steam delivery.',
    vertical: 'pases-y-lotes',
  },
  {
    key: 'cs2-items',
    gameSlug: 'counter-strike-2',
    slug: 'cs2-cajas-items',
    name: 'Cajas e Ítems Compatibles',
    nameEn: 'Cases & Compatible Items',
    description: 'Cajas, llaves y otros ítems digitales compatibles con reglas de transferencia Steam.',
    descriptionEn: 'Cases, keys, and other digital items compliant with Steam transfer rules.',
    vertical: 'tarjetas-saldo',
  },
];

export function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Devuelve qué campos dinámicos deben priorizarse según el tipo de producto y universo,
 * sin asumir que todos los juegos admiten los mismos flujos ni inventar stock.
 */
export function getAdaptiveProductFieldConfig(
  productKind: ProductKind,
  gameSlug?: string,
): AdaptiveProductFieldConfig {
  const normalizedGame = (gameSlug ?? '').toLowerCase();
  const isCs2 = normalizedGame === 'counter-strike-2';
  const isCoc = normalizedGame === 'clash-of-clans';

  switch (productKind) {
    case 'CURRENCY':
    case 'TOPUP':
      return {
        showCurrencyUnitField: true,
        showDurationOrSeasonField: false,
        showRegionRedemptionField: true,
        showSteamTransferabilityNotice: isCs2,
        showSupercellCredentialNotice: isCoc,
        showMultiVariantPricing: true,
        recommendedUnitPlaceholder: isCoc ? 'Ej. 500 Gemas' : 'Ej. 1.000 VP / RP',
        recommendedDeliveryMode: 'AUTOMATIC',
      };
    case 'BATTLE_PASS':
    case 'SUBSCRIPTION':
      return {
        showCurrencyUnitField: false,
        showDurationOrSeasonField: true,
        showRegionRedemptionField: true,
        showSteamTransferabilityNotice: isCs2,
        showSupercellCredentialNotice: isCoc,
        showMultiVariantPricing: true,
        recommendedUnitPlaceholder: 'Ej. Pase de Temporada / 30 días',
        recommendedDeliveryMode: 'MANUAL',
      };
    case 'GIFT_CARD':
      return {
        showCurrencyUnitField: true,
        showDurationOrSeasonField: false,
        showRegionRedemptionField: true,
        showSteamTransferabilityNotice: isCs2,
        showSupercellCredentialNotice: false,
        showMultiVariantPricing: true,
        recommendedUnitPlaceholder: 'Ej. Código Digital USD / ARS',
        recommendedDeliveryMode: 'AUTOMATIC',
      };
    case 'DIGITAL_ITEM':
    case 'COSMETIC':
      return {
        showCurrencyUnitField: false,
        showDurationOrSeasonField: false,
        showRegionRedemptionField: true,
        showSteamTransferabilityNotice: true,
        showSupercellCredentialNotice: isCoc,
        showMultiVariantPricing: true,
        recommendedUnitPlaceholder: isCs2 ? 'Ej. Estado Exterior / Float o Lote' : 'Ej. Ítem digital compatible',
        recommendedDeliveryMode: 'MANUAL',
      };
    case 'BUNDLE':
    case 'REWARD':
    case 'CONFIGURABLE':
    default:
      return {
        showCurrencyUnitField: true,
        showDurationOrSeasonField: true,
        showRegionRedemptionField: true,
        showSteamTransferabilityNotice: isCs2,
        showSupercellCredentialNotice: isCoc,
        showMultiVariantPricing: true,
        recommendedUnitPlaceholder: 'Ej. Pack Estacional / Configurable',
        recommendedDeliveryMode: 'MANUAL',
      };
  }
}

export interface ValidationOutcome {
  ok: boolean;
  errors: Record<string, string>;
}

const DISALLOWED_P2P_OR_CREDENTIAL_PATTERN =
  /(compraventa de cuentas|venta de cuenta|account sale|account selling|password required|pedimos contraseña|mercado p2p|vendedor externo)/i;

export function validateAdminProductInput(
  input: AdminProductUpsertInput,
  existingProducts: readonly Product[],
  games: readonly Game[],
  categories: readonly Category[],
): ValidationOutcome {
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 3) {
    errors.name = 'Ingresá un nombre comercial de al menos 3 caracteres.';
  }

  const normalizedSlug = slugifyTitle(input.slug || input.name);
  if (!normalizedSlug || normalizedSlug.length < 3) {
    errors.slug = 'El slug es obligatorio y debe tener al menos 3 caracteres válidos.';
  } else if (
    existingProducts.some(
      (p) => p.slug === normalizedSlug && p.id !== input.id,
    )
  ) {
    errors.slug = 'Ya existe otro producto con ese slug.';
  }

  if (!games.some((g) => g.slug === input.gameSlug)) {
    errors.gameSlug = 'Seleccioná un videojuego o universo válido.';
  }

  if (!categories.some((c) => c.id === input.categoryId)) {
    errors.categoryId = 'Seleccioná una categoría válida para el producto.';
  }

  if (!input.description.trim() || input.description.trim().length < 10) {
    errors.description = 'Incluí una descripción clara de al menos 10 caracteres.';
  }

  if (!input.region.trim()) {
    errors.region = 'Indicá la región compatible del producto.';
  }

  if (input.platforms.length === 0) {
    errors.platforms = 'Seleccioná al menos una plataforma compatible.';
  }

  if (!input.estimatedDeliveryText.trim()) {
    errors.estimatedDeliveryText = 'Indicá el plazo o modalidad estimada de entrega.';
  }

  if (!input.restrictions.trim()) {
    errors.restrictions = 'Indicá las restricciones o condiciones antes de comprar.';
  }

  if (
    DISALLOWED_P2P_OR_CREDENTIAL_PATTERN.test(
      `${input.name} ${input.description} ${input.fullDescription ?? ''}`,
    )
  ) {
    errors.policy =
      'VICE no permite publicar venta de cuentas, solicitud de contraseñas ni ofertas P2P de terceros.';
  }

  if (input.variants.length === 0) {
    errors.variants = 'Agregá al menos una variante o denominación con precio en ARS.';
  } else {
    for (const variant of input.variants) {
      if (!variant.name.trim()) {
        errors.variants = 'Todas las variantes deben tener un nombre visible.';
        break;
      }
      if (!Number.isInteger(variant.priceArs) || variant.priceArs <= 0) {
        errors.variants = 'Cada variante debe tener un precio entero positivo en ARS.';
        break;
      }
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAdminCategoryInput(
  input: AdminCategoryUpsertInput,
  existingCategories: readonly Category[],
): ValidationOutcome {
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Ingresá un nombre en español de al menos 2 caracteres.';
  }

  const normalizedSlug = slugifyTitle(input.slug || input.name);
  if (!normalizedSlug || normalizedSlug.length < 2) {
    errors.slug = 'El slug de categoría es obligatorio.';
  } else if (
    existingCategories.some(
      (c) => c.slug === normalizedSlug && c.id !== input.id,
    )
  ) {
    errors.slug = 'Ya existe una categoría con ese slug.';
  }

  if (input.scope === 'GAME') {
    const associatedGames =
      input.gameIds && input.gameIds.length > 0
        ? input.gameIds
        : input.gameId
          ? [input.gameId]
          : [];
    if (associatedGames.length === 0) {
      errors.gameIds = 'Asociá al menos un videojuego o cambiá el alcance a Global.';
    }
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}
