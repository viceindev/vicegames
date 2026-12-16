import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogService } from '../services/catalogService';
import {
  resolveCommercialVerticalTiles,
  resolveProductPassSpec,
} from './catalogPresentation';

test('resolveProductPassSpec differentiates productKind and badgeCode for same-game products', () => {
  const valorant = catalogService.getGameBySlug('valorant');
  const vpProduct = catalogService.getProductBySlug('valorant-points-las');
  const passProduct = catalogService.getProductBySlug('valorant-pase-acto-asistido');

  assert.ok(valorant && vpProduct && passProduct);

  const vpSpec = resolveProductPassSpec(vpProduct, valorant);
  const passSpec = resolveProductPassSpec(passProduct, valorant);

  assert.equal(vpSpec.badgeCode, 'VP');
  assert.equal(vpSpec.productKind, 'CURRENCY');
  assert.equal(passSpec.badgeCode, 'PASE');
  assert.equal(passSpec.productKind, 'BATTLE_PASS');
  assert.notEqual(vpSpec.badgeCode, passSpec.badgeCode);
  assert.notEqual(vpSpec.unitLabel, passSpec.unitLabel);

  const fortnite = catalogService.getGameBySlug('fortnite');
  const pavos = catalogService.getProductBySlug('fortnite-pavos-tarjeta-digital');
  const lote = catalogService.getProductBySlug('fortnite-lote-inicio-editorial');
  assert.ok(fortnite && pavos && lote);

  const pavosSpec = resolveProductPassSpec(pavos, fortnite);
  const loteSpec = resolveProductPassSpec(lote, fortnite);
  assert.equal(pavosSpec.badgeCode, 'PAVOS');
  assert.equal(pavosSpec.productKind, 'CURRENCY');
  assert.equal(loteSpec.badgeCode, 'LOTE');
  assert.equal(loteSpec.productKind, 'BUNDLE');
});

test('resolveCommercialVerticalTiles derives meaningful store verticals with real product counts', () => {
  const products = catalogService.getProducts();
  const categories = catalogService.getAllCategories();

  const tiles = resolveCommercialVerticalTiles(products, categories);
  const monedas = tiles.find((t) => t.vertical === 'monedas-virtuales');
  const pases = tiles.find((t) => t.vertical === 'pases-y-lotes');
  const tarjetas = tiles.find((t) => t.vertical === 'tarjetas-saldo');
  const giftCards = tiles.find((t) => t.vertical === 'gift-cards');

  assert.equal(monedas?.productCount, 3);
  assert.equal(pases?.productCount, 2);
  assert.equal(tarjetas?.productCount, 1);
  assert.equal(giftCards?.productCount, 0);
});
