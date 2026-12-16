import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogService } from '../services/catalogService';
import { runGlobalSearch } from './globalSearch';

test('runGlobalSearch finds active games, directory games (Clash of Clans, CS2), ARS products, and destinations', () => {
  const data = {
    games: catalogService.getAllGames(),
    products: catalogService.getProducts(),
    categories: catalogService.getAllCategories(),
    giftCardBrands: catalogService.getGiftCardBrands(),
  };

  // Search for Clash of Clans (non-buyable directory entry)
  const coc = runGlobalSearch('clash', data);
  assert.ok(coc.games.some((g) => g.game.slug === 'clash-of-clans'));
  const cocMatch = coc.games.find((g) => g.game.slug === 'clash-of-clans');
  assert.equal(cocMatch?.activeProductCount, 0);
  assert.equal(cocMatch?.lowestPriceArs, null);

  // Search for Counter-Strike 2 / CS2
  const cs2 = runGlobalSearch('cs2', data);
  assert.ok(cs2.games.some((g) => g.game.slug === 'counter-strike-2'));

  // Search for product by badgeCode / unitLabel
  const pase = runGlobalSearch('pase', data);
  assert.ok(pase.products.some((p) => p.product.slug === 'valorant-pase-acto-asistido'));

  // Empty query returns highlighted suggestions
  const empty = runGlobalSearch('', data);
  assert.ok(empty.games.length >= 4);
  assert.ok(empty.products.length >= 4);
  assert.ok(empty.destinations.length >= 3);
});
