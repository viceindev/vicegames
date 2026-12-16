export type MatchedRoute =
  | { name: 'home'; params: Record<string, never> }
  | { name: 'catalog'; params: Record<string, never> }
  | { name: 'gift-cards'; params: Record<string, never> }
  | { name: 'help'; params: Record<string, never> }
  | { name: 'settings'; params: Record<string, never> }
  | { name: 'game'; params: { slug: string } }
  | { name: 'product'; params: { slug: string } }
  | { name: 'cart'; params: Record<string, never> }
  | { name: 'account'; params: Record<string, never> }
  | { name: 'admin'; params: Record<string, never> }
  | { name: 'not-found'; params: { attemptedPath: string } };

/**
 * Normaliza un pathname removiendo query/hash y barras finales sobrantes.
 */
export function normalizePath(rawPath: string): string {
  const withoutQueryOrHash = rawPath.split(/[?#]/)[0] ?? '/';
  const withLeadingSlash = withoutQueryOrHash.startsWith('/')
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;

  if (withLeadingSlash.length > 1 && withLeadingSlash.endsWith('/')) {
    return withLeadingSlash.replace(/\/+$/, '');
  }
  return withLeadingSlash;
}

/**
 * Extrae el query string normalizado (incluyendo '?') cuando existe en una ruta interna.
 */
export function extractSearch(rawPath: string): string {
  const withoutHash = rawPath.split('#')[0] ?? '';
  const queryIndex = withoutHash.indexOf('?');
  if (queryIndex === -1) return '';
  const query = withoutHash.slice(queryIndex);
  return query.length > 1 ? query : '';
}

function safeDecodeSegment(segment: string): string | null {
  try {
    const decoded = decodeURIComponent(segment);
    return decoded.trim().length > 0 ? decoded : null;
  } catch {
    return null;
  }
}

/**
 * Resuelve las rutas activas de VICE con soporte para `/gift-cards`, `/ayuda`,
 * `/ajustes`, `/admin`, parámetros `:slug` y fallback controlado 404.
 */
export function matchRoute(rawPath: string): MatchedRoute {
  const path = normalizePath(rawPath);

  if (path === '/') {
    return { name: 'home', params: {} };
  }
  if (path === '/catalogo') {
    return { name: 'catalog', params: {} };
  }
  if (path === '/gift-cards') {
    return { name: 'gift-cards', params: {} };
  }
  if (path === '/ayuda') {
    return { name: 'help', params: {} };
  }
  if (path === '/ajustes') {
    return { name: 'settings', params: {} };
  }
  if (path === '/carrito') {
    return { name: 'cart', params: {} };
  }
  if (path === '/cuenta') {
    return { name: 'account', params: {} };
  }
  if (path === '/admin') {
    return { name: 'admin', params: {} };
  }

  const segments = path.slice(1).split('/');
  if (segments.length === 2 && segments[0] === 'juego') {
    const slug = safeDecodeSegment(segments[1]);
    if (slug) {
      return { name: 'game', params: { slug } };
    }
  }

  if (segments.length === 2 && segments[0] === 'producto') {
    const slug = safeDecodeSegment(segments[1]);
    if (slug) {
      return { name: 'product', params: { slug } };
    }
  }

  return { name: 'not-found', params: { attemptedPath: path } };
}
