import { ChevronDown, Globe, Menu, Search, Settings, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { Link, useRouter } from '../../router';
import type { ViceCurrency } from '../../utils/preferencesLogic';
import { ViceLogoSlot } from '../ui/ViceLogoSlot';
import { RegionalSelector } from './RegionalSelector';
import { MobileUniversesExplorer, UniversesMegaMenuPopover } from './UniversesMegaMenu';

export interface HeaderProps {
  onOpenSearch?: () => void;
}

export function Header({ onOpenSearch }: HeaderProps) {
  const { pathname } = useRouter();
  const { totalQuantity } = useCart();
  const { theme, effectiveReducedMotion } = useTheme();
  const {
    t,
    language,
    setLanguage,
    currency,
    setCurrency,
    languageOptions,
    currencyOptions,
    arsOnlyNotice,
  } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [universesMenuOpen, setUniversesMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const universesTriggerRef = useRef<HTMLButtonElement | null>(null);

  const primaryNavItems = [
    { label: t.navigation.home, to: '/' },
    { label: t.navigation.catalog, to: '/catalogo' },
    { label: t.navigation.giftCards, to: '/gift-cards' },
    { label: t.navigation.help, to: '/ayuda' },
    { label: t.navigation.account, to: '/cuenta' },
  ] as const;

  const isDark = theme === 'dark';
  const isHome = pathname === '/';

  useEffect(() => {
    setMobileMenuOpen(false);
    setUniversesMenuOpen(false);
    setIsScrolled(typeof window !== 'undefined' && window.scrollY > 32);
  }, [pathname]);

  useEffect(() => {
    if (!isHome) {
      setIsScrolled(false);
      return;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 32);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHome]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const isGameRoute = pathname.startsWith('/juego/');

  const isNavActive = (to: string) => {
    if (to === '/') return pathname === '/';
    if (to === '/catalogo') {
      return pathname === '/catalogo' || pathname.startsWith('/producto/');
    }
    return pathname === to;
  };

  const isCartActive = pathname === '/carrito';
  const isSettingsActive = pathname === '/ajustes';
  const isOverlayMode = isHome && !isScrolled && !mobileMenuOpen && !universesMenuOpen;

  const headerSurfaceClasses = isHome
    ? isOverlayMode
      ? 'fixed inset-x-0 top-0 z-40 border-b border-[var(--vice-border-subtle)] bg-[var(--vice-surface-glass)] backdrop-blur-md md:border-transparent md:bg-transparent md:backdrop-blur-none transition-[background-color,border-color,box-shadow] duration-200'
      : 'fixed inset-x-0 top-0 z-40 border-b border-[var(--vice-border)] bg-[var(--vice-surface-glass)] backdrop-blur-md shadow-[var(--vice-shadow-sm)] transition-[background-color,border-color,box-shadow] duration-200'
    : 'sticky top-0 z-40 border-b border-[var(--vice-border)] bg-[var(--vice-surface-glass)] backdrop-blur-md';

  const logoSurface = isDark ? 'navy' : 'light';

  return (
    <header
      ref={headerRef}
      data-header-mode={
        isHome ? (isOverlayMode ? 'hero-overlay' : 'hero-solid') : 'internal-solid'
      }
      className={headerSurfaceClasses}
    >
      {/* Velo superior sutil en portada para garantizar legibilidad sobre la Ciudadela */}
      {isOverlayMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 hidden h-28 md:block"
          style={{
            background: isDark
              ? 'linear-gradient(to bottom, rgba(10, 14, 28, 0.88) 0%, rgba(10, 14, 28, 0.45) 56%, rgba(10, 14, 28, 0) 100%)'
              : 'linear-gradient(to bottom, rgba(250, 245, 232, 0.88) 0%, rgba(250, 245, 232, 0.44) 56%, rgba(250, 245, 232, 0) 100%)',
          }}
        />
      )}

      <div className="relative z-10 mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-2 px-4 sm:h-[74px] sm:px-6 lg:px-8">
        {/* Zona 1: Logotipo oficial transparente integrado sin caja blanca */}
        <Link
          to="/"
          aria-label={t.common.brandHomeAria}
          className="inline-flex shrink-0 items-center rounded-[10px] py-1 transition-opacity duration-150 hover:opacity-85"
        >
          <ViceLogoSlot surface={logoSurface} size="sm" />
        </Link>

        {/* Zona 2: Navegación principal equilibrada */}
        <nav
          aria-label={t.navigation.mainNavAria}
          className="hidden items-center gap-0.5 md:flex lg:gap-1"
        >
          {primaryNavItems.slice(0, 1).map((item) => {
            const active = isNavActive(item.to) && !universesMenuOpen;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={[
                  'relative inline-flex shrink-0 items-center whitespace-nowrap rounded-[11px] px-2 py-2 text-[13px] transition-colors duration-150 lg:px-3 lg:text-sm',
                  active
                    ? 'font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId="vice-nav-active"
                    aria-hidden="true"
                    transition={
                      effectiveReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 -z-10 rounded-[11px] bg-[var(--vice-control-active-bg)] shadow-[var(--vice-shadow-xs)]"
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            ref={universesTriggerRef}
            type="button"
            onClick={() => setUniversesMenuOpen((prev) => !prev)}
            aria-expanded={universesMenuOpen}
            aria-controls="vice-universes-megamenu"
            aria-haspopup="true"
            aria-label={t.navigation.universesButtonAria}
            data-testid="header-universes-trigger"
            className={[
              'relative inline-flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[11px] px-2 py-2 text-[13px] transition-colors duration-150 lg:px-3 lg:text-sm',
              universesMenuOpen || isGameRoute
                ? 'font-extrabold text-[var(--vice-control-active-text)]'
                : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
            ].join(' ')}
          >
            {(universesMenuOpen || isGameRoute) && (
              <motion.span
                layoutId="vice-nav-active"
                aria-hidden="true"
                transition={
                  effectiveReducedMotion
                    ? { duration: 0.01 }
                    : { type: 'spring', stiffness: 420, damping: 34 }
                }
                className="absolute inset-0 -z-10 rounded-[11px] bg-[var(--vice-control-active-bg)] shadow-[var(--vice-shadow-xs)]"
              />
            )}
            <span>{t.navigation.universes}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                universesMenuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {primaryNavItems.slice(1).map((item) => {
            const active = isNavActive(item.to) && !universesMenuOpen;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={[
                  'relative inline-flex shrink-0 items-center whitespace-nowrap rounded-[11px] px-2 py-2 text-[13px] transition-colors duration-150 lg:px-3 lg:text-sm',
                  active
                    ? 'font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                ].join(' ')}
              >
                {active && (
                  <motion.span
                    layoutId="vice-nav-active"
                    aria-hidden="true"
                    transition={
                      effectiveReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-0 -z-10 rounded-[11px] bg-[var(--vice-control-active-bg)] shadow-[var(--vice-shadow-xs)]"
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Zona 3: Buscador global + Selector regional + Ajustes + Carrito + Menú móvil */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              data-testid="header-search-trigger"
              aria-label={t.navigation.searchButtonAria}
              title={t.navigation.searchButtonTitle}
              className="inline-flex h-[42px] cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)]/92 px-2.5 text-sm font-semibold text-[var(--vice-text-soft)] transition-[transform,background-color,border-color,color] duration-150 hover:-translate-y-[1px] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)] hover:text-[var(--vice-text)] xl:px-3"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden text-xs font-bold xl:inline">
                {t.navigation.searchButton}
              </span>
              <kbd className="hidden rounded-[5px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--vice-text-muted)] xl:inline">
                /
              </kbd>
            </button>
          )}

          <div className="hidden sm:block">
            <RegionalSelector />
          </div>

          <Link
            to="/ajustes"
            aria-label={t.navigation.settingsAria}
            aria-current={isSettingsActive ? 'page' : undefined}
            title={t.navigation.settings}
            className={[
              'inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border transition-[transform,background-color,border-color,color] duration-150 hover:-translate-y-[1px]',
              isSettingsActive
                ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[var(--vice-navy)] shadow-[var(--vice-shadow-xs)]'
                : 'border-[var(--vice-border)] bg-[var(--vice-surface)]/92 text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)] hover:text-[var(--vice-text)]',
            ].join(' ')}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>

          <Link
            to="/carrito"
            aria-label={
              totalQuantity > 0
                ? t.navigation.cartAriaCount(totalQuantity)
                : t.navigation.cartAriaEmpty
            }
            aria-current={isCartActive ? 'page' : undefined}
            className={[
              'inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-[12px] border px-3 py-2 text-sm font-bold transition-[transform,background-color,box-shadow,border-color] duration-150 hover:-translate-y-[1px] lg:px-3.5',
              isCartActive
                ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[var(--vice-navy)] shadow-[var(--vice-shadow-xs)]'
                : 'border-[var(--vice-border)] bg-[var(--vice-surface)]/92 text-[var(--vice-text)] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]',
            ].join(' ')}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{t.navigation.cart}</span>
            <span
              data-testid="header-cart-count"
              className={[
                'vice-tabular inline-flex min-w-[22px] items-center justify-center rounded-[7px] px-1.5 py-0.5 text-xs font-extrabold leading-none',
                totalQuantity > 0
                  ? 'bg-[var(--vice-orange)] text-[#141B34]'
                  : isCartActive
                    ? 'bg-[#141B34]/15 text-[#141B34]'
                    : 'bg-[var(--vice-surface-subtle)] text-[var(--vice-text-muted)]',
              ].join(' ')}
            >
              {totalQuantity}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="vice-mobile-nav"
            aria-label={
              mobileMenuOpen ? t.navigation.closeMenuAria : t.navigation.openMenuAria
            }
            data-testid="mobile-menu-trigger"
            className="inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text)] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)] md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mega menú de descubrimiento de universos (Desktop y Tablet) */}
      <UniversesMegaMenuPopover
        open={universesMenuOpen}
        onClose={() => setUniversesMenuOpen(false)}
        restoreFocusRef={universesTriggerRef}
        containerRef={headerRef}
      />

      {/* Menú móvil desplegable */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="vice-mobile-nav"
            initial={effectiveReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: effectiveReducedMotion ? 0.01 : 0.18 }}
            className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[var(--vice-border)] bg-[var(--vice-surface)] shadow-[var(--vice-shadow-lg)] md:hidden"
          >
            <nav
              aria-label={t.navigation.mobileNavAria}
              className="mx-auto flex max-w-[1280px] flex-col gap-1.5 px-4 py-4"
            >
              {onOpenSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenSearch();
                  }}
                  className="mb-1 flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-4 py-2.5 text-left text-sm font-bold text-[var(--vice-text)]"
                >
                  <Search
                    className="h-4 w-4 text-[var(--vice-text-accent-violet)]"
                    aria-hidden="true"
                  />
                  <span>{t.navigation.searchMobilePlaceholder}</span>
                </button>
              )}

              {primaryNavItems.slice(0, 1).map((item) => {
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'flex min-h-[44px] items-center justify-between rounded-[12px] px-4 py-2.5 text-base',
                      active
                        ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                        : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                    ].join(' ')}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] opacity-80">
                        {t.navigation.currentBadge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <MobileUniversesExplorer
                onSelectUniverse={() => setMobileMenuOpen(false)}
              />

              {primaryNavItems.slice(1).map((item) => {
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={[
                      'flex min-h-[44px] items-center justify-between rounded-[12px] px-4 py-2.5 text-base',
                      active
                        ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                        : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                    ].join(' ')}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.07em] opacity-80">
                        {t.navigation.currentBadge}
                      </span>
                    )}
                  </Link>
                );
              })}

              <Link
                to="/ajustes"
                aria-current={isSettingsActive ? 'page' : undefined}
                className={[
                  'flex min-h-[44px] items-center justify-between rounded-[12px] px-4 py-2.5 text-base',
                  isSettingsActive
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2">
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  <span>{t.navigation.settings}</span>
                </span>
                <span className="text-xs font-bold opacity-75">
                  {isDark ? t.settings.themeActiveDark : t.settings.themeActiveLight}
                </span>
              </Link>

              <Link
                to="/carrito"
                aria-current={isCartActive ? 'page' : undefined}
                className={[
                  'flex min-h-[44px] items-center justify-between rounded-[12px] px-4 py-2.5 text-base',
                  isCartActive
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>{t.navigation.cart}</span>
                </span>
                <span className="vice-tabular rounded-[7px] bg-[var(--vice-yellow)] px-2.5 py-0.5 text-xs font-extrabold text-[#141B34]">
                  {totalQuantity}
                </span>
              </Link>

              {/* Selector regional accesible dentro del menú móvil */}
              <div
                data-testid="mobile-regional-controls"
                className="mt-2 space-y-2.5 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-3.5"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-accent-violet)]">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.navigation.regionalPopoverTitle}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {languageOptions.map((option) => {
                    const selected = language === option.code;
                    return (
                      <button
                        key={option.code}
                        type="button"
                        data-testid={`mobile-lang-${option.code}`}
                        onClick={() => setLanguage(option.code)}
                        aria-pressed={selected}
                        className={[
                          'min-h-[38px] cursor-pointer rounded-[10px] border px-2.5 py-1.5 text-xs font-extrabold transition-colors',
                          selected
                            ? 'border-[var(--vice-control-active-bg)] bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                            : 'border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)]',
                        ].join(' ')}
                      >
                        {option.shortCode} · {option.nativeName}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="mobile-currency-select" className="sr-only">
                    {t.navigation.regionalCurrencyHeading}
                  </label>
                  <select
                    id="mobile-currency-select"
                    data-testid="mobile-currency-select"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as ViceCurrency)}
                    className="vice-select min-h-[40px] py-1.5 text-xs font-bold"
                  >
                    {currencyOptions.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.code} — {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-[11px] font-semibold leading-snug text-[var(--vice-text-soft)]">
                  {arsOnlyNotice}
                </p>
              </div>

              <div className="mt-2 flex items-center justify-between border-t border-[var(--vice-border-subtle)] pt-3 text-xs font-semibold text-[var(--vice-text-muted)]">
                <span>{t.navigation.mobileFooterTagline}</span>
                <span className="font-extrabold text-[var(--vice-text)]">ARS</span>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
