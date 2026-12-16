import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogService } from '../services/catalogService';
import { filterAndSortProducts, DEFAULT_CATALOG_FILTERS } from '../utils/catalogFilter';
import { resolveCommercialVerticalTiles } from '../utils/catalogPresentation';
import { formatArs } from '../utils/format';
import {
  getCurrencyOptions,
  getDictionary,
  getLocalizedFaqCategories,
  getLocalizedFaqItems,
  getLocalizedHomeFaqItems,
  localizeCategory,
  localizeGame,
  localizeGiftCardBrand,
  localizePlatform,
  localizeProduct,
  resolveTranslationWithFallback,
} from './index';

function assertSameStructure(esNode: unknown, enNode: unknown, path: string): void {
  if (typeof esNode === 'string') {
    assert.equal(typeof enNode, 'string', `Expected string at ${path}`);
    assert.ok((enNode as string).trim().length > 0, `Empty EN string at ${path}`);
    assert.ok(esNode.trim().length > 0, `Empty ES string at ${path}`);
    return;
  }

  if (typeof esNode === 'function') {
    assert.equal(typeof enNode, 'function', `Expected function at ${path}`);
    return;
  }

  if (Array.isArray(esNode)) {
    assert.ok(Array.isArray(enNode), `Expected array at ${path}`);
    assert.equal(
      (enNode as unknown[]).length,
      esNode.length,
      `Array length mismatch at ${path}`,
    );
    esNode.forEach((item, index) => {
      assertSameStructure(item, (enNode as unknown[])[index], `${path}[${index}]`);
    });
    return;
  }

  if (esNode && typeof esNode === 'object') {
    assert.ok(enNode && typeof enNode === 'object', `Expected object at ${path}`);
    const esKeys = Object.keys(esNode as Record<string, unknown>).sort();
    const enKeys = Object.keys(enNode as Record<string, unknown>).sort();
    assert.deepEqual(enKeys, esKeys, `Key mismatch at ${path}`);
    for (const key of esKeys) {
      assertSameStructure(
        (esNode as Record<string, unknown>)[key],
        (enNode as Record<string, unknown>)[key],
        `${path}.${key}`,
      );
    }
  }
}

test('ES and EN dictionaries maintain exact structural parity and non-empty strings', () => {
  const es = getDictionary('es');
  const en = getDictionary('en');
  assertSameStructure(es, en, 'dict');

  assert.equal(getCurrencyOptions('es').length, 9);
  assert.equal(getCurrencyOptions('en').length, 9);
});

test('resolveTranslationWithFallback falls back to ES when EN string is empty or missing', () => {
  const es = getDictionary('es');
  const enWithBlank = {
    ...getDictionary('en'),
    navigation: {
      ...getDictionary('en').navigation,
      catalog: '   ',
    },
  };

  const resolved = resolveTranslationWithFallback(
    'en',
    (dict) => dict.navigation.catalog,
    { es, en: enWithBlank },
  );
  assert.equal(resolved, es.navigation.catalog);

  const normal = resolveTranslationWithFallback('en', (dict) => dict.navigation.home);
  assert.equal(normal, 'Home');
});

test('domain localization preserves ARS prices, slugs, and IDs while translating copy to EN', () => {
  const products = catalogService.getProducts();
  for (const rawProduct of products) {
    const enProduct = localizeProduct(rawProduct, 'en');
    assert.equal(enProduct.id, rawProduct.id);
    assert.equal(enProduct.slug, rawProduct.slug);
    assert.equal(enProduct.variants.length, rawProduct.variants.length);
    enProduct.variants.forEach((variant, idx) => {
      assert.equal(variant.id, rawProduct.variants[idx]?.id);
      assert.equal(variant.priceArs, rawProduct.variants[idx]?.priceArs);
    });
  }

  const lote = catalogService.getProductBySlug('fortnite-lote-inicio-editorial');
  assert.ok(lote);
  const enLote = localizeProduct(lote, 'en');
  assert.equal(enLote.badgeCode, 'BUNDLE');
  assert.ok(enLote.name.includes('Cosmetic Bundle'));

  const coc = catalogService.getGameBySlug('clash-of-clans');
  assert.ok(coc);
  const enCoc = localizeGame(coc, 'en');
  assert.ok(enCoc.tagline.includes('Mobile strategy'));

  const cat = catalogService.getCategoryById('cat-val-passes');
  assert.ok(cat);
  assert.equal(localizeCategory(cat, 'en').name, 'Battle Passes');

  const brand = catalogService.getGiftCardBrands()[0];
  assert.ok(brand);
  const enBrand = localizeGiftCardBrand(brand, 'en');
  assert.notEqual(enBrand.summary, brand.summary);

  assert.equal(localizePlatform('Consolas', 'en'), 'Consoles');
  assert.equal(localizePlatform('Móvil', 'en'), 'Mobile');
});

test('FAQ and catalog helpers support EN filtering, vertical tiles, and consistent ARS formatting', () => {
  const faqCategoriesEn = getLocalizedFaqCategories('en');
  assert.equal(faqCategoriesEn.length, 7);
  assert.equal(faqCategoriesEn[0]?.label, 'Purchasing');

  const faqItemsEn = getLocalizedFaqItems('en');
  assert.equal(faqItemsEn.length, 12);
  assert.ok(faqItemsEn.every((item) => item.question.length > 0 && item.answer.length > 0));
  assert.ok(getLocalizedHomeFaqItems('en').length >= 3);

  // ARS formatting keeps integer Argentine peso amounts without currency conversion
  const esFormatted = formatArs(7900, 'es').replace(/\u00A0/g, ' ');
  const enFormatted = formatArs(7900, 'en').replace(/\u00A0/g, ' ');
  assert.equal(esFormatted, '$ 7.900');
  assert.equal(enFormatted, '$7,900');

  const products = catalogService.getProducts();
  const games = catalogService.getGames();
  const categories = catalogService.getAllCategories();

  const enMatches = filterAndSortProducts(
    products,
    { ...DEFAULT_CATALOG_FILTERS, query: 'Cosmetic Bundle' },
    games,
    categories,
    'en',
  );
  assert.equal(enMatches.length, 1);
  assert.equal(enMatches[0]?.slug, 'fortnite-lote-inicio-editorial');

  const enTiles = resolveCommercialVerticalTiles(products, categories, 'en');
  assert.equal(enTiles.find((t) => t.vertical === 'monedas-virtuales')?.label, 'Virtual currencies');
});
