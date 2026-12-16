import {
  ArrowRight,
  Clock,
  Compass,
  Gamepad2,
  Search,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { localizeProduct, useTranslation } from '../../i18n';
import { useRouter } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import { formatArs } from '../../utils/format';
import { runGlobalSearch } from '../../utils/globalSearch';

export interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const snapshot = useCatalogSnapshot();
  const { navigate } = useRouter();
  const { effectiveReducedMotion } = useTheme();
  const { language, t } = useTranslation();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const catalogData = useMemo(
    () => ({
      games: catalogService.getAllGames(),
      products: catalogService.getProducts(),
      categories: catalogService.getAllCategories(),
      giftCardBrands: catalogService.getGiftCardBrands(),
    }),
    [snapshot],
  );

  const results = useMemo(
    () => runGlobalSearch(query, catalogData, language),
    [query, catalogData, language],
  );

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const handleSelectPath = (to: string) => {
    onClose();
    navigate(to);
  };

  const hasQuery = query.trim().length > 0;

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vice-global-search-title"
          data-testid="global-search-modal"
          className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-14 sm:px-6 sm:pt-20"
        >
          <motion.button
            type="button"
            aria-label={t.search.closeBackdropAria}
            initial={effectiveReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: effectiveReducedMotion ? 0 : 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#090D1C]/72 backdrop-blur-[3px]"
          />

          <motion.div
            initial={effectiveReducedMotion ? false : { opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
            transition={{
              duration: effectiveReducedMotion ? 0 : 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex max-h-[82vh] w-full max-w-[720px] flex-col overflow-hidden rounded-[22px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] text-[var(--vice-text)] shadow-[var(--vice-shadow-lg)]"
          >
            <h2 id="vice-global-search-title" className="sr-only">
              {t.search.dialogTitle}
            </h2>

            {/* Campo principal de búsqueda */}
            <div className="flex items-center gap-3 border-b border-[var(--vice-border-subtle)] bg-[var(--vice-surface-elevated)] px-4 py-3.5 sm:px-5">
              <Search
                className="h-5 w-5 shrink-0 text-[var(--vice-text-accent-violet)]"
                aria-hidden="true"
              />
              <label htmlFor="vice-global-search-input" className="sr-only">
                {t.search.inputLabel}
              </label>
              <input
                ref={inputRef}
                id="vice-global-search-input"
                data-testid="global-search-input"
                type="text"
                inputMode="search"
                role="searchbox"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim()) {
                    const firstGame = results.games[0];
                    const firstProduct = results.products[0];
                    if (firstProduct) {
                      handleSelectPath(`/producto/${firstProduct.product.slug}`);
                    } else if (firstGame) {
                      handleSelectPath(`/juego/${firstGame.game.slug}`);
                    } else {
                      handleSelectPath(`/catalogo?q=${encodeURIComponent(query.trim())}`);
                    }
                  }
                }}
                placeholder={t.search.inputPlaceholder}
                className="min-h-[38px] w-full bg-transparent text-sm font-semibold text-[var(--vice-text)] placeholder:font-medium placeholder:text-[var(--vice-text-muted)] focus:outline-none sm:text-base"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.search.clearAria}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label={t.search.closeAria}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 text-[11px] font-bold text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]"
              >
                Esc
              </button>
            </div>

            {/* Resultados agrupados con scroll interno */}
            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-5 sm:px-5">
              {results.totalMatches === 0 ? (
                <div className="rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-5 py-8 text-center">
                  <p className="text-sm font-extrabold text-[var(--vice-text)]">
                    {t.search.emptyTitle(query)}
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                    {t.search.emptyDescription}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleSelectPath('/catalogo')}
                    className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--vice-yellow)] px-4 py-2 text-xs font-extrabold text-[#141B34]"
                  >
                    <span>{t.search.emptyCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Grupo 1: Videojuegos (activos + directorio informativo) */}
                  {results.games.length > 0 && (
                    <section aria-label={t.search.gamesAria} className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
                          <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {hasQuery ? t.search.gamesHeadingQuery : t.search.gamesHeadingDefault}
                          </span>
                        </h3>
                        <span className="vice-tabular text-[11px] font-bold text-[var(--vice-text-muted)]">
                          {results.games.length}
                        </span>
                      </div>

                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {results.games.map(({ game, activeProductCount, lowestPriceArs }) => {
                          const isActiveGame = game.catalogStatus === 'ACTIVE';
                          return (
                            <li key={game.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectPath(`/juego/${game.slug}`)}
                                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[13px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[10px] font-black tracking-[0.04em]"
                                    style={{
                                      backgroundColor: game.visualSpec.badgeBg,
                                      color: game.visualSpec.badgeText,
                                    }}
                                  >
                                    {game.visualSpec.emblemCode}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-extrabold text-[var(--vice-text)] group-hover:text-[var(--vice-text-accent-violet)]">
                                      {game.name}
                                    </p>
                                    <p className="truncate text-[11px] font-semibold text-[var(--vice-text-muted)]">
                                      {isActiveGame
                                        ? `${activeProductCount} ${
                                            activeProductCount === 1
                                              ? t.common.listingSingular
                                              : t.common.listingPlural
                                          }${
                                            lowestPriceArs !== null
                                              ? ` · ${t.common.fromPricePrefix} ${formatArs(lowestPriceArs, language)} ARS`
                                              : ''
                                          }`
                                        : t.common.infoOnlyNoSale}
                                    </p>
                                  </div>
                                </div>

                                <ArrowRight
                                  className="h-4 w-4 shrink-0 text-[var(--vice-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--vice-text)]"
                                  aria-hidden="true"
                                />
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}

                  {/* Grupo 2: Productos digitales en ARS */}
                  {results.products.length > 0 && (
                    <section aria-label={t.search.productsAria} className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
                          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {hasQuery
                              ? t.search.productsHeadingQuery
                              : t.search.productsHeadingDefault}
                          </span>
                        </h3>
                        <span className="vice-tabular text-[11px] font-bold text-[var(--vice-text-muted)]">
                          {results.products.length}
                        </span>
                      </div>

                      <ul className="space-y-2">
                        {results.products.map(({ product: rawProduct, game, lowestPriceArs }) => {
                          const product = localizeProduct(rawProduct, language);
                          const isAuto = product.deliveryType === 'AUTOMATIC';
                          return (
                            <li key={product.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectPath(`/producto/${product.slug}`)}
                                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[13px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <span
                                    className="inline-flex h-9 min-w-[46px] shrink-0 items-center justify-center rounded-[10px] border border-[var(--vice-border)] px-2 text-[10px] font-black tracking-[0.04em]"
                                    style={{
                                      backgroundColor:
                                        game?.visualSpec.lightAccentTint ?? 'var(--vice-surface)',
                                      color: '#141B34',
                                    }}
                                  >
                                    {product.badgeCode}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-sm font-extrabold text-[var(--vice-text)]">
                                      {product.name}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold text-[var(--vice-text-muted)]">
                                      <span>{game?.name ?? t.common.brandName}</span>
                                      <span aria-hidden="true">·</span>
                                      <span>{product.regionShort}</span>
                                      <span aria-hidden="true">·</span>
                                      <span className="inline-flex items-center gap-1">
                                        {isAuto ? (
                                          <Zap className="h-3 w-3 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
                                        ) : (
                                          <Clock className="h-3 w-3 text-[var(--vice-text-accent-violet)]" aria-hidden="true" />
                                        )}
                                        <span>
                                          {isAuto ? t.common.automaticShort : t.common.manualShort}
                                        </span>
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5">
                                  <span className="vice-tabular text-xs font-extrabold text-[var(--vice-text)] sm:text-sm">
                                    {formatArs(lowestPriceArs, language)} ARS
                                  </span>
                                  <ArrowRight
                                    className="h-4 w-4 text-[var(--vice-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--vice-text)]"
                                    aria-hidden="true"
                                  />
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}

                  {/* Grupo 3: Verticales y secciones */}
                  {results.destinations.length > 0 && (
                    <section aria-label={t.search.destinationsAria} className="space-y-2.5">
                      <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.search.destinationsHeading}</span>
                      </h3>

                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {results.destinations.map((dest) => (
                          <li key={dest.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectPath(dest.to)}
                              className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[13px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-extrabold text-[var(--vice-text)] sm:text-sm">
                                  {dest.label}
                                </p>
                                <p className="truncate text-[11px] font-medium text-[var(--vice-text-muted)]">
                                  {dest.subtitle}
                                </p>
                              </div>
                              <span className="shrink-0 rounded-[6px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-2 py-0.5 text-[10px] font-bold text-[var(--vice-text-soft)]">
                                {dest.badgeText}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </div>

            {/* Pie informativo */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] px-4 py-2.5 text-[11px] font-semibold text-[var(--vice-text-muted)] sm:px-5">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[var(--vice-text-soft)]" aria-hidden="true" />
                <span>{t.search.footerHint}</span>
              </span>
              {hasQuery ? (
                <button
                  type="button"
                  onClick={() =>
                    handleSelectPath(`/catalogo?q=${encodeURIComponent(query.trim())}`)
                  }
                  className="cursor-pointer font-extrabold text-[var(--vice-text)] underline-offset-4 hover:underline"
                >
                  {t.search.footerSearchInCatalog(query.trim())}
                </button>
              ) : (
                <span>{t.search.footerShortcuts}</span>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
