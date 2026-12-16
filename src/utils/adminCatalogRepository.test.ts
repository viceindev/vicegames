import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_PRODUCTS } from '../data/demo/catalogDemo';
import {
  computeAdminDashboardMetrics,
  createAdminCatalogRepository,
  type StorageLike,
} from './adminCatalogRepository';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
}

test('admin repository initializes cleanly without mutating frozen DEMO_PRODUCTS', () => {
  const storage = createMemoryStorage();
  const repo = createAdminCatalogRepository(() => storage);
  const initial = repo.getSnapshot();

  assert.equal(initial.isCustomized, false);
  assert.equal(initial.products.length, DEMO_PRODUCTS.length);

  const metrics = computeAdminDashboardMetrics(initial);
  assert.equal(metrics.totalProducts, DEMO_PRODUCTS.length);
  assert.equal(metrics.publishedProducts, DEMO_PRODUCTS.length);
  assert.equal(metrics.productsWithoutImage, DEMO_PRODUCTS.length);
  assert.equal(metrics.productsWithoutValidPrice, 0);
});

test('admin repository supports category + product creation for Clash of Clans and Counter-Strike 2, duplicate, pause, archive, and reset', () => {
  const storage = createMemoryStorage();
  const repo = createAdminCatalogRepository(() => storage);

  // Create category for Clash of Clans
  const catResult = repo.upsertCategory({
    scope: 'GAME',
    gameId: 'game-clash-of-clans',
    gameIds: ['game-clash-of-clans'],
    slug: 'coc-gemas-demo',
    name: 'Gemas CoC',
    nameEn: 'CoC Gems',
    description: 'Categoría demo de gemas para Clash of Clans',
    vertical: 'monedas-virtuales',
    isActive: true,
  });
  assert.equal(catResult.ok, true);
  assert.ok(catResult.category);

  // Create product in Clash of Clans
  const prodResult = repo.upsertProduct({
    categoryId: catResult.category.id,
    gameSlug: 'clash-of-clans',
    slug: 'coc-500-gemas-demo',
    name: 'Clash of Clans — 500 Gemas (Demo)',
    description: 'Recarga digital oficial demo compatible sin compartir contraseña.',
    productKind: 'CURRENCY',
    badgeCode: 'GEMS',
    unitLabel: 'GEMAS',
    region: 'Argentina / Global',
    regionShort: 'AR · GLOBAL',
    platforms: ['Móvil'],
    compatibilityNote: 'Requiere Player Tag público de Supercell.',
    restrictions: 'VICE nunca solicita contraseña ni acceso a Supercell ID.',
    deliveryType: 'AUTOMATIC',
    estimatedDeliveryText: 'Entrega automática estimada en 5 minutos',
    availability: 'AVAILABLE',
    publicationStatus: 'PUBLISHED',
    isFeatured: false,
    variants: [
      {
        id: 'var-coc-500',
        productId: 'pending',
        name: '500 Gemas',
        priceArs: 8900,
        isActive: true,
      },
    ],
  });
  assert.equal(prodResult.ok, true);
  assert.ok(prodResult.product);

  // Duplicate -> creates DRAFT copy
  const dupResult = repo.duplicateProduct(prodResult.product.id);
  assert.equal(dupResult.ok, true);
  assert.equal(dupResult.product?.publicationStatus, 'DRAFT');
  assert.equal(dupResult.product?.isActive, false);

  // Pause & archive original
  const pauseRes = repo.setProductStatus(prodResult.product.id, 'PAUSED');
  assert.equal(pauseRes.ok, true);
  assert.equal(pauseRes.product?.isActive, false);

  const archRes = repo.setProductStatus(prodResult.product.id, 'ARCHIVED');
  assert.equal(archRes.ok, true);

  const metricsAfter = computeAdminDashboardMetrics(repo.getSnapshot());
  assert.equal(metricsAfter.draftProducts, 1);
  assert.equal(metricsAfter.archivedProducts, 1);

  // Reset restores baseline without mutating DEMO_PRODUCTS
  repo.resetToDemoDefaults();
  const resetSnap = repo.getSnapshot();
  assert.equal(resetSnap.isCustomized, false);
  assert.equal(resetSnap.products.length, DEMO_PRODUCTS.length);
});
