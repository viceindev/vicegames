import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDefaultPreferences,
  DEFAULT_VICE_PREFERENCES,
  isViceCurrency,
  isViceLanguage,
  parseStoredPreferences,
  resolveEffectiveReducedMotion,
  resolveHtmlLang,
  sanitizeVicePreferences,
  serializePreferences,
  VICE_CURRENCIES,
  VICE_LANGUAGES,
  VICE_PREFERENCES_STORAGE_KEY,
  type VicePreferences,
} from './preferencesLogic';

test('1. defaults to light theme, system motion, es language, and ARS currency when storage is empty or malformed', () => {
  assert.equal(VICE_PREFERENCES_STORAGE_KEY, 'vice_preferences_v1');
  assert.deepEqual(DEFAULT_VICE_PREFERENCES, {
    theme: 'light',
    motion: 'system',
    language: 'es',
    currency: 'ARS',
  });
  assert.deepEqual(parseStoredPreferences(null), DEFAULT_VICE_PREFERENCES);
  assert.deepEqual(parseStoredPreferences(''), DEFAULT_VICE_PREFERENCES);
  assert.deepEqual(parseStoredPreferences('{broken-json'), DEFAULT_VICE_PREFERENCES);
  assert.deepEqual(sanitizeVicePreferences(null), DEFAULT_VICE_PREFERENCES);
  assert.deepEqual(sanitizeVicePreferences(['light', 'system']), DEFAULT_VICE_PREFERENCES);
});

test('2 & 3. migrates legacy preferences containing only theme and motion without losing dark theme or reduced motion', () => {
  const legacyLight = parseStoredPreferences(JSON.stringify({ theme: 'light', motion: 'system' }));
  assert.deepEqual(legacyLight, {
    theme: 'light',
    motion: 'system',
    language: 'es',
    currency: 'ARS',
  });

  const legacyDarkReduced = parseStoredPreferences(
    JSON.stringify({ theme: 'dark', motion: 'reduce' }),
  );
  assert.deepEqual(legacyDarkReduced, {
    theme: 'dark',
    motion: 'reduce',
    language: 'es',
    currency: 'ARS',
  });

  const legacyDarkOnly = parseStoredPreferences(JSON.stringify({ theme: 'dark' }));
  assert.deepEqual(legacyDarkOnly, {
    theme: 'dark',
    motion: 'system',
    language: 'es',
    currency: 'ARS',
  });
});

test('4 & 5. accepts es and en languages and rejects invalid languages', () => {
  assert.deepEqual(VICE_LANGUAGES, ['es', 'en']);

  for (const lang of VICE_LANGUAGES) {
    assert.equal(isViceLanguage(lang), true);
    const parsed = sanitizeVicePreferences({ language: lang });
    assert.equal(parsed.language, lang);
  }

  assert.equal(resolveHtmlLang('es'), 'es-AR');
  assert.equal(resolveHtmlLang('en'), 'en');

  for (const invalid of ['fr', 'pt', 'ES', 'EN', 'es-AR', '', 123, null, undefined]) {
    assert.equal(isViceLanguage(invalid), false);
    const parsed = sanitizeVicePreferences({ language: invalid, theme: 'dark' });
    assert.equal(parsed.language, 'es');
    assert.equal(parsed.theme, 'dark');
  }
});

test('6 & 7. accepts all nine supported currencies and rejects invalid currencies', () => {
  assert.deepEqual(VICE_CURRENCIES, [
    'ARS',
    'USD',
    'EUR',
    'BRL',
    'CLP',
    'COP',
    'MXN',
    'PEN',
    'UYU',
  ]);
  assert.equal(VICE_CURRENCIES.length, 9);

  for (const currency of VICE_CURRENCIES) {
    assert.equal(isViceCurrency(currency), true);
    const parsed = sanitizeVicePreferences({ currency });
    assert.equal(parsed.currency, currency);
  }

  for (const invalid of ['BTC', 'GBP', 'JPY', 'ars', 'usd', '', 999, null, undefined]) {
    assert.equal(isViceCurrency(invalid), false);
    const parsed = sanitizeVicePreferences({ currency: invalid, language: 'en' });
    assert.equal(parsed.currency, 'ARS');
    assert.equal(parsed.language, 'en');
  }
});

test('8. serializes and parses all four preferences accurately', () => {
  const prefs: VicePreferences = {
    theme: 'dark',
    motion: 'reduce',
    language: 'en',
    currency: 'BRL',
  };

  const json = serializePreferences(prefs);
  assert.equal(json, '{"theme":"dark","motion":"reduce","language":"en","currency":"BRL"}');
  assert.deepEqual(parseStoredPreferences(json), prefs);
});

test('9. createDefaultPreferences resets all four preferences to defaults cleanly', () => {
  const modified: VicePreferences = {
    theme: 'dark',
    motion: 'reduce',
    language: 'en',
    currency: 'USD',
  };
  assert.notDeepEqual(modified, DEFAULT_VICE_PREFERENCES);

  const reset = createDefaultPreferences();
  assert.deepEqual(reset, {
    theme: 'light',
    motion: 'system',
    language: 'es',
    currency: 'ARS',
  });
  assert.notEqual(reset, DEFAULT_VICE_PREFERENCES);
  assert.equal(
    serializePreferences(reset),
    '{"theme":"light","motion":"system","language":"es","currency":"ARS"}',
  );
});

test('10. sanitizes stored preferences and strips unknown or sensitive fields', () => {
  const raw = JSON.stringify({
    theme: 'dark',
    motion: 'reduce',
    language: 'en',
    currency: 'UYU',
    email: 'secret@example.com',
    token: 'abc123',
    password: 'hunter2',
    cardNumber: '4111',
    unknownFlag: true,
  });

  const parsed = parseStoredPreferences(raw);
  assert.deepEqual(parsed, {
    theme: 'dark',
    motion: 'reduce',
    language: 'en',
    currency: 'UYU',
  });
  assert.equal(
    serializePreferences(parsed),
    '{"theme":"dark","motion":"reduce","language":"en","currency":"UYU"}',
  );

  // Even if caller passes unvalidated fields at runtime via cast, serializePreferences strips them
  const dirtyCast = {
    theme: 'light',
    motion: 'system',
    language: 'es',
    currency: 'MXN',
    accessToken: 'secret-token',
  } as unknown as VicePreferences;
  assert.equal(
    serializePreferences(dirtyCast),
    '{"theme":"light","motion":"system","language":"es","currency":"MXN"}',
  );
});

test('resolveEffectiveReducedMotion always honors OS reduced-motion accessibility setting', () => {
  assert.equal(resolveEffectiveReducedMotion('system', false), false);
  assert.equal(resolveEffectiveReducedMotion('system', true), true);
  assert.equal(resolveEffectiveReducedMotion('reduce', false), true);
  assert.equal(resolveEffectiveReducedMotion('reduce', true), true);
});
