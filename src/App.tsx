import { lazy, Suspense } from 'react';
import { MainLayout } from './components/layout';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';
import { RouterProvider, useRouter } from './router';
import { canAccessAdminStudio } from './utils/adminAccess';

const AdminPage = canAccessAdminStudio(import.meta.env.DEV)
  ? lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })))
  : null;
const CatalogPage = lazy(() =>
  import('./pages/CatalogPage').then((m) => ({ default: m.CatalogPage })),
);
const GiftCardsPage = lazy(() =>
  import('./pages/GiftCardsPage').then((m) => ({ default: m.GiftCardsPage })),
);
const GamePage = lazy(() =>
  import('./pages/GamePage').then((m) => ({ default: m.GamePage })),
);
const ProductPage = lazy(() =>
  import('./pages/ProductPage').then((m) => ({ default: m.ProductPage })),
);
const CartPage = lazy(() =>
  import('./pages/CartPage').then((m) => ({ default: m.CartPage })),
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })),
);
const HelpFaqPage = lazy(() =>
  import('./pages/HelpFaqPage').then((m) => ({ default: m.HelpFaqPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[55vh] max-w-[1280px] items-center justify-center px-4 py-16 text-sm font-bold text-[var(--vice-text-soft)]"
    >
      <div className="flex items-center gap-3 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-5 py-3 shadow-[var(--vice-shadow-xs)]">
        <span
          aria-hidden="true"
          className="h-3 w-3 animate-pulse rounded-full bg-[var(--vice-yellow)]"
        />
        <span>VICE…</span>
      </div>
    </div>
  );
}

function StorefrontRoutes() {
  const { route } = useRouter();

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'catalog':
      return <CatalogPage />;
    case 'gift-cards':
      return <GiftCardsPage />;
    case 'game':
      return <GamePage slug={route.params.slug} />;
    case 'product':
      return <ProductPage slug={route.params.slug} />;
    case 'cart':
      return <CartPage />;
    case 'account':
      return <AccountPage />;
    case 'help':
      return <HelpFaqPage />;
    case 'settings':
      return <SettingsPage />;
    case 'admin':
      return <NotFoundPage attemptedPath="/admin" />;
    case 'not-found':
      return <NotFoundPage attemptedPath={route.params.attemptedPath} />;
    default:
      return <HomePage />;
  }
}

function AppShell() {
  const { route } = useRouter();

  if (
    route.name === 'admin' &&
    canAccessAdminStudio(import.meta.env.DEV) &&
    AdminPage
  ) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminPage />
      </Suspense>
    );
  }

  return (
    <MainLayout>
      <Suspense fallback={<RouteLoadingFallback />}>
        <StorefrontRoutes />
      </Suspense>
    </MainLayout>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </RouterProvider>
    </ThemeProvider>
  );
}
