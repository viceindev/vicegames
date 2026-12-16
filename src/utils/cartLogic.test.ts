import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogService } from '../services/catalogService';
import {
  addCartEntry,
  MAX_CART_ITEM_QUANTITY,
  removeCartEntry,
  resolveCartSnapshot,
  sanitizeStoredCartEntries,
  updateCartEntryQuantity,
  type StoredCartEntry,
} from './cartLogic';

test('cartLogic adds, increments, clamps, updates, and removes entries deterministically', () => {
  let entries: StoredCartEntry[] = [];
  entries = addCartEntry(entries, 'prod-val-vp-pack', 'var-val-1000', 2);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].quantity, 2);

  // Adding same product+variant merges and clamps at MAX_CART_ITEM_QUANTITY
  entries = addCartEntry(entries, 'prod-val-vp-pack', 'var-val-1000', 20);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].quantity, MAX_CART_ITEM_QUANTITY);

  // Updating quantity to 0 removes the entry cleanly
  entries = updateCartEntryQuantity(entries, 'prod-val-vp-pack', 'var-val-1000', 0);
  assert.equal(entries.length, 0);

  // Removing non-existent entry is a safe no-op
  entries = removeCartEntry(entries, 'prod-val-vp-pack', 'var-val-1000');
  assert.equal(entries.length, 0);
});

test('resolveCartSnapshot computes authoritative ARS prices and delivery summary from catalog', () => {
  let entries: StoredCartEntry[] = [];
  entries = addCartEntry(entries, 'prod-val-vp-pack', 'var-val-1000', 2); // 15.500 * 2 = 31.000 (AUTOMATIC)
  entries = addCartEntry(entries, 'prod-val-battlepass', 'var-val-bp-std', 1); // 16.200 * 1 = 16.200 (MANUAL)

  const snapshot = resolveCartSnapshot(entries, (id) =>
    catalogService.getProductById(id),
  );

  assert.equal(snapshot.items.length, 2);
  assert.equal(snapshot.totalQuantity, 3);
  assert.equal(snapshot.subtotalArs, 47200);
  assert.equal(snapshot.hasAutomatic, true);
  assert.equal(snapshot.hasManual, true);
  assert.equal(snapshot.deliverySummary, 'MIXED');
});

test('sanitizeStoredCartEntries rejects malformed storage payloads and ignores injected prices', () => {
  const corrupted = [
    { productId: 'prod-val-vp-pack', variantId: 'var-val-475', quantity: 2, priceArs: 1 },
    { productId: 'prod-val-vp-pack', variantId: 'var-val-475', quantity: 3 },
    { productId: '', variantId: 'var-val-475', quantity: 1 },
    { productId: 'unknown', variantId: 'unknown', quantity: -5 },
    null,
    'bad-entry',
  ];

  const clean = sanitizeStoredCartEntries(corrupted);
  assert.deepEqual(clean, [
    { productId: 'prod-val-vp-pack', variantId: 'var-val-475', quantity: 5 },
  ]);

  const snapshot = resolveCartSnapshot(clean, (id) =>
    catalogService.getProductById(id),
  );
  // Authoritative catalog price is 7900 ARS, never the injected priceArs: 1
  assert.equal(snapshot.subtotalArs, 39500);
});
