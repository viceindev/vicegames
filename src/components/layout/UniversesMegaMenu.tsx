import {
  ArrowRight,
  Clock,
  Compass,
  Gamepad2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { useTheme } from '../../context/ThemeContext';
import { localizePlatform, useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import { formatArs } from '../../utils/format';
import type { ViceLanguage } from '../../utils/preferencesLogic';
import {
  clearRecentGameSlugs,
  readRecentGameSlugs,
  RECENT_GAMES_UPDATED_EVENT,
} from '../../utils/recentGamesHistory';
import {
  filterUniverseEntries,
  resolveAllUniverseEntries,
  resolveProtagonistUniverses,
  resolveRecentUniverseEntries,
  type UniverseCatalogEntry,
} from '../../utils/universeDiscovery';
import { resolveGameWorldArtwork } from '../home/ViceComicArtwork';

function useUniverseDiscoveryData(language: ViceLanguage) {
  const snapshot = useCatalogSnapshot();
  const rawGames = useMemo(() => catalogService.getAllGames(), [snapshot]);
  const allProducts = useMemo(() => catalogService.getProducts(), [snapshot]);
  const allCategories = useMemo(() => catalogService.getAllCategories(), [snapshot]);

  const validSlugs = useMemo(
    () => new Set(rawGames.filter((g) => g.isActive).map((g) => g.slug)),
    [rawGames],
  );

  const [recentSlugs, setRecentSlugs] = useState<string[]>(() =>
    readRecentGameSlugs(
      typeof window !== 'undefined' ? window.localStorage : null,
      validSlugs,
    ),
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const syncRecent = () => {
      setRecentSlugs(readRecentGameSlugs(window.localStorage, validSlugs));
    };

    syncRecent();
    window.addEventListener(RECENT_GAMES_UPDATED_EVENT, syncRecent);
    window.addEventListener('storage', syncRecent);
    return () => {
      window.removeEventListener(RECENT_GAMES_UPDATED_EVENT, syncRecent);
      window.removeEventListener('storage', syncRecent);
    };
  }, [validSlugs]);

  const allEntries = useMemo(
    () => resolveAllUniverseEntries(rawGames, allProducts, allCategories, language),
    [rawGames, allProducts, allCategories, language],
  );

  const protagonistEntries = useMemo(
    () => resolveProtagonistUniverses(rawGames, allProducts, allCategories, language),
    [rawGames, allProducts, allCategories, language],
  );

  const recentEntries = useMemo(
    () =>
      resolveRecentUniverseEntries(
        recentSlugs,
        rawGames,
        allProducts,
        allCategories,
        language,
      ),
    [recentSlugs, rawGames, allProducts, allCategories, language],
  );

  const clearRecent = () => {
    if (typeof window === 'undefined') return;
    clearRecentGameSlugs(window.localStorage);
    setRecentSlugs([]);
  };

  return {
    allProducts,
    allCategories,
    allEntries,
    protagonistEntries,
    recentEntries,
    clearRecent,
  };
}

function UniverseThumbnail({
  entry,
  language,
  sizeClass = 'h-11 w-11',
}: {
  entry: UniverseCatalogEntry;
  language: ViceLanguage;
  sizeClass?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const art = resolveGameWorldArtwork(entry.rawGame, language);
  const needsCropMargin = entry.rawGame.slug === 'clash-of-clans';

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[11px] border border-[var(--vice-border)] bg-[#0E1428] ${sizeClass}`}
    >
      {art.src && !imageFailed ? (
        <img
          src={art.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
          className={`h-full w-full object-cover ${art.cardPosition} ${
            needsCropMargin ? 'scale-[1.12]' : ''
          }`}
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center p-1"
          style={{ background: entry.rawGame.visualSpec.darkGradient }}
        >
          <span
            className="rounded-[5px] px-1.5 py-0.5 text-[9px] font-black tracking-[0.06em]"
            style={{
              backgroundColor: entry.rawGame.visualSpec.badgeBg,
              color: entry.rawGame.visualSpec.badgeText,
            }}
          >
            {entry.rawGame.visualSpec.emblemCode}
          </span>
        </div>
      )}
    </div>
  );
}

function UniverseStatusTag({
  entry,
  language,
  showPrice = true,
}: {
  entry: UniverseCatalogEntry;
  language: ViceLanguage;
  showPrice?: boolean;
}) {
  const { t } = useTranslation();

  if (entry.statusKind === 'active') {
    return (
      <span className="vice-tabular inline-flex items-center gap-1 rounded-[6px] border border-[var(--vice-yellow)]/50 bg-[var(--vice-yellow-tint)] px-2 py-0.5 text-[10.5px] font-extrabold text-[var(--vice-text)]">
        {showPrice && entry.lowestPriceArs !== null ? (
          <span>
            {t.common.fromPricePrefix} {formatArs(entry.lowestPriceArs, language)}{' '}
            {t.common.arsCode}
          </span>
        ) : (
          <span>{t.universesMenu.statusActive}</span>
        )}
      </span>
    );
  }

  if (entry.statusKind === 'coming-soon') {
    return (
      <span className="inline-flex items-center rounded-[6px] border border-[var(--vice-border)] bg-[var(--vice-cyan-tint)] px-2 py-0.5 text-[10.5px] font-extrabold text-[var(--vice-text-accent-cyan)]">
        {t.universesMenu.statusComingSoon}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-[6px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--vice-text-soft)]">
      {t.universesMenu.statusInfo}
    </span>
  );
}

export interface UniversesMegaMenuPopoverProps {
  open: boolean;
  onClose: () => void;
  restoreFocusRef: RefObject<HTMLButtonElement | null>;
  containerRef: RefObject<HTMLElement | null>;
}

export function UniversesMegaMenuPopover({
  open,
  onClose,
  restoreFocusRef,
  containerRef,
}: UniversesMegaMenuPopoverProps) {
  const { effectiveReducedMotion } = useTheme();
  const { language, t } = useTranslation();
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const menuPanelRef = useRef<HTMLDivElement | null>(null);

  const {
    allProducts,
    allCategories,
    allEntries,
    protagonistEntries,
    recentEntries,
    clearRecent,
  } = useUniverseDiscoveryData(language);

  const filteredEntries = useMemo(
    () => filterUniverseEntries(query, allEntries, allProducts, allCategories),
    [query, allEntries, allProducts, allCategories],
  );

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const focusFrame = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const focusInside = Boolean(
          menuPanelRef.current &&
            document.activeElement &&
            menuPanelRef.current.contains(document.activeElement),
        );
        onClose();
        if (focusInside) {
          restoreFocusRef.current?.focus();
        }
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, containerRef, restoreFocusRef]);

  const hasQuery = query.trim().length > 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={menuPanelRef}
          id="vice-universes-megamenu"
          role="region"
          aria-label={t.universesMenu.popoverAria}
          data-testid="universes-mega-menu"
          initial={effectiveReducedMotion ? false : { opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.99 }}
          transition={{ duration: effectiveReducedMotion ? 0 : 0.17 }}
          className="absolute inset-x-0 top-[calc(100%+8px)] z-50 hidden px-4 md:block lg:px-8"
        >
          <div className="mx-auto flex max-h-[min(78vh,630px)] max-w-[1120px] flex-col overflow-hidden rounded-[22px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] text-[var(--vice-text)] shadow-[var(--vice-shadow-lg)]">
            {/* Cabecera del mega menú */}
            <div className="flex items-center justify-between gap-4 border-b border-[var(--vice-border-subtle)] bg-[var(--vice-surface-elevated)] px-5 py-3.5 lg:px-6">
              <div className="min-w-0">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-accent-violet)]">
                  {t.universesMenu.eyebrow}
                </p>
                <p className="vice-display truncate text-base font-extrabold text-[var(--vice-text)] sm:text-lg">
                  {t.universesMenu.heading}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  restoreFocusRef.current?.focus();
                }}
                aria-label={t.universesMenu.closeMenuAria}
                data-testid="universes-menu-close"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-3 text-xs font-bold text-[var(--vice-text-soft)] transition-colors hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.universesMenu.closeMenuButton}</span>
              </button>
            </div>

            {/* Cuerpo de dos áreas: Descubrimiento (izq) + Listado completo (der) */}
            <div className="grid min-h-0 flex-1 grid-cols-12">
              {/* Área izquierda: Buscador, Vistos recientemente y Universos destacados */}
              <div className="col-span-5 flex min-h-0 flex-col gap-5 overflow-y-auto border-r border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)]/60 p-4 lg:p-5">
                {/* Búsqueda inmediata de juegos */}
                <div className="space-y-1.5">
                  <label htmlFor="vice-universes-search" className="sr-only">
                    {t.universesMenu.searchLabel}
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--vice-text-accent-violet)]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      id="vice-universes-search"
                      type="search"
                      role="searchbox"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder={t.universesMenu.searchPlaceholder}
                      data-testid="universes-menu-search"
                      className="min-h-[42px] w-full rounded-[12px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] pl-10 pr-9 text-xs font-semibold text-[var(--vice-text)] placeholder:text-[var(--vice-text-muted)] focus:border-[var(--vice-yellow)] focus:outline-none sm:text-sm"
                    />
                    {hasQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          searchInputRef.current?.focus();
                        }}
                        aria-label={t.universesMenu.clearSearchAria}
                        data-testid="universes-search-clear"
                        className="absolute right-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[var(--vice-text-muted)] transition-colors hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Vistos recientemente */}
                <section aria-labelledby="universes-recent-heading" className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Clock
                        className="h-3.5 w-3.5 text-[var(--vice-text-accent-cyan)]"
                        aria-hidden="true"
                      />
                      <h3
                        id="universes-recent-heading"
                        className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-muted)]"
                      >
                        {t.universesMenu.recentHeading}
                      </h3>
                    </div>

                    {recentEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={clearRecent}
                        aria-label={t.universesMenu.recentClearAria}
                        data-testid="universes-recent-clear"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] px-2 py-0.5 text-[11px] font-bold text-[var(--vice-text-soft)] transition-colors hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>{t.universesMenu.recentClearAction}</span>
                      </button>
                    )}
                  </div>

                  {recentEntries.length === 0 ? (
                    <p
                      data-testid="universes-recent-empty"
                      className="rounded-[12px] border border-dashed border-[var(--vice-border)] bg-[var(--vice-surface)]/75 px-3.5 py-3 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]"
                    >
                      {t.universesMenu.recentEmptyHint}
                    </p>
                  ) : (
                    <div
                      data-testid="universes-recent-list"
                      className="space-y-1.5"
                    >
                      {recentEntries.map((entry) => (
                        <Link
                          key={entry.rawGame.id}
                          to={`/juego/${entry.rawGame.slug}`}
                          onClick={onClose}
                          aria-label={t.universesMenu.openUniverseAria(entry.game.name)}
                          className="group flex items-center justify-between gap-2.5 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-2 transition-colors hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <UniverseThumbnail
                              entry={entry}
                              language={language}
                              sizeClass="h-9 w-9"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-extrabold text-[var(--vice-text)] group-hover:text-[var(--vice-text-accent-violet)]">
                                {entry.game.name}
                              </p>
                              <p className="truncate text-[10.5px] font-semibold text-[var(--vice-text-muted)]">
                                {entry.statusKind === 'active' && entry.lowestPriceArs !== null
                                  ? `${t.common.fromPricePrefix} ${formatArs(entry.lowestPriceArs, language)} ${t.common.arsCode}`
                                  : entry.statusKind === 'coming-soon'
                                    ? t.universesMenu.statusComingSoon
                                    : t.universesMenu.statusInfo}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-3.5 w-3.5 shrink-0 text-[var(--vice-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--vice-text)]"
                            aria-hidden="true"
                          />
                        </Link>
                      ))}
                    </div>
                  )}
                </section>

                {/* Universos destacados (4 protagonistas) */}
                <section aria-labelledby="universes-featured-heading" className="space-y-2.5">
                  <div className="flex items-center gap-1.5">
                    <Gamepad2
                      className="h-3.5 w-3.5 text-[var(--vice-text-soft)]"
                      aria-hidden="true"
                    />
                    <h3
                      id="universes-featured-heading"
                      className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-muted)]"
                    >
                      {t.universesMenu.featuredHeading}
                    </h3>
                  </div>

                  <div
                    data-testid="universes-featured-list"
                    className="grid grid-cols-1 gap-2 lg:grid-cols-2"
                  >
                    {protagonistEntries.map((entry) => (
                      <Link
                        key={entry.rawGame.id}
                        to={`/juego/${entry.rawGame.slug}`}
                        onClick={onClose}
                        aria-label={t.universesMenu.openUniverseAria(entry.game.name)}
                        className="group flex items-center gap-2.5 rounded-[13px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-2.5 shadow-[var(--vice-shadow-xs)] transition-[transform,border-color,background-color] duration-150 hover:-translate-y-[1px] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                      >
                        <UniverseThumbnail
                          entry={entry}
                          language={language}
                          sizeClass="h-10 w-10"
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="truncate text-xs font-extrabold text-[var(--vice-text)] group-hover:text-[var(--vice-text-accent-violet)]">
                            {entry.game.name}
                          </p>
                          <p className="truncate text-[10.5px] font-semibold text-[var(--vice-text-soft)]">
                            {entry.statusKind === 'active' && entry.lowestPriceArs !== null
                              ? `${t.common.fromPricePrefix} ${formatArs(entry.lowestPriceArs, language)}`
                              : entry.statusKind === 'coming-soon'
                                ? t.universesMenu.statusComingSoon
                                : t.universesMenu.statusInfo}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              </div>

              {/* Área derecha: Listado completo de videojuegos */}
              <div className="col-span-7 flex min-h-0 flex-col p-4 lg:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Gamepad2
                      className="h-4 w-4 text-[var(--vice-text-accent-violet)]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-muted)]">
                      {t.universesMenu.allHeading}
                    </h3>
                    <span className="vice-tabular rounded-[7px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[11px] font-extrabold text-[var(--vice-text)]">
                      {hasQuery
                        ? t.universesMenu.resultsCountLabel(
                            filteredEntries.length,
                            allEntries.length,
                          )
                        : t.universesMenu.allCountLabel(allEntries.length)}
                    </span>
                  </div>

                  <Link
                    to="/catalogo"
                    onClick={onClose}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
                  >
                    <span>{t.universesMenu.viewCatalogLink}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                {filteredEntries.length === 0 ? (
                  <div
                    data-testid="universes-menu-empty"
                    className="flex flex-1 flex-col items-center justify-center rounded-[16px] border border-dashed border-[var(--vice-border)] bg-[var(--vice-surface-subtle)]/70 p-6 text-center"
                  >
                    <Compass
                      className="mb-2.5 h-7 w-7 text-[var(--vice-text-accent-violet)]"
                      aria-hidden="true"
                    />
                    <p className="vice-display text-base font-extrabold text-[var(--vice-text)]">
                      {t.universesMenu.emptyTitle(query.trim())}
                    </p>
                    <p className="mt-1 max-w-md text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                      {t.universesMenu.emptyDescription}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        searchInputRef.current?.focus();
                      }}
                      data-testid="universes-empty-reset"
                      className="mt-4 inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-yellow)] px-4 py-1.5 text-xs font-extrabold text-[#141B34] shadow-[var(--vice-shadow-xs)] transition-transform hover:-translate-y-[1px]"
                    >
                      {t.universesMenu.emptyResetCta}
                    </button>
                  </div>
                ) : (
                  <div
                    data-testid="universes-all-list"
                    className="-mx-1 grid min-h-0 flex-1 grid-cols-1 content-start gap-2 overflow-y-auto px-1 pb-1 lg:grid-cols-2"
                  >
                    {filteredEntries.map((entry) => {
                      const platformsLabel = entry.game.platforms
                        .map((platform) => localizePlatform(platform, language))
                        .join(' · ');

                      return (
                        <Link
                          key={entry.rawGame.id}
                          to={`/juego/${entry.rawGame.slug}`}
                          onClick={onClose}
                          data-testid={`universes-all-item-${entry.rawGame.slug}`}
                          className="group flex items-start justify-between gap-2.5 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-2.5 transition-[transform,border-color,background-color] duration-150 hover:-translate-y-[1px] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]"
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            <UniverseThumbnail
                              entry={entry}
                              language={language}
                              sizeClass="h-11 w-11"
                            />
                            <div className="min-w-0 space-y-1">
                              <p className="truncate text-sm font-extrabold text-[var(--vice-text)] group-hover:text-[var(--vice-text-accent-violet)]">
                                {entry.game.name}
                              </p>
                              <p className="truncate text-[11px] font-semibold text-[var(--vice-text-muted)]">
                                {entry.game.publisher} · {platformsLabel}
                              </p>
                              <UniverseStatusTag entry={entry} language={language} />
                            </div>
                          </div>
                          <ArrowRight
                            className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--vice-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--vice-text)]"
                            aria-hidden="true"
                          />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface MobileUniversesExplorerProps {
  onSelectUniverse: () => void;
}

export function MobileUniversesExplorer({
  onSelectUniverse,
}: MobileUniversesExplorerProps) {
  const { language, t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState('');

  const {
    allProducts,
    allCategories,
    allEntries,
    protagonistEntries,
    recentEntries,
    clearRecent,
  } = useUniverseDiscoveryData(language);

  const filteredEntries = useMemo(
    () => filterUniverseEntries(query, allEntries, allProducts, allCategories),
    [query, allEntries, allProducts, allCategories],
  );

  const hasQuery = query.trim().length > 0;

  return (
    <div className="my-1 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-controls="vice-mobile-universes-panel"
        aria-label={
          expanded
            ? t.universesMenu.mobileToggleCloseAria
            : t.universesMenu.mobileToggleOpenAria
        }
        data-testid="mobile-universes-toggle"
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left"
      >
        <span className="inline-flex items-center gap-2 text-base font-extrabold text-[var(--vice-text)]">
          <Compass
            className="h-4 w-4 shrink-0 text-[var(--vice-text-accent-violet)]"
            aria-hidden="true"
          />
          <span>{t.universesMenu.mobileSectionTitle}</span>
        </span>
        <span className="vice-tabular rounded-[7px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-2 py-0.5 text-xs font-extrabold text-[var(--vice-text)]">
          {allEntries.length}
        </span>
      </button>

      {expanded && (
        <div
          id="vice-mobile-universes-panel"
          data-testid="mobile-universes-panel"
          className="space-y-4 border-t border-[var(--vice-border)] px-3.5 py-3.5"
        >
          {/* Buscador móvil */}
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--vice-text-accent-violet)]"
              aria-hidden="true"
            />
            <label htmlFor="vice-mobile-universes-search" className="sr-only">
              {t.universesMenu.searchLabel}
            </label>
            <input
              id="vice-mobile-universes-search"
              type="search"
              role="searchbox"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.universesMenu.searchPlaceholder}
              data-testid="mobile-universes-search"
              className="min-h-[44px] w-full rounded-[11px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] pl-9 pr-9 text-sm font-semibold text-[var(--vice-text)] placeholder:text-[var(--vice-text-muted)] focus:border-[var(--vice-yellow)] focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.universesMenu.clearSearchAria}
                className="absolute right-1.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[var(--vice-text-muted)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Vistos recientemente en móvil */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                {t.universesMenu.recentHeading}
              </span>
              {recentEntries.length > 0 && (
                <button
                  type="button"
                  onClick={clearRecent}
                  data-testid="mobile-universes-recent-clear"
                  className="cursor-pointer text-[11px] font-bold text-[var(--vice-text-soft)] underline-offset-4 hover:underline"
                >
                  {t.universesMenu.recentClearAction}
                </button>
              )}
            </div>

            {recentEntries.length === 0 ? (
              <p className="rounded-[10px] border border-dashed border-[var(--vice-border)] bg-[var(--vice-surface)]/75 px-3 py-2 text-xs font-medium text-[var(--vice-text-soft)]">
                {t.universesMenu.recentEmptyHint}
              </p>
            ) : (
              <div
                data-testid="mobile-universes-recent"
                className="flex flex-wrap gap-1.5"
              >
                {recentEntries.map((entry) => (
                  <Link
                    key={entry.rawGame.id}
                    to={`/juego/${entry.rawGame.slug}`}
                    onClick={onSelectUniverse}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-2.5 py-1 text-xs font-extrabold text-[var(--vice-text)]"
                  >
                    <span>{entry.game.name}</span>
                    <ArrowRight className="h-3 w-3 opacity-65" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* 4 Protagonistas en móvil */}
          <div className="space-y-2">
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
              {t.universesMenu.featuredHeading}
            </span>
            <div
              data-testid="mobile-universes-featured"
              className="grid grid-cols-2 gap-2"
            >
              {protagonistEntries.map((entry) => (
                <Link
                  key={entry.rawGame.id}
                  to={`/juego/${entry.rawGame.slug}`}
                  onClick={onSelectUniverse}
                  className="flex items-center gap-2 rounded-[11px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-2"
                >
                  <UniverseThumbnail
                    entry={entry}
                    language={language}
                    sizeClass="h-8 w-8"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[var(--vice-text)]">
                      {entry.game.name}
                    </p>
                    <p className="truncate text-[10px] font-semibold text-[var(--vice-text-muted)]">
                      {entry.statusKind === 'active'
                        ? t.universesMenu.statusActive
                        : entry.statusKind === 'coming-soon'
                          ? t.universesMenu.statusComingSoon
                          : t.universesMenu.statusInfo}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Listado completo filtrable en móvil */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                {t.universesMenu.allHeading}
              </span>
              <span className="vice-tabular text-[11px] font-extrabold text-[var(--vice-text-soft)]">
                {hasQuery
                  ? t.universesMenu.resultsCountLabel(
                      filteredEntries.length,
                      allEntries.length,
                    )
                  : t.universesMenu.allCountLabel(allEntries.length)}
              </span>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[var(--vice-border)] bg-[var(--vice-surface)] p-4 text-center">
                <p className="text-xs font-extrabold text-[var(--vice-text)]">
                  {t.universesMenu.emptyTitle(query.trim())}
                </p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="mt-2.5 inline-flex min-h-[36px] cursor-pointer items-center rounded-[9px] bg-[var(--vice-yellow)] px-3 py-1 text-xs font-extrabold text-[#141B34]"
                >
                  {t.universesMenu.emptyResetCta}
                </button>
              </div>
            ) : (
              <div
                data-testid="mobile-universes-all"
                className="max-h-[240px] space-y-1.5 overflow-y-auto pr-0.5"
              >
                {filteredEntries.map((entry) => (
                  <Link
                    key={entry.rawGame.id}
                    to={`/juego/${entry.rawGame.slug}`}
                    onClick={onSelectUniverse}
                    className="flex min-h-[48px] items-center justify-between gap-2 rounded-[11px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-2.5 py-2"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UniverseThumbnail
                        entry={entry}
                        language={language}
                        sizeClass="h-9 w-9"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[var(--vice-text)]">
                          {entry.game.name}
                        </p>
                        <UniverseStatusTag entry={entry} language={language} />
                      </div>
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--vice-text-muted)]"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
