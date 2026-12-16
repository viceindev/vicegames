import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogService } from '../services/catalogService';
import { resolveSupportReply } from './supportAssistant';

test('answers core support topics in Spanish from local KB and live catalog without inventing data', () => {
  const buy = resolveSupportReply('¿Cómo comprar en VICE?', 'es');
  assert.equal(buy.matched, true);
  assert.equal(buy.topicId, 'topic-how-to-buy');
  assert.equal(buy.actionRoute, '/catalogo');

  const games = resolveSupportReply('¿Qué juegos están disponibles?', 'es');
  assert.equal(games.matched, true);
  assert.equal(games.topicId, 'topic-available-games');
  assert.ok(games.answer.includes('Valorant'));
  assert.ok(games.answer.includes('Clash of Clans'));

  const variants = resolveSupportReply('Cómo elijo productos y variantes o denominaciones', 'es');
  assert.equal(variants.matched, true);
  assert.equal(variants.topicId, 'topic-products-variants');

  const currency = resolveSupportReply('¿En qué moneda figuran los precios?', 'es');
  assert.equal(currency.matched, true);
  assert.equal(currency.topicId, 'topic-currency-ars');
  assert.ok(currency.answer.includes('ARS'));

  const payments = resolveSupportReply('¿Qué métodos de pago aceptan?', 'es');
  assert.equal(payments.matched, true);
  assert.equal(payments.topicId, 'topic-payment-methods');
  assert.ok(payments.answer.includes('Mercado Pago Checkout Pro'));

  const delivery = resolveSupportReply('¿Cuál es la diferencia entre entrega automática y manual?', 'es');
  assert.equal(delivery.matched, true);
  assert.equal(delivery.topicId, 'topic-delivery-modes');

  const model = resolveSupportReply('¿Cómo funciona VICE? ¿Hay vendedores externos?', 'es');
  assert.equal(model.matched, true);
  assert.equal(model.topicId, 'topic-how-vice-works');
});

test('answers core support topics in English via existing i18n dictionary', () => {
  const buy = resolveSupportReply('How do I buy on VICE?', 'en');
  assert.equal(buy.matched, true);
  assert.equal(buy.topicId, 'topic-how-to-buy');
  assert.ok(buy.answer.includes('Shopping on VICE'));

  const payments = resolveSupportReply('What payment methods are accepted?', 'en');
  assert.equal(payments.matched, true);
  assert.equal(payments.topicId, 'topic-payment-methods');
  assert.ok(payments.answer.includes('Mercado Pago Checkout Pro'));

  const delivery = resolveSupportReply('How does automatic and manual delivery work?', 'en');
  assert.equal(delivery.matched, true);
  assert.equal(delivery.topicId, 'topic-delivery-modes');
  assert.ok(delivery.answer.toLowerCase().includes('automatic'));
});

test('reports real game lifecycle status honestly and never invents stock or prices for inactive games', () => {
  const games = catalogService.getAllGames();
  const products = catalogService.getProducts();

  const valorant = resolveSupportReply('¿Tienen Valorant?', 'es', { games, products });
  assert.equal(valorant.matched, true);
  assert.equal(valorant.sourceType, 'CATALOG');
  assert.equal(valorant.actionRoute, '/juego/valorant');

  const coc = resolveSupportReply('Venden gemas de Clash of Clans?', 'es', { games, products });
  assert.equal(coc.matched, true);
  assert.equal(coc.sourceType, 'CATALOG');
  assert.equal(coc.actionRoute, '/juego/clash-of-clans');
  assert.ok(coc.answer.includes('todavía no tiene productos publicados, stock ni precios en ARS'));

  const cs2 = resolveSupportReply('Do you sell CS2 skins?', 'en', { games, products });
  assert.equal(cs2.matched, true);
  assert.equal(cs2.sourceType, 'CATALOG');
  assert.equal(cs2.actionRoute, '/juego/counter-strike-2');
  assert.ok(cs2.answer.includes('no published products, stock, or active ARS prices'));
});

test('enforces strict guardrails for order status, credentials, human agents, and unknown queries', () => {
  const orderReply = resolveSupportReply('Dónde está mi pedido 1042?', 'es');
  assert.equal(orderReply.matched, false);
  assert.equal(orderReply.sourceType, 'GUARDRAIL');
  assert.equal(orderReply.actionRoute, '/ayuda');

  const passwordReply = resolveSupportReply('Can I send you my game password?', 'en');
  assert.equal(passwordReply.matched, false);
  assert.equal(passwordReply.sourceType, 'GUARDRAIL');
  assert.ok(passwordReply.answer.toLowerCase().includes('never ask'));

  const humanReply = resolveSupportReply('Quiero hablar con un operador humano por WhatsApp', 'es');
  assert.equal(humanReply.matched, false);
  assert.equal(humanReply.sourceType, 'GUARDRAIL');
  assert.equal(humanReply.actionRoute, '/ayuda');

  const unknownReply = resolveSupportReply('xyzzy plugh qwerty 999', 'es');
  assert.equal(unknownReply.matched, false);
  assert.equal(unknownReply.sourceType, 'FALLBACK');
  assert.equal(unknownReply.actionRoute, '/ayuda');

  const emptyReply = resolveSupportReply('   ', 'en');
  assert.equal(emptyReply.matched, false);
  assert.equal(emptyReply.sourceType, 'FALLBACK');
  assert.equal(emptyReply.actionRoute, '/ayuda');
});
