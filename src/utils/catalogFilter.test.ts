import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogService } from '../services/catalogService';
import {
  buildCatalogSearchString,
  computeCatalogFacets,
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
  parseCatalogSearchParams,
} from './catalogFilter';

test('filterAndSortProducts filters by search query, game, platform, delivery, and sorts by ARS price', () => {
  const products = catalogService.getProducts();
  const games = catalogService.getGames();
  const categories = catalogService.getAllCategories();

  // Search by accent-insensitive keyword
  const pavosResult = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, query: 'pavos' },
    games,
    categories,
  );
  assert.equal(pavosResult.length, 2);
  assert.ok(pavosResult.every((p) => p.gameSlug === 'fortnite'));

  // Filter by MANUAL delivery
  const manualResult = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, deliveryType: 'MANUAL' },
    games,
    categories,
  );
  assert.equal(manualResult.length, 2);
  assert.ok(manualResult.every((p) => p.deliveryType === 'MANUAL'));

  // Sort ascending by lowest price ARS
  const asc = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, sortBy: 'price-asc' },
    games,
    categories,
  );
  const prices = asc.map((p) => catalogService.getLowestPriceArs(p));
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
});

test('computeCatalogFacets returns accurate live match counts across dimensions', () => {
  const products = catalogService.getProducts();
  const games = catalogService.getGames();
  const categories = catalogService.getAllCategories();

  const facets = computeCatalogFacets(
    products,
    { ...DEFAULT_CATALOG_FILTERS, deliveryType: 'AUTOMATIC' },
    games,
    categories,
  );

  // Each of the 4 active games has 1 automatic product
  assert.equal(facets.byGame['valorant'], 1);
  assert.equal(facets.byGame['fortnite'], 1);
  assert.equal(facets.byGame['roblox'], 1);
  assert.equal(facets.byGame['league-of-legends'], 1);
  // Delivery facet ignores itself so user still sees 4 automatic / 2 manual options
  assert.equal(facets.byDelivery.AUTOMATIC, 4);
  assert.equal(facets.byDelivery.MANUAL, 2);
});

test('parseCatalogSearchParams and buildCatalogSearchString round-trip cleanly', () => {
  const initial = {
    ...DEFAULT_CATALOG_FILTERS,
    query: 'valorant',
    deliveryType: 'AUTOMATIC' as const,
    sortBy: 'price-asc' as const,
  };
  const qs = buildCatalogSearchString(initial);
  assert.equal(qs, '?q=valorant&entrega=AUTOMATIC&orden=price-asc');
  assert.deepEqual(parseCatalogSearchParams(qs), initial);
});

test('filterAndSortProducts supports commercial vertical filtering and badgeCode search', () => {
  const products = catalogService.getProducts();
  const games = catalogService.getGames();
  const categories = catalogService.getAllCategories();

  const pasesYLotes = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, vertical: 'pases-y-lotes' },
    games,
    categories,
  );
  assert.equal(pasesYLotes.length, 2);
  assert.ok(
    pasesYLotes.some((p) => p.slug === 'valorant-pase-acto-asistido') &&
      pasesYLotes.some((p) => p.slug === 'fortnite-lote-inicio-editorial'),
  );

  const byCode = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, query: 'LOTE' },
    games,
    categories,
  );
  assert.equal(byCode.length, 1);
  assert.equal(byCode[0]?.slug, 'fortnite-lote-inicio-editorial');
});

test('filterAndSortProducts and computeCatalogFacets include published Clash of Clans and CS2 products when allGames is provided', () => {
  const baseProducts = catalogService.getProducts();
  const allGames = catalogService.getAllGames();
  const categories = catalogService.getAllCategories();

  const sampleTemplate = baseProducts[0];
  assert.ok(sampleTemplate);

  const syntheticCocProduct = {
    ...sampleTemplate,
    id: 'prod-coc-gems-test',
    slug: 'coc-80-gemas-test',
    gameSlug: 'clash-of-clans',
    name: '80 Gemas Clash of Clans',
    badgeCode: 'GEMAS',
    publicationStatus: 'PUBLISHED' as const,
  };
  const syntheticCs2Product = {
    ...sampleTemplate,
    id: 'prod-cs2-prime-test',
    slug: 'cs2-prime-test',
    gameSlug: 'counter-strike-2',
    name: 'Pase Prime Counter-Strike 2',
    badgeCode: 'CS2',
    publicationStatus: 'PUBLISHED' as const,
  };

  const extendedProducts = [
    ...baseProducts,
    syntheticCocProduct,
    syntheticCs2Product,
  ];

  const cocByGame = filterAndSortProducts(
    extendedProducts,
    { ...DEFAULT_CATALOG_FILTERS, gameSlug: 'clash-of-clans' },
    allGames,
    categories,
  );
  assert.equal(cocByGame.length, 1);
  assert.equal(cocByGame[0]?.slug, 'coc-80-gemas-test');

  const cs2ByPublisherSearch = filterAndSortProducts(
    extendedProducts,
    { ...DEFAULT_CATALOG_FILTERS, query: 'Valve' },
    allGames,
    categories,
  );
  assert.equal(cs2ByPublisherSearch.length, 1);
  assert.equal(cs2ByPublisherSearch[0]?.slug, 'cs2-prime-test');

  const facets = computeCatalogFacets(
    extendedProducts,
    DEFAULT_CATALOG_FILTERS,
    allGames,
    categories,
  );
  assert.equal(facets.byGame['clash-of-clans'], 1);
  assert.equal(facets.byGame['counter-strike-2'], 1);
});

