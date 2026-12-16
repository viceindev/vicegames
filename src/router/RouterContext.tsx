import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  extractSearch,
  matchRoute,
  normalizePath,
  type MatchedRoute,
} from './routeMatcher';

interface LocationState {
  pathname: string;
  search: string;
}

interface RouterContextValue {
  pathname: string;
  search: string;
  route: MatchedRoute;
  navigate: (to: string, options?: { preserveScroll?: boolean }) => void;
  replace: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function getCurrentLocation(): LocationState {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: normalizePath(window.location.pathname),
    search: window.location.search ?? '',
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<LocationState>(getCurrentLocation);

  useEffect(() => {
    const handlePopState = () => {
      setLocation(getCurrentLocation());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string, options?: { preserveScroll?: boolean }) => {
      const nextPath = normalizePath(to);
      const nextSearch = extractSearch(to);
      const nextUrl = `${nextPath}${nextSearch}`;
      const currentUrl = `${normalizePath(window.location.pathname)}${window.location.search ?? ''}`;

      if (nextUrl === currentUrl) {
        if (!options?.preserveScroll) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        return;
      }

      window.history.pushState(null, '', nextUrl);
      setLocation({ pathname: nextPath, search: nextSearch });
      if (!options?.preserveScroll) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [],
  );

  const replace = useCallback((to: string) => {
    const nextPath = normalizePath(to);
    const nextSearch = extractSearch(to);
    const nextUrl = `${nextPath}${nextSearch}`;
    window.history.replaceState(null, '', nextUrl);
    setLocation({ pathname: nextPath, search: nextSearch });
  }, []);

  const route = useMemo(() => matchRoute(location.pathname), [location.pathname]);

  const value = useMemo(
    () => ({
      pathname: location.pathname,
      search: location.search,
      route,
      navigate,
      replace,
    }),
    [location.pathname, location.search, route, navigate, replace],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter debe utilizarse dentro de <RouterProvider>.');
  }
  return ctx;
}
