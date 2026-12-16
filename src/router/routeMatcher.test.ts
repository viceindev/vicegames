import test from 'node:test';
import assert from 'node:assert/strict';
import { extractSearch, matchRoute, normalizePath } from './routeMatcher';

test('normalizePath strips trailing slashes and query strings', () => {
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath('/catalogo/'), '/catalogo');
  assert.equal(normalizePath('/gift-cards/'), '/gift-cards');
  assert.equal(normalizePath('/juego/valorant/?ref=nav#top'), '/juego/valorant');
  assert.equal(normalizePath('carrito'), '/carrito');
});

test('extractSearch preserves query string and strips hash fragments', () => {
  assert.equal(extractSearch('/catalogo?categoria=monedas&entrega=AUTOMATIC'), '?categoria=monedas&entrega=AUTOMATIC');
  assert.equal(extractSearch('/catalogo?q=valorant#top'), '?q=valorant');
  assert.equal(extractSearch('/catalogo'), '');
});

test('matchRoute resolves all static VICE routes including /gift-cards, /ayuda and /ajustes', () => {
  assert.deepEqual(matchRoute('/'), { name: 'home', params: {} });
  assert.deepEqual(matchRoute('/catalogo'), { name: 'catalog', params: {} });
  assert.deepEqual(matchRoute('/gift-cards'), { name: 'gift-cards', params: {} });
  assert.deepEqual(matchRoute('/carrito'), { name: 'cart', params: {} });
  assert.deepEqual(matchRoute('/cuenta'), { name: 'account', params: {} });
  assert.deepEqual(matchRoute('/ayuda'), { name: 'help', params: {} });
  assert.deepEqual(matchRoute('/ajustes'), { name: 'settings', params: {} });
  assert.deepEqual(matchRoute('/admin'), { name: 'admin', params: {} });
  assert.deepEqual(matchRoute('/admin/'), { name: 'admin', params: {} });
});

test('matchRoute resolves parameterized game and product routes', () => {
  assert.deepEqual(matchRoute('/juego/valorant'), {
    name: 'game',
    params: { slug: 'valorant' },
  });
  assert.deepEqual(matchRoute('/juego/clash-of-clans'), {
    name: 'game',
    params: { slug: 'clash-of-clans' },
  });
  assert.deepEqual(matchRoute('/producto/valorant-points-las/'), {
    name: 'product',
    params: { slug: 'valorant-points-las' },
  });
  assert.deepEqual(matchRoute('/juego/league-of-legends'), {
    name: 'game',
    params: { slug: 'league-of-legends' },
  });
});

test('matchRoute returns controlled not-found for unknown or malformed paths', () => {
  assert.deepEqual(matchRoute('/desconocido'), {
    name: 'not-found',
    params: { attemptedPath: '/desconocido' },
  });
  assert.deepEqual(matchRoute('/juego/valorant/extra'), {
    name: 'not-found',
    params: { attemptedPath: '/juego/valorant/extra' },
  });
  assert.deepEqual(matchRoute('/producto/%E0%A4%A'), {
    name: 'not-found',
    params: { attemptedPath: '/producto/%E0%A4%A' },
  });
});
