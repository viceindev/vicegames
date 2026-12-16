import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_CATEGORIES, DEMO_GAMES, DEMO_PRODUCTS } from '../data/demo/catalogDemo';
import {
  getAdaptiveProductFieldConfig,
  slugifyTitle,
  validateAdminCategoryInput,
  validateAdminProductInput,
} from './adminValidation';

test('slugifyTitle normalizes Spanish accents and punctuation cleanly', () => {
  assert.equal(
    slugifyTitle('Gemas Clash of Clans — Edición Rápida!'),
    'gemas-clash-of-clans-edicion-rapida',
  );
});

test('getAdaptiveProductFieldConfig adapts form hints by product type and universe', () => {
  const cs2Item = getAdaptiveProductFieldConfig('DIGITAL_ITEM', 'counter-strike-2');
  assert.equal(cs2Item.showSteamTransferabilityNotice, true);
  assert.equal(cs2Item.showCurrencyUnitField, false);
  assert.equal(cs2Item.recommendedDeliveryMode, 'MANUAL');

  const cocGems = getAdaptiveProductFieldConfig('CURRENCY', 'clash-of-clans');
  assert.equal(cocGems.showSupercellCredentialNotice, true);
  assert.equal(cocGems.showCurrencyUnitField, true);
  assert.equal(cocGems.recommendedDeliveryMode, 'AUTOMATIC');
});

test('validateAdminProductInput blocks duplicate slugs, invalid ARS prices, and P2P/account-sale copy', () => {
  const invalid = validateAdminProductInput(
    {
      categoryId: 'cat-val-points',
      gameSlug: 'valorant',
      slug: 'valorant-points-las',
      name: 'Venta de cuenta Valorant',
      description: 'Descripción de prueba suficientemente larga',
      productKind: 'CURRENCY',
      badgeCode: 'VP',
      unitLabel: 'VP',
      region: 'Argentina',
      regionShort: 'AR',
      platforms: ['PC'],
      compatibilityNote: 'LAS',
      restrictions: 'Solo LAS',
      deliveryType: 'AUTOMATIC',
      estimatedDeliveryText: 'Inmediata',
      availability: 'AVAILABLE',
      publicationStatus: 'DRAFT',
      isFeatured: false,
      variants: [{ id: 'v1', productId: 'p1', name: 'Pack', priceArs: 0, isActive: true }],
    },
    DEMO_PRODUCTS,
    DEMO_GAMES,
    DEMO_CATEGORIES,
  );

  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors.slug);
  assert.ok(invalid.errors.policy);
  assert.ok(invalid.errors.variants);
});

test('validateAdminCategoryInput enforces game association for GAME scope and allows GLOBAL without gameId', () => {
  const missingGame = validateAdminCategoryInput(
    {
      scope: 'GAME',
      gameId: null,
      gameIds: [],
      slug: 'cs2-skins-test',
      name: 'Skins CS2',
      vertical: 'pases-y-lotes',
      isActive: true,
    },
    DEMO_CATEGORIES,
  );
  assert.equal(missingGame.ok, false);
  assert.ok(missingGame.errors.gameIds);

  const validGlobal = validateAdminCategoryInput(
    {
      scope: 'GLOBAL',
      gameId: null,
      slug: 'promos-globales',
      name: 'Promociones Digitales',
      vertical: 'tarjetas-saldo',
      isActive: true,
    },
    DEMO_CATEGORIES,
  );
  assert.equal(validGlobal.ok, true);
});
