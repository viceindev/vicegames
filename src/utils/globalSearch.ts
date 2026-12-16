import {
  getDictionary,
  localizeCategory,
  localizeGame,
  localizeProduct,
} from '../i18n';
import type { Category, Game, GiftCardBrand, Product } from '../types/catalog';
import type { ViceLanguage } from './preferencesLogic';

export interface SearchGameMatch {
  game: Game;
  activeProductCount: number;
  lowestPriceArs: number | null;
}

export interface SearchProductMatch {
  product: Product;
  game: Game | undefined;
  lowestPriceArs: number;
}

export interface SearchDestinationMatch {
  id: string;
  label: string;
  subtitle: string;
  to: string;
  badgeText: string;
}

export interface GlobalSearchResults {
  query: string;
  games: SearchGameMatch[];
  products: SearchProductMatch[];
  destinations: SearchDestinationMatch[];
  totalMatches: number;
}

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function matchesAllTokens(haystack: string, tokens: string[]): boolean {
  if (tokens.length === 0) return true;
  const normalized = normalize(haystack);
  return tokens.every((token) => normalized.includes(token));
}

function getLowestArs(product: Product): number {
  const active = product.variants.filter((v) => v.isActive && v.priceArs > 0);
  if (active.length === 0) return 0;
  return Math.min(...active.map((v) => v.priceArs));
}

export function runGlobalSearch(
  rawQuery: string,
  data: {
    games: readonly Game[];
    products: readonly Product[];
    categories: readonly Category[];
    giftCardBrands: readonly GiftCardBrand[];
  },
  language: ViceLanguage = 'es',
): GlobalSearchResults {
  const dict = getDictionary(language);
  const trimmed = rawQuery.trim();
  const normalizedQuery = normalize(trimmed);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const gamesBySlug = new Map(data.games.map((g) => [g.slug, g]));
  const categoriesById = new Map(data.categories.map((c) => [c.id, c]));

  const staticDestinations: SearchDestinationMatch[] = [
    {
      id: 'dest-monedas',
      label: dict.common.verticalLabels['monedas-virtuales'],
      subtitle: dict.search.destinations.monedasSubtitle,
      to: '/catalogo?vertical=monedas-virtuales',
      badgeText: dict.search.destCategoryBadge,
    },
    {
      id: 'dest-pases',
      label: dict.common.verticalLabels['pases-y-lotes'],
      subtitle: dict.search.destinations.pasesSubtitle,
      to: '/catalogo?vertical=pases-y-lotes',
      badgeText: dict.search.destCategoryBadge,
    },
    {
      id: 'dest-tarjetas',
      label: dict.common.verticalLabels['tarjetas-saldo'],
      subtitle: dict.search.destinations.tarjetasSubtitle,
      to: '/catalogo?vertical=tarjetas-saldo',
      badgeText: dict.search.destCategoryBadge,
    },
    {
      id: 'dest-auto',
      label: dict.search.destinations.autoLabel,
      subtitle: dict.search.destinations.autoSubtitle,
      to: '/catalogo?entrega=AUTOMATIC',
      badgeText: dict.search.destDeliveryBadge,
    },
    {
      id: 'dest-gift-cards',
      label: dict.search.destinations.giftCardsLabel,
      subtitle: dict.search.destinations.giftCardsSubtitle,
      to: '/gift-cards',
      badgeText: dict.search.destPrepBadge,
    },
    {
      id: 'dest-ayuda',
      label: dict.search.destinations.helpLabel,
      subtitle: dict.search.destinations.helpSubtitle,
      to: '/ayuda',
      badgeText: dict.search.destGuideBadge,
    },
  ];

  if (tokens.length === 0) {
    const highlightedGames = data.games
      .filter((g) => g.isActive && (g.catalogStatus === 'ACTIVE' || g.directoryFeatured))
      .slice(0, 6)
      .map((game) => {
        const gameProducts = data.products.filter(
          (p) => p.isActive && p.gameSlug === game.slug,
        );
        const prices = gameProducts.map(getLowestArs).filter((n) => n > 0);
        return {
          game: localizeGame(game, language),
          activeProductCount: gameProducts.length,
          lowestPriceArs: prices.length > 0 ? Math.min(...prices) : null,
        };
      });

    const featuredProducts = data.products
      .filter((p) => p.isActive)
      .sort((a, b) => a.popularityRank - b.popularityRank)
      .slice(0, 4)
      .map((product) => {
        const rawGame = gamesBySlug.get(product.gameSlug);
        return {
          product: localizeProduct(product, language),
          game: rawGame ? localizeGame(rawGame, language) : undefined,
          lowestPriceArs: getLowestArs(product),
        };
      });

    return {
      query: trimmed,
      games: highlightedGames,
      products: featuredProducts,
      destinations: staticDestinations.slice(0, 4),
      totalMatches:
        highlightedGames.length + featuredProducts.length + 4,
    };
  }

  const matchedGames: SearchGameMatch[] = data.games
    .filter((game) => {
      if (!game.isActive) return false;
      const enGame = localizeGame(game, 'en');
      const searchable = [
        game.name,
        game.slug.replace(/-/g, ' '),
        game.publisher,
        game.tagline,
        enGame.tagline,
        game.platforms.join(' '),
        game.visualSpec.emblemCode,
        game.upcomingSummary ?? '',
        enGame.upcomingSummary ?? '',
      ].join(' ');
      return matchesAllTokens(searchable, tokens);
    })
    .map((game) => {
      const gameProducts = data.products.filter(
        (p) => p.isActive && p.gameSlug === game.slug,
      );
      const prices = gameProducts.map(getLowestArs).filter((n) => n > 0);
      return {
        game: localizeGame(game, language),
        activeProductCount: gameProducts.length,
        lowestPriceArs: prices.length > 0 ? Math.min(...prices) : null,
      };
    });

  const matchedProducts: SearchProductMatch[] = data.products
    .filter((product) => {
      if (!product.isActive) return false;
      const game = gamesBySlug.get(product.gameSlug);
      const cat = categoriesById.get(product.categoryId);
      const enProd = localizeProduct(product, 'en');
      const enCat = cat ? localizeCategory(cat, 'en') : undefined;
      const searchable = [
        product.name,
        enProd.name,
        product.description,
        enProd.description,
        product.badgeCode,
        enProd.badgeCode,
        product.unitLabel,
        enProd.unitLabel,
        product.region,
        product.platforms.join(' '),
        game?.name ?? '',
        game?.publisher ?? '',
        cat?.name ?? '',
        enCat?.name ?? '',
        product.variants.map((v) => v.name).join(' '),
        enProd.variants.map((v) => v.name).join(' '),
      ].join(' ');
      return matchesAllTokens(searchable, tokens);
    })
    .sort((a, b) => a.popularityRank - b.popularityRank)
    .map((product) => {
      const rawGame = gamesBySlug.get(product.gameSlug);
      return {
        product: localizeProduct(product, language),
        game: rawGame ? localizeGame(rawGame, language) : undefined,
        lowestPriceArs: getLowestArs(product),
      };
    });

  const brandHints = data.giftCardBrands
    .map((b) => `${b.name} ${b.publisher} ${b.ecosystem}`)
    .join(' ');

  const matchedDestinations = staticDestinations.filter((dest) => {
    const extra = dest.id === 'dest-gift-cards' ? brandHints : '';
    return matchesAllTokens(`${dest.label} ${dest.subtitle} ${extra}`, tokens);
  });

  return {
    query: trimmed,
    games: matchedGames,
    products: matchedProducts,
    destinations: matchedDestinations,
    totalMatches:
      matchedGames.length + matchedProducts.length + matchedDestinations.length,
  };
}
