import test from 'node:test';
import assert from 'node:assert/strict';
import { formatArs } from './format';
import { IS_DEMO_DATA } from '../data/demo/catalogDemo';
import { MEDIA_REGISTRY } from '../data/mediaRegistry';
import { catalogService } from '../services/catalogService';

test('formatArs formats integer ARS amounts cleanly using es-AR locale', () => {
  const normalizeSpaces = (str: string) => str.replace(/\u00A0/g, ' ');
  assert.equal(normalizeSpaces(formatArs(0)), '$ 0');
  assert.equal(normalizeSpaces(formatArs(7900)), '$ 7.900');
  assert.equal(normalizeSpaces(formatArs(34500)), '$ 34.500');
  assert.equal(normalizeSpaces(formatArs(1250000)), '$ 1.250.000');
  assert.equal(normalizeSpaces(formatArs(-0)), '$ 0');
});

test('catalogService exposes active catalog structure and upcoming titles without fictional stock', () => {
  assert.equal(IS_DEMO_DATA, true);
  assert.equal(catalogService.isDemoMode(), true);

  // Active games remain 4 with unchanged ARS catalog products
  const games = catalogService.getGames();
  assert.equal(games.length, 4);

  const products = catalogService.getProducts();
  assert.equal(products.length, 6);

  const valorant = catalogService.getGameBySlug('valorant');
  assert.ok(valorant);
  assert.equal(valorant.name, 'Valorant');

  const valProducts = catalogService.getProductsByGameSlug('valorant');
  assert.equal(valProducts.length, 2);

  const vpProduct = catalogService.getProductBySlug('valorant-points-las');
  assert.ok(vpProduct);
  assert.equal(vpProduct.deliveryType, 'AUTOMATIC');
  assert.equal(catalogService.getLowestPriceArs(vpProduct), 7900);

  // Upcoming titles: Clash of Clans is priority COMING_SOON + 6 planned, with zero fictional products
  const upcoming = catalogService.getUpcomingGames();
  assert.equal(upcoming.length, 7);
  assert.equal(upcoming[0].slug, 'clash-of-clans');
  assert.equal(upcoming[0].catalogStatus, 'COMING_SOON');
  for (const title of upcoming) {
    assert.equal(catalogService.getProductsByGameSlug(title.slug).length, 0);
  }

  // Global Gift Cards category + 6 target brands with zero forged assets
  const globalCats = catalogService.getGlobalCategories();
  assert.equal(globalCats.length, 1);
  assert.equal(globalCats[0].slug, 'gift-cards');
  assert.equal(globalCats[0].gameId, null);

  const giftCardBrands = catalogService.getGiftCardBrands();
  assert.equal(giftCardBrands.length, 6);
  for (const brand of giftCardBrands) {
    const media = MEDIA_REGISTRY.find((m) => m.key === brand.mediaAssetKey);
    assert.ok(media);
    assert.equal(media.provenance, 'PENDING_AUTHORIZATION');
    assert.equal(media.assetPath, null);
  }
});
