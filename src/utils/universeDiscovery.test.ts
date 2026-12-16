import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogService } from '../services/catalogService';
import type { Product } from '../types/catalog';
import {
  buildUniverseEntry,
  filterUniverseEntries,
  PROTAGONIST_UNIVERSE_SLUGS,
  resolveAllUniverseEntries,
  resolveProtagonistUniverses,
  resolveRecentUniverseEntries,
  resolveSecondaryActiveUniverses,
  resolveUniverseCommercialStatus,
} from './universeDiscovery';

const allGames = catalogService.getAllGames();
const allProducts = catalogService.getProducts();
const allCategories = catalogService.getAllCategories();

test('resolveProtagonistUniverses returns the 4 protagonists with honest commercial states', () => {
  const protagonistsEs = resolveProtagonistUniverses(
    allGames,
    allProducts,
    allCategories,
    'es',
  );
  assert.deepEqual(
    protagonistsEs.map((item) => item.rawGame.slug),
    [...PROTAGONIST_UNIVERSE_SLUGS],
  );

  const valorant = protagonistsEs.find((p) => p.rawGame.slug === 'valorant');
  const fortnite = protagonistsEs.find((p) => p.rawGame.slug === 'fortnite');
  const coc = protagonistsEs.find((p) => p.rawGame.slug === 'clash-of-clans');
  const cs2 = protagonistsEs.find((p) => p.rawGame.slug === 'counter-strike-2');

  assert.ok(valorant && fortnite && coc && cs2);

  assert.equal(valorant.isCommercialActive, true);
  assert.equal(valorant.statusKind, 'active');
  assert.equal(valorant.commercialStatus, 'ACTIVE_IN_STORE');
  assert.ok(valorant.productCount > 0);
  assert.ok(valorant.lowestPriceArs !== null && valorant.lowestPriceArs > 0);

  assert.equal(fortnite.isCommercialActive, true);
  assert.equal(fortnite.statusKind, 'active');
  assert.equal(fortnite.commercialStatus, 'ACTIVE_IN_STORE');
  assert.ok(fortnite.productCount > 0);
  assert.ok(fortnite.lowestPriceArs !== null && fortnite.lowestPriceArs > 0);

  // CoC and CS2 must never expose synthetic products or prices
  assert.equal(coc.isCommercialActive, false);
  assert.equal(coc.statusKind, 'coming-soon');
  assert.equal(coc.commercialStatus, 'NO_PUBLISHED_PRODUCTS');
  assert.equal(coc.productCount, 0);
  assert.equal(coc.lowestPriceArs, null);

  assert.equal(cs2.isCommercialActive, false);
  assert.equal(cs2.statusKind, 'info');
  assert.equal(cs2.commercialStatus, 'UNDER_EVALUATION');
  assert.equal(cs2.productCount, 0);
  assert.equal(cs2.lowestPriceArs, null);

  const secondary = resolveSecondaryActiveUniverses(
    allGames,
    allProducts,
    allCategories,
    'en',
  );
  assert.deepEqual(
    secondary.map((s) => s.rawGame.slug),
    ['roblox', 'league-of-legends'],
  );
});

test('all six core universes activate commercially when real published products exist and revert when paused', () => {
  const cocGame = allGames.find((g) => g.slug === 'clash-of-clans');
  const cs2Game = allGames.find((g) => g.slug === 'counter-strike-2');
  assert.ok(cocGame && cs2Game);

  const cocDraft: Product = {
    id: 'test-coc-draft',
    slug: 'test-coc-gemas',
    gameSlug: 'clash-of-clans',
    categoryId: 'cat-coc-gems',
    name: 'Clash of Clans Test Gems',
    description: 'Test description',
    deliveryType: 'AUTOMATIC',
    estimatedDeliveryText: 'Inmediata',
    region: 'LATAM',
    regionShort: 'LATAM',
    platforms: ['Móvil'],
    compatibilityNote: 'Supercell ID',
    restrictions: 'Sin contraseña',
    isFeatured: false,
    isActive: false,
    publicationStatus: 'DRAFT',
    availability: 'AVAILABLE',
    currency: 'ARS',
    popularityRank: 50,
    productKind: 'CURRENCY',
    badgeCode: 'GEMS',
    unitLabel: 'GEMAS',
    variants: [
      { id: 'v-coc-1', productId: 'test-coc-draft', name: '500 Gemas', priceArs: 6900, isActive: true },
    ],
  };

  // Draft must NOT activate the universe commercially
  const entryWithDraft = buildUniverseEntry(cocGame, [cocDraft], allCategories, 'es');
  assert.equal(entryWithDraft.commercialStatus, 'NO_PUBLISHED_PRODUCTS');
  assert.equal(entryWithDraft.isCommercialActive, false);
  assert.equal(entryWithDraft.productCount, 0);
  assert.equal(entryWithDraft.lowestPriceArs, null);

  // Published CS2 item automatically transitions CS2 from UNDER_EVALUATION to ACTIVE_IN_STORE
  const cs2Published: Product = {
    ...cocDraft,
    id: 'test-cs2-pub',
    slug: 'test-cs2-item',
    gameSlug: 'counter-strike-2',
    platforms: ['PC'],
    publicationStatus: 'PUBLISHED',
    isActive: true,
    variants: [
      { id: 'v-cs2-1', productId: 'test-cs2-pub', name: 'Item base', priceArs: 14500, isActive: true },
    ],
  };

  const cs2ActiveEntry = buildUniverseEntry(cs2Game, [cs2Published], allCategories, 'es');
  assert.equal(cs2ActiveEntry.commercialStatus, 'ACTIVE_IN_STORE');
  assert.equal(cs2ActiveEntry.statusKind, 'active');
  assert.equal(cs2ActiveEntry.isCommercialActive, true);
  assert.equal(cs2ActiveEntry.productCount, 1);
  assert.equal(cs2ActiveEntry.lowestPriceArs, 14500);

  // Direct status helper distinguishes explicit evaluation from unpopulated active/coming-soon
  assert.equal(resolveUniverseCommercialStatus({ catalogStatus: 'PLANNED' }, 0), 'UNDER_EVALUATION');
  assert.equal(resolveUniverseCommercialStatus({ catalogStatus: 'ACTIVE' }, 0), 'NO_PUBLISHED_PRODUCTS');
  assert.equal(resolveUniverseCommercialStatus({ catalogStatus: 'PLANNED' }, 2), 'ACTIVE_IN_STORE');
});

test('filterUniverseEntries supports ES/EN names, currencies, publishers, and platform keywords', () => {
  const entriesEn = resolveAllUniverseEntries(
    allGames,
    allProducts,
    allCategories,
    'en',
  );
  assert.equal(entriesEn.length, allGames.length);

  // Search by English keyword for Fortnite
  const vBucksMatches = filterUniverseEntries(
    'V-Bucks',
    entriesEn,
    allProducts,
    allCategories,
  );
  assert.deepEqual(
    vBucksMatches.map((m) => m.rawGame.slug),
    ['fortnite'],
  );

  // Search by Spanish keyword while interface is in English
  const pavosMatches = filterUniverseEntries(
    'PaVos',
    entriesEn,
    allProducts,
    allCategories,
  );
  assert.deepEqual(
    pavosMatches.map((m) => m.rawGame.slug),
    ['fortnite'],
  );

  // Search by publisher & platform keyword for CoC / CS2
  const supercellMobile = filterUniverseEntries(
    'Supercell Mobile',
    entriesEn,
    allProducts,
    allCategories,
  );
  assert.ok(supercellMobile.some((m) => m.rawGame.slug === 'clash-of-clans'));

  const valveSteam = filterUniverseEntries(
    'Steam Valve',
    entriesEn,
    allProducts,
    allCategories,
  );
  assert.deepEqual(
    valveSteam.map((m) => m.rawGame.slug),
    ['counter-strike-2'],
  );

  const empty = filterUniverseEntries(
    'nonexistent-universe-xyz',
    entriesEn,
    allProducts,
    allCategories,
  );
  assert.equal(empty.length, 0);
});

test('resolveRecentUniverseEntries deduplicates and resolves localized game entries cleanly', () => {
  const recents = resolveRecentUniverseEntries(
    ['counter-strike-2', 'valorant', 'counter-strike-2', 'invalid-slug'],
    allGames,
    allProducts,
    allCategories,
    'en',
  );
  assert.deepEqual(
    recents.map((r) => r.rawGame.slug),
    ['counter-strike-2', 'valorant'],
  );
});
