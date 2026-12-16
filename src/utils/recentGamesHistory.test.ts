import assert from 'node:assert/strict';
import test from 'node:test';
import {
  clearRecentGameSlugs,
  MAX_RECENT_GAMES,
  parseRecentGameSlugs,
  pushRecentGameSlug,
  readRecentGameSlugs,
  RECENT_GAMES_STORAGE_KEY,
  recordRecentGameVisit,
  sanitizeRecentGameSlugs,
  type StorageLike,
} from './recentGamesHistory';

const VALID_SLUGS = new Set([
  'valorant',
  'fortnite',
  'roblox',
  'league-of-legends',
  'clash-of-clans',
  'counter-strike-2',
  'minecraft',
]);

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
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

test('pushRecentGameSlug prepends newest visit, removes duplicates, and caps length', () => {
  let list: string[] = [];
  list = pushRecentGameSlug(list, 'valorant', VALID_SLUGS);
  list = pushRecentGameSlug(list, 'fortnite', VALID_SLUGS);
  list = pushRecentGameSlug(list, 'clash-of-clans', VALID_SLUGS);
  list = pushRecentGameSlug(list, 'valorant', VALID_SLUGS);

  assert.deepEqual(list, ['valorant', 'clash-of-clans', 'fortnite']);

  list = pushRecentGameSlug(list, 'counter-strike-2', VALID_SLUGS);
  list = pushRecentGameSlug(list, 'roblox', VALID_SLUGS);
  list = pushRecentGameSlug(list, 'minecraft', VALID_SLUGS);

  assert.equal(list.length, MAX_RECENT_GAMES);
  assert.deepEqual(list, [
    'minecraft',
    'roblox',
    'counter-strike-2',
    'valorant',
    'clash-of-clans',
  ]);
});

test('sanitizeRecentGameSlugs and parseRecentGameSlugs discard unknown, malformed, or duplicate slugs', () => {
  assert.deepEqual(
    sanitizeRecentGameSlugs(
      ['valorant', 'unknown-game', 'valorant', 123, '', 'counter-strike-2'],
      VALID_SLUGS,
    ),
    ['valorant', 'counter-strike-2'],
  );

  assert.deepEqual(parseRecentGameSlugs('not-valid-json', VALID_SLUGS), []);
  assert.deepEqual(parseRecentGameSlugs('{"slug":"valorant"}', VALID_SLUGS), []);
});

test('recordRecentGameVisit persists to storage and clearRecentGameSlugs empties it cleanly', () => {
  const storage = createMemoryStorage();

  recordRecentGameVisit(storage, 'clash-of-clans', VALID_SLUGS);
  recordRecentGameVisit(storage, 'counter-strike-2', VALID_SLUGS);
  recordRecentGameVisit(storage, 'unknown-slug', VALID_SLUGS);

  const persisted = readRecentGameSlugs(storage, VALID_SLUGS);
  assert.deepEqual(persisted, ['counter-strike-2', 'clash-of-clans']);
  assert.equal(
    storage.getItem(RECENT_GAMES_STORAGE_KEY),
    JSON.stringify(['counter-strike-2', 'clash-of-clans']),
  );

  clearRecentGameSlugs(storage);
  assert.deepEqual(readRecentGameSlugs(storage, VALID_SLUGS), []);
});
