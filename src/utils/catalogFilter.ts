import { localizeCategory, localizeProduct } from '../i18n';
import type {
  Category,
  CategoryVertical,
  DeliveryType,
  Game,
  Product,
} from '../types/catalog';
import type { ViceLanguage } from './preferencesLogic';

export type CatalogSortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export interface CatalogFilterState {
  query: string;
  gameSlug: string;
  categorySlug: string;
  vertical: CategoryVertical | 'ALL';
  platform: string;
  deliveryType: DeliveryType | 'ALL';
  sortBy: CatalogSortOption;
}

export const DEFAULT_CATALOG_FILTERS: CatalogFilterState = {
  query: '',
  gameSlug: 'ALL',
  categorySlug: 'ALL',
  vertical: 'ALL',
  platform: 'ALL',
  deliveryType: 'ALL',
  sortBy: 'featured',
};

export interface CatalogFacetCounts {
  byGame: Record<string, number>;
  byCategorySlug: Record<string, number>;
  byVertical: Record<string, number>;
  byPlatform: Record<string, number>;
  byDelivery: Record<DeliveryType, number>;
}

const VALID_VERTICALS: readonly CategoryVertical[] = [
  'monedas-virtuales',
  'pases-y-lotes',
  'tarjetas-saldo',
  'gift-cards',
];

function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getLowestActivePrice(product: Product): number {
  const active = product.variants.filter((v) => v.isActive && v.priceArs > 0);
  if (active.length === 0) return Number.POSITIVE_INFINITY;
  return Math.min(...active.map((v) => v.priceArs));
}

function matchesSearchQuery(
  product: Product,
  normalizedQuery: string,
  gamesBySlug: Map<string, Game>,
  categoriesById: Map<string, Category>,
): boolean {
  if (!normalizedQuery) return true;

  const game = gamesBySlug.get(product.gameSlug);
  const category = categoriesById.get(product.categoryId);
  const enProduct = localizeProduct(product, 'en');
  const enCategory = category ? localizeCategory(category, 'en') : undefined;

  const haystack = normalizeSearchText(
    [
      product.name,
      enProduct.name,
      product.description,
      enProduct.description,
      product.badgeCode,
      enProduct.badgeCode,
      product.unitLabel,
      enProduct.unitLabel,
      product.region,
      product.regionShort,
      product.platforms.join(' '),
      game?.name ?? '',
      game?.publisher ?? '',
      category?.name ?? '',
      enCategory?.name ?? '',
      product.variants.map((v) => v.name).join(' '),
      enProduct.variants.map((v) => v.name).join(' '),
    ].join(' '),
  );

  return normalizedQuery
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function matchesCriteria(
  product: Product,
  filters: CatalogFilterState,
  gamesBySlug: Map<string, Game>,
  categoriesById: Map<string, Category>,
  ignoreDimension?: 'gameSlug' | 'categorySlug' | 'vertical' | 'platform' | 'deliveryType',
): boolean {
  const normalizedQuery = normalizeSearchText(filters.query);
  if (!matchesSearchQuery(product, normalizedQuery, gamesBySlug, categoriesById)) {
    return false;
  }

  if (
    ignoreDimension !== 'gameSlug' &&
    filters.gameSlug !== 'ALL' &&
    product.gameSlug !== filters.gameSlug
  ) {
    return false;
  }

  if (ignoreDimension !== 'categorySlug' && filters.categorySlug !== 'ALL') {
    const category = categoriesById.get(product.categoryId);
    if (!category || category.slug !== filters.categorySlug) {
      return false;
    }
  }

  if (ignoreDimension !== 'vertical' && filters.vertical !== 'ALL') {
    const category = categoriesById.get(product.categoryId);
    if (!category || category.vertical !== filters.vertical) {
      return false;
    }
  }

  if (
    ignoreDimension !== 'platform' &&
    filters.platform !== 'ALL' &&
    !product.platforms.includes(filters.platform)
  ) {
    return false;
  }

  if (
    ignoreDimension !== 'deliveryType' &&
    filters.deliveryType !== 'ALL' &&
    product.deliveryType !== filters.deliveryType
  ) {
    return false;
  }

  return true;
}

export function filterAndSortProducts(
  products: readonly Product[],
  filters: CatalogFilterState,
  games: readonly Game[],
  categories: readonly Category[],
  language: ViceLanguage = 'es',
): Product[] {
  const gamesBySlug = new Map(games.map((g) => [g.slug, g]));
  const categoriesById = new Map(categories.map((c) => [c.id, c]));

  const filtered = products.filter(
    (product) =>
      product.isActive &&
      matchesCriteria(product, filters, gamesBySlug, categoriesById),
  );

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'price-asc':
        return getLowestActivePrice(a) - getLowestActivePrice(b);
      case 'price-desc':
        return getLowestActivePrice(b) - getLowestActivePrice(a);
      case 'name-asc':
        return localizeProduct(a, language).name.localeCompare(
          localizeProduct(b, language).name,
          language === 'en' ? 'en-US' : 'es-AR',
        );
      case 'featured':
      default: {
        if (a.isFeatured !== b.isFeatured) {
          return a.isFeatured ? -1 : 1;
        }
        return a.popularityRank - b.popularityRank;
      }
    }
  });

  return sorted;
}

/**
 * Calcula conteos dinámicos por faceta ignorando la propia dimensión evaluada.
 */
export function computeCatalogFacets(
  products: readonly Product[],
  filters: CatalogFilterState,
  games: readonly Game[],
  categories: readonly Category[],
): CatalogFacetCounts {
  const gamesBySlug = new Map(games.map((g) => [g.slug, g]));
  const categoriesById = new Map(categories.map((c) => [c.id, c]));

  const byGame: Record<string, number> = {};
  const byCategorySlug: Record<string, number> = {};
  const byVertical: Record<string, number> = {};
  const byPlatform: Record<string, number> = {};
  const byDelivery: Record<DeliveryType, number> = { AUTOMATIC: 0, MANUAL: 0 };

  const activeProducts = products.filter((p) => p.isActive);

  for (const product of activeProducts) {
    if (matchesCriteria(product, filters, gamesBySlug, categoriesById, 'gameSlug')) {
      byGame[product.gameSlug] = (byGame[product.gameSlug] ?? 0) + 1;
    }

    if (matchesCriteria(product, filters, gamesBySlug, categoriesById, 'categorySlug')) {
      const cat = categoriesById.get(product.categoryId);
      if (cat) {
        byCategorySlug[cat.slug] = (byCategorySlug[cat.slug] ?? 0) + 1;
      }
    }

    if (matchesCriteria(product, filters, gamesBySlug, categoriesById, 'vertical')) {
      const cat = categoriesById.get(product.categoryId);
      if (cat) {
        byVertical[cat.vertical] = (byVertical[cat.vertical] ?? 0) + 1;
      }
    }

    if (matchesCriteria(product, filters, gamesBySlug, categoriesById, 'platform')) {
      for (const platform of product.platforms) {
        byPlatform[platform] = (byPlatform[platform] ?? 0) + 1;
      }
    }

    if (matchesCriteria(product, filters, gamesBySlug, categoriesById, 'deliveryType')) {
      byDelivery[product.deliveryType] += 1;
    }
  }

  return { byGame, byCategorySlug, byVertical, byPlatform, byDelivery };
}

export function parseCatalogSearchParams(search: string): CatalogFilterState {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const query = params.get('q') ?? '';
  const gameSlug = params.get('juego') ?? 'ALL';
  const categorySlug = params.get('categoria') ?? 'ALL';
  const rawVertical = params.get('vertical');
  const vertical: CategoryVertical | 'ALL' =
    rawVertical && VALID_VERTICALS.includes(rawVertical as CategoryVertical)
      ? (rawVertical as CategoryVertical)
      : 'ALL';
  const platform = params.get('plataforma') ?? 'ALL';
  const rawDelivery = params.get('entrega');
  const deliveryType: DeliveryType | 'ALL' =
    rawDelivery === 'AUTOMATIC' || rawDelivery === 'MANUAL' ? rawDelivery : 'ALL';
  const rawSort = params.get('orden');
  const sortBy: CatalogSortOption =
    rawSort === 'price-asc' ||
    rawSort === 'price-desc' ||
    rawSort === 'name-asc' ||
    rawSort === 'featured'
      ? rawSort
      : 'featured';

  return {
    query,
    gameSlug: gameSlug || 'ALL',
    categorySlug: categorySlug || 'ALL',
    vertical,
    platform: platform || 'ALL',
    deliveryType,
    sortBy,
  };
}

export function buildCatalogSearchString(filters: CatalogFilterState): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set('q', filters.query.trim());
  if (filters.gameSlug !== 'ALL') params.set('juego', filters.gameSlug);
  if (filters.categorySlug !== 'ALL') params.set('categoria', filters.categorySlug);
  if (filters.vertical !== 'ALL') params.set('vertical', filters.vertical);
  if (filters.platform !== 'ALL') params.set('plataforma', filters.platform);
  if (filters.deliveryType !== 'ALL') params.set('entrega', filters.deliveryType);
  if (filters.sortBy !== 'featured') params.set('orden', filters.sortBy);

  const str = params.toString();
  return str ? `?${str}` : '';
}

export function countActiveCatalogFilters(filters: CatalogFilterState): number {
  let count = 0;
  if (filters.query.trim()) count += 1;
  if (filters.gameSlug !== 'ALL') count += 1;
  if (filters.categorySlug !== 'ALL') count += 1;
  if (filters.vertical !== 'ALL') count += 1;
  if (filters.platform !== 'ALL') count += 1;
  if (filters.deliveryType !== 'ALL') count += 1;
  return count;
}
