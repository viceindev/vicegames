export const RECENT_GAMES_STORAGE_KEY = 'vice_recent_games_v1';
export const RECENT_GAMES_UPDATED_EVENT = 'vice:recent-games-updated';
export const MAX_RECENT_GAMES = 5;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function sanitizeRecentGameSlugs(
  raw: unknown,
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  if (!Array.isArray(raw) || maxItems <= 0) return [];

  const result: string[] = [];
  const seen = new Set<string>();

  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const normalized = item.trim();
    if (!normalized || seen.has(normalized) || !validSlugs.has(normalized)) continue;
    seen.add(normalized);
    result.push(normalized);
    if (result.length >= maxItems) break;
  }

  return result;
}

export function pushRecentGameSlug(
  current: readonly string[],
  slug: string,
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  const normalized = slug.trim();
  const base = sanitizeRecentGameSlugs(current, validSlugs, maxItems);
  if (!normalized || !validSlugs.has(normalized) || maxItems <= 0) {
    return base;
  }

  const next = [normalized, ...base.filter((item) => item !== normalized)];
  return next.slice(0, maxItems);
}

export function parseRecentGameSlugs(
  rawJson: string | null,
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  if (!rawJson) return [];
  try {
    return sanitizeRecentGameSlugs(JSON.parse(rawJson), validSlugs, maxItems);
  } catch {
    return [];
  }
}

export function readRecentGameSlugs(
  storage: Pick<StorageLike, 'getItem'> | null | undefined,
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  if (!storage) return [];
  try {
    return parseRecentGameSlugs(
      storage.getItem(RECENT_GAMES_STORAGE_KEY),
      validSlugs,
      maxItems,
    );
  } catch {
    return [];
  }
}

function notifyRecentGamesUpdated(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(RECENT_GAMES_UPDATED_EVENT));
}

export function writeRecentGameSlugs(
  storage: StorageLike | null | undefined,
  slugs: readonly string[],
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  const clean = sanitizeRecentGameSlugs(slugs, validSlugs, maxItems);
  if (!storage) return clean;
  try {
    storage.setItem(RECENT_GAMES_STORAGE_KEY, JSON.stringify(clean));
    notifyRecentGamesUpdated();
  } catch {
    // Ignore storage quota or private-mode access errors
  }
  return clean;
}

export function recordRecentGameVisit(
  storage: StorageLike | null | undefined,
  slug: string,
  validSlugs: ReadonlySet<string>,
  maxItems = MAX_RECENT_GAMES,
): string[] {
  const current = readRecentGameSlugs(storage, validSlugs, maxItems);
  const next = pushRecentGameSlug(current, slug, validSlugs, maxItems);
  return writeRecentGameSlugs(storage, next, validSlugs, maxItems);
}

export function clearRecentGameSlugs(
  storage: StorageLike | null | undefined,
): void {
  if (!storage) return;
  try {
    if (typeof storage.removeItem === 'function') {
      storage.removeItem(RECENT_GAMES_STORAGE_KEY);
    } else {
      storage.setItem(RECENT_GAMES_STORAGE_KEY, '[]');
    }
    notifyRecentGamesUpdated();
  } catch {
    // Ignore storage access errors
  }
}
