import {
  localizeCategory,
  localizeGame,
  localizePlatform,
  localizeProduct,
} from '../i18n';
import type { Category, Game, Product } from '../types/catalog';
import type { ViceLanguage } from './preferencesLogic';

export const PROTAGONIST_UNIVERSE_SLUGS = [
  'valorant',
  'fortnite',
  'clash-of-clans',
  'counter-strike-2',
] as const;

export type UniverseStatusKind = 'active' | 'coming-soon' | 'info';
export type UniverseDeliverySummaryKind = 'mixed' | 'auto' | 'manual' | null;
export type CommercialAvailabilityKind =
  | 'ACTIVE_IN_STORE'
  | 'NO_PUBLISHED_PRODUCTS'
  | 'UNDER_EVALUATION';

export interface UniverseCatalogEntry {
  rawGame: Game;
  game: Game;
  statusKind: UniverseStatusKind;
  commercialStatus: CommercialAvailabilityKind;
  isCommercialActive: boolean;
  productCount: number;
  lowestPriceArs: number | null;
  categoryNames: string;
  deliverySummaryKind: UniverseDeliverySummaryKind;
}

function normalizeTokenText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function isProductPublishedInStore(product: Product): boolean {
  return (
    product.isActive &&
    (product.publicationStatus === undefined || product.publicationStatus === 'PUBLISHED')
  );
}

export function resolveUniverseCommercialStatus(
  game: Pick<Game, 'catalogStatus'>,
  publishedProductCount: number,
): CommercialAvailabilityKind {
  if (publishedProductCount > 0) return 'ACTIVE_IN_STORE';
  if (game.catalogStatus === 'PLANNED') return 'UNDER_EVALUATION';
  return 'NO_PUBLISHED_PRODUCTS';
}

export function resolveUniverseStatusKind(
  game: Pick<Game, 'catalogStatus'>,
  publishedProductCount = 0,
): UniverseStatusKind {
  const commercial = resolveUniverseCommercialStatus(game, publishedProductCount);
  if (commercial === 'ACTIVE_IN_STORE') return 'active';
  if (commercial === 'UNDER_EVALUATION') return 'info';
  return 'coming-soon';
}

function getLowestProductPriceArs(product: Product): number {
  const activeVariants = product.variants.filter(
    (variant) => variant.isActive && Number.isFinite(variant.priceArs) && variant.priceArs > 0,
  );
  if (activeVariants.length === 0) return 0;
  return Math.min(...activeVariants.map((variant) => variant.priceArs));
}

export function buildUniverseEntry(
  rawGame: Game,
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage,
): UniverseCatalogEntry {
  const localizedGame = localizeGame(rawGame, language);
  const activeProducts = products.filter(
    (p) => isProductPublishedInStore(p) && p.gameSlug === rawGame.slug,
  );
  const commercialStatus = resolveUniverseCommercialStatus(
    rawGame,
    activeProducts.length,
  );
  const statusKind = resolveUniverseStatusKind(rawGame, activeProducts.length);
  const isCommercialActive = statusKind === 'active';

  const prices = activeProducts
    .map(getLowestProductPriceArs)
    .filter((price) => Number.isFinite(price) && price > 0);

  const lowestPriceArs = prices.length > 0 ? Math.min(...prices) : null;

  const gameCategories = isCommercialActive
    ? categories
        .filter(
          (c) =>
            c.isActive &&
            c.scope === 'GAME' &&
            (c.gameId === rawGame.id || Boolean(c.gameIds?.includes(rawGame.id))),
        )
        .map((c) => localizeCategory(c, language))
    : [];

  const hasAuto = activeProducts.some((p) => p.deliveryType === 'AUTOMATIC');
  const hasManual = activeProducts.some((p) => p.deliveryType === 'MANUAL');
  const deliverySummaryKind: UniverseDeliverySummaryKind =
    hasAuto && hasManual
      ? 'mixed'
      : hasAuto
        ? 'auto'
        : hasManual
          ? 'manual'
          : null;

  return {
    rawGame,
    game: localizedGame,
    statusKind,
    commercialStatus,
    isCommercialActive,
    productCount: activeProducts.length,
    lowestPriceArs,
    categoryNames: gameCategories.map((c) => c.name).join(' · '),
    deliverySummaryKind,
  };
}

export function resolveAllUniverseEntries(
  games: readonly Game[],
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage,
): UniverseCatalogEntry[] {
  return games
    .filter((game) => game.isActive)
    .map((game) => buildUniverseEntry(game, products, categories, language));
}

export function resolveProtagonistUniverses(
  games: readonly Game[],
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage,
): UniverseCatalogEntry[] {
  const bySlug = new Map(games.filter((g) => g.isActive).map((g) => [g.slug, g]));
  const result: UniverseCatalogEntry[] = [];

  for (const slug of PROTAGONIST_UNIVERSE_SLUGS) {
    const rawGame = bySlug.get(slug);
    if (!rawGame) continue;
    result.push(buildUniverseEntry(rawGame, products, categories, language));
  }

  return result;
}

export function resolveSecondaryActiveUniverses(
  games: readonly Game[],
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage,
): UniverseCatalogEntry[] {
  const protagonistSet = new Set<string>(PROTAGONIST_UNIVERSE_SLUGS);
  return games
    .filter((game) => {
      if (!game.isActive || protagonistSet.has(game.slug)) return false;
      return products.some(
        (p) => isProductPublishedInStore(p) && p.gameSlug === game.slug,
      );
    })
    .sort((a, b) => a.priorityOrder - b.priorityOrder)
    .map((game) => buildUniverseEntry(game, products, categories, language));
}

export function resolveRecentUniverseEntries(
  recentSlugs: readonly string[],
  games: readonly Game[],
  products: readonly Product[],
  categories: readonly Category[],
  language: ViceLanguage,
): UniverseCatalogEntry[] {
  const bySlug = new Map(games.filter((g) => g.isActive).map((g) => [g.slug, g]));
  const result: UniverseCatalogEntry[] = [];
  const seen = new Set<string>();

  for (const slug of recentSlugs) {
    if (seen.has(slug)) continue;
    const rawGame = bySlug.get(slug);
    if (!rawGame) continue;
    seen.add(slug);
    result.push(buildUniverseEntry(rawGame, products, categories, language));
  }

  return result;
}

export function filterUniverseEntries(
  rawQuery: string,
  entries: readonly UniverseCatalogEntry[],
  products: readonly Product[],
  categories: readonly Category[],
): UniverseCatalogEntry[] {
  const normalized = normalizeTokenText(rawQuery);
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [...entries];

  return entries.filter((entry) => {
    const { rawGame } = entry;
    const esGame = localizeGame(rawGame, 'es');
    const enGame = localizeGame(rawGame, 'en');

    const gameProducts = products.filter(
      (p) => p.isActive && p.gameSlug === rawGame.slug,
    );
    const productTokens = gameProducts.flatMap((p) => {
      const enProd = localizeProduct(p, 'en');
      return [
        p.name,
        enProd.name,
        p.badgeCode,
        enProd.badgeCode,
        p.unitLabel,
        enProd.unitLabel,
        p.variants.map((v) => v.name).join(' '),
        enProd.variants.map((v) => v.name).join(' '),
      ];
    });

    const gameCategories = categories.filter(
      (c) => c.isActive && c.scope === 'GAME' && c.gameId === rawGame.id,
    );
    const categoryTokens = gameCategories.flatMap((c) => [
      c.name,
      localizeCategory(c, 'en').name,
    ]);

    const platformTokens = rawGame.platforms.flatMap((platform) => [
      platform,
      localizePlatform(platform, 'en'),
    ]);

    const haystack = normalizeTokenText(
      [
        rawGame.name,
        rawGame.slug.replace(/-/g, ' '),
        rawGame.publisher,
        rawGame.visualSpec.emblemCode,
        esGame.tagline,
        enGame.tagline,
        esGame.upcomingSummary ?? '',
        enGame.upcomingSummary ?? '',
        esGame.commercialEvaluationNote ?? '',
        enGame.commercialEvaluationNote ?? '',
        ...platformTokens,
        ...categoryTokens,
        ...productTokens,
      ].join(' '),
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
