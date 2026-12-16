import {
  ArrowRight,
  Gift,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductGridCard } from '../components/catalog/ProductGridCard';
import { VICE_HERO_WORLD_ART } from '../components/home/ViceComicArtwork';
import { Badge, Breadcrumb, Button, Card, getButtonClasses } from '../components/ui';
import {
  localizeCategory,
  localizeGame,
  localizePlatform,
  useTranslation,
} from '../i18n';
import { Link, useRouter } from '../router';
import { catalogService, useCatalogSnapshot } from '../services/catalogService';
import type { CategoryVertical, DeliveryType } from '../types/catalog';
import {
  buildCatalogSearchString,
  computeCatalogFacets,
  countActiveCatalogFilters,
  DEFAULT_CATALOG_FILTERS,
  filterAndSortProducts,
  parseCatalogSearchParams,
  type CatalogFilterState,
  type CatalogSortOption,
} from '../utils/catalogFilter';

const PLATFORM_OPTIONS = ['PC', 'Consolas', 'Móvil'] as const;

const VERTICAL_OPTIONS: readonly CategoryVertical[] = [
  'monedas-virtuales',
  'pases-y-lotes',
  'tarjetas-saldo',
];

const SORT_OPTION_KEYS: readonly CatalogSortOption[] = [
  'featured',
  'price-asc',
  'price-desc',
  'name-asc',
];

export function CatalogPage() {
  const catalogSnapshot = useCatalogSnapshot();
  const { search, replace } = useRouter();
  const { language, currency, t } = useTranslation();
  const [filters, setFilters] = useState<CatalogFilterState>(() =>
    parseCatalogSearchParams(search),
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    document.title = t.catalog.documentTitle;
  }, [t.catalog.documentTitle]);

  useEffect(() => {
    setFilters(parseCatalogSearchParams(search));
  }, [search]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const allGames = useMemo(
    () => catalogService.getAllGames(),
    [catalogSnapshot],
  );
  const allProducts = useMemo(
    () => catalogService.getProducts(),
    [catalogSnapshot],
  );
  const allCategories = useMemo(
    () => catalogService.getAllCategories(),
    [catalogSnapshot],
  );

  const publishedGameSlugs = useMemo(
    () => new Set(allProducts.map((product) => product.gameSlug)),
    [allProducts],
  );

  const filterGames = useMemo(
    () =>
      allGames.filter(
        (game) =>
          game.catalogStatus === 'ACTIVE' ||
          Boolean(game.directoryFeatured) ||
          publishedGameSlugs.has(game.slug) ||
          filters.gameSlug === game.slug,
      ),
    [allGames, publishedGameSlugs, filters.gameSlug],
  );

  const filterCategories = useMemo(() => {
    const usedCategoryIds = new Set(allProducts.map((product) => product.categoryId));
    return allCategories.filter(
      (cat) => cat.scope === 'GAME' || usedCategoryIds.has(cat.id),
    );
  }, [allCategories, allProducts]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(allProducts, filters, allGames, allCategories, language),
    [allProducts, filters, allGames, allCategories, language],
  );

  const facets = useMemo(
    () => computeCatalogFacets(allProducts, filters, allGames, allCategories),
    [allProducts, filters, allGames, allCategories],
  );

  const selectedGameRaw = useMemo(
    () =>
      filters.gameSlug !== 'ALL'
        ? allGames.find((g) => g.slug === filters.gameSlug)
        : undefined,
    [allGames, filters.gameSlug],
  );
  const selectedGame = selectedGameRaw
    ? localizeGame(selectedGameRaw, language)
    : undefined;
  const selectedGameHasZeroPublished = Boolean(
    selectedGameRaw && !publishedGameSlugs.has(selectedGameRaw.slug),
  );

  const activeFilterCount = countActiveCatalogFilters(filters);

  const sortOptions = useMemo(
    () =>
      SORT_OPTION_KEYS.map((value) => ({
        value,
        label: t.catalog.sortOptions[value],
      })),
    [t.catalog.sortOptions],
  );

  const updateFilters = (patch: Partial<CatalogFilterState>) => {
    const next: CatalogFilterState = { ...filters, ...patch };
    setFilters(next);
    const nextSearch = buildCatalogSearchString(next);
    replace(`/catalogo${nextSearch}`);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_CATALOG_FILTERS);
    replace('/catalogo');
  };

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (filters.query.trim()) {
    activeChips.push({
      key: 'query',
      label: t.catalog.chipQuery(filters.query.trim()),
      onRemove: () => updateFilters({ query: '' }),
    });
  }
  if (filters.vertical !== 'ALL') {
    activeChips.push({
      key: 'vertical',
      label: t.catalog.chipVertical(t.common.verticalLabels[filters.vertical]),
      onRemove: () => updateFilters({ vertical: 'ALL' }),
    });
  }
  if (filters.gameSlug !== 'ALL') {
    activeChips.push({
      key: 'game',
      label: t.catalog.chipGame(selectedGame?.name ?? filters.gameSlug),
      onRemove: () => updateFilters({ gameSlug: 'ALL' }),
    });
  }
  if (filters.categorySlug !== 'ALL') {
    const matchedCat = filterCategories.find((c) => c.slug === filters.categorySlug);
    const localizedCatName = matchedCat
      ? localizeCategory(matchedCat, language).name
      : filters.categorySlug;
    activeChips.push({
      key: 'category',
      label: t.catalog.chipCategory(localizedCatName),
      onRemove: () => updateFilters({ categorySlug: 'ALL' }),
    });
  }
  if (filters.platform !== 'ALL') {
    activeChips.push({
      key: 'platform',
      label: t.catalog.chipPlatform(localizePlatform(filters.platform, language)),
      onRemove: () => updateFilters({ platform: 'ALL' }),
    });
  }
  if (filters.deliveryType !== 'ALL') {
    activeChips.push({
      key: 'delivery',
      label: t.catalog.chipDelivery(filters.deliveryType === 'AUTOMATIC'),
      onRemove: () => updateFilters({ deliveryType: 'ALL' }),
    });
  }

  const filterPanelContent = (
    <div className="space-y-6">
      {/* Vertical comercial */}
      <fieldset className="space-y-2">
        <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
          {t.catalog.filterVerticalLegend}
        </legend>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateFilters({ vertical: 'ALL', categorySlug: 'ALL' })}
            aria-pressed={filters.vertical === 'ALL'}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
              filters.vertical === 'ALL'
                ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
            }`}
          >
            <span>{t.catalog.filterAllVerticals}</span>
            <span className="vice-tabular text-xs font-bold opacity-80">
              {allProducts.length}
            </span>
          </button>

          {VERTICAL_OPTIONS.map((verticalKey) => {
            const count = facets.byVertical[verticalKey] ?? 0;
            const selected = filters.vertical === verticalKey;
            return (
              <button
                key={verticalKey}
                type="button"
                onClick={() =>
                  updateFilters({
                    vertical: selected ? 'ALL' : verticalKey,
                    categorySlug: 'ALL',
                  })
                }
                aria-pressed={selected}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
                }`}
              >
                <span>{t.common.verticalLabels[verticalKey]}</span>
                <span className="vice-tabular text-xs font-bold opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Videojuego */}
      <fieldset className="space-y-2 border-t border-[var(--vice-border-subtle)] pt-5">
        <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
          {t.catalog.filterGameLegend}
        </legend>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateFilters({ gameSlug: 'ALL' })}
            aria-pressed={filters.gameSlug === 'ALL'}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
              filters.gameSlug === 'ALL'
                ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
            }`}
          >
            <span>{t.catalog.filterAllGames}</span>
            <span className="vice-tabular text-xs font-bold opacity-80">
              {allProducts.length}
            </span>
          </button>

          {filterGames.map((rawGame) => {
            const localizedGame = localizeGame(rawGame, language);
            const count = facets.byGame[rawGame.slug] ?? 0;
            const selected = filters.gameSlug === rawGame.slug;
            return (
              <button
                key={rawGame.id}
                type="button"
                data-testid={`catalog-filter-game-${rawGame.slug}`}
                onClick={() =>
                  updateFilters({ gameSlug: selected ? 'ALL' : rawGame.slug })
                }
                aria-pressed={selected}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
                }`}
              >
                <span>{localizedGame.name}</span>
                <span className="vice-tabular text-xs font-bold opacity-80">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Categoría específica */}
      <fieldset className="space-y-2 border-t border-[var(--vice-border-subtle)] pt-5">
        <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
          {t.catalog.filterSubcategoryLegend}
        </legend>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateFilters({ categorySlug: 'ALL' })}
            aria-pressed={filters.categorySlug === 'ALL'}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
              filters.categorySlug === 'ALL'
                ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
            }`}
          >
            <span>{t.catalog.filterAllSubcategories}</span>
          </button>

          {filterCategories.map((rawCat) => {
            const cat = localizeCategory(rawCat, language);
            const count = facets.byCategorySlug[cat.slug] ?? 0;
            const selected = filters.categorySlug === cat.slug;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  updateFilters({ categorySlug: selected ? 'ALL' : cat.slug })
                }
                aria-pressed={selected}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
                }`}
              >
                <span className="truncate pr-2">{cat.name}</span>
                <span className="vice-tabular text-xs font-bold opacity-80">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Plataforma */}
      <fieldset className="space-y-2 border-t border-[var(--vice-border-subtle)] pt-5">
        <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
          {t.catalog.filterPlatformLegend}
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateFilters({ platform: 'ALL' })}
            aria-pressed={filters.platform === 'ALL'}
            className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-bold transition-colors ${
              filters.platform === 'ALL'
                ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                : 'border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]'
            }`}
          >
            {t.catalog.filterAllPlatforms}
          </button>
          {PLATFORM_OPTIONS.map((platform) => {
            const count = facets.byPlatform[platform] ?? 0;
            const selected = filters.platform === platform;
            return (
              <button
                key={platform}
                type="button"
                onClick={() =>
                  updateFilters({ platform: selected ? 'ALL' : platform })
                }
                aria-pressed={selected}
                className={`vice-tabular cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-bold transition-colors ${
                  selected
                    ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                    : 'border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]'
                }`}
              >
                {localizePlatform(platform, language)} ({count})
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Modalidad de entrega */}
      <fieldset className="space-y-2 border-t border-[var(--vice-border-subtle)] pt-5">
        <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
          {t.catalog.filterDeliveryLegend}
        </legend>
        <div className="space-y-1">
          {(
            [
              { value: 'ALL', label: t.catalog.filterAllDeliveries, count: null },
              {
                value: 'AUTOMATIC',
                label: t.common.automaticLabel,
                count: facets.byDelivery.AUTOMATIC,
              },
              {
                value: 'MANUAL',
                label: t.common.manualLabel,
                count: facets.byDelivery.MANUAL,
              },
            ] as const
          ).map((opt) => {
            const selected = filters.deliveryType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  updateFilters({ deliveryType: opt.value as DeliveryType | 'ALL' })
                }
                aria-pressed={selected}
                className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-[var(--vice-control-active-bg)] font-extrabold text-[var(--vice-control-active-text)]'
                    : 'font-semibold text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
                }`}
              >
                <span>{opt.label}</span>
                {opt.count !== null && (
                  <span className="vice-tabular text-xs font-bold opacity-80">
                    {opt.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
      {/* Cabecera atmosférica con búsqueda integrada */}
      <section className="relative overflow-hidden border-b border-[var(--vice-border)] bg-[var(--vice-bg-alt)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={VICE_HERO_WORLD_ART}
            alt=""
            decoding="sync"
            className="h-full w-full object-cover object-right opacity-[0.14]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, var(--vice-bg-alt) 24%, color-mix(in srgb, var(--vice-bg-alt) 82%, transparent) 66%, color-mix(in srgb, var(--vice-bg-alt) 58%, transparent) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] space-y-6 px-4 py-9 sm:px-6 sm:py-12 lg:px-8">
          <Breadcrumb
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.navigation.catalog },
            ]}
          />

          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="vice-editorial-rule max-w-2xl space-y-2.5">
              <h1 className="vice-font-comic text-[2.55rem] text-[var(--vice-text)] sm:text-[3.35rem]">
                {t.catalog.heading}
              </h1>
              <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-[0.98rem]">
                {t.catalog.subtitle}
              </p>
            </div>

            <div className="w-full lg:max-w-[400px]">
              <label htmlFor="catalog-search-input" className="sr-only">
                {t.catalog.searchLabel}
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search-input"
                  type="search"
                  value={filters.query}
                  onChange={(e) => updateFilters({ query: e.target.value })}
                  placeholder={t.catalog.searchPlaceholder}
                  className="vice-input min-h-[48px] pl-11 pr-11"
                />
                {filters.query && (
                  <button
                    type="button"
                    onClick={() => updateFilters({ query: '' })}
                    aria-label={t.catalog.clearSearchAria}
                    className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {currency !== 'ARS' && (
          <div
            role="note"
            data-testid="catalog-ars-notice"
            className="flex items-start gap-2.5 rounded-[14px] border border-[rgba(247,201,72,0.38)] bg-[var(--vice-yellow-tint)] px-4 py-3 text-xs font-semibold text-[var(--vice-text)]"
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-gold)]"
              aria-hidden="true"
            />
            <p>{t.common.arsOnlyNotice}</p>
          </div>
        )}

        {/* Barra móvil sticky de filtros y orden */}
        <div className="sticky top-[68px] z-30 flex items-center justify-between gap-2.5 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-glass)] p-2.5 shadow-[var(--vice-shadow-md)] backdrop-blur-md lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[11px] bg-[var(--vice-control-active-bg)] px-3.5 py-2 text-xs font-extrabold text-[var(--vice-control-active-text)]"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.catalog.mobileFiltersButton}</span>
            {activeFilterCount > 0 && (
              <span className="vice-tabular rounded-[6px] bg-[var(--vice-orange)] px-1.5 py-0.5 text-[10px] font-extrabold text-[#141B34]">
                {activeFilterCount}
              </span>
            )}
          </button>

          <div className="flex-1">
            <label htmlFor="catalog-sort-mobile" className="sr-only">
              {t.catalog.sortAria}
            </label>
            <select
              id="catalog-sort-mobile"
              value={filters.sortBy}
              onChange={(e) =>
                updateFilters({ sortBy: e.target.value as CatalogSortOption })
              }
              className="vice-select min-h-[42px] py-1.5 text-xs font-bold"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Layout principal: sidebar desktop + grilla comercial */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <aside
            aria-label={t.catalog.sidebarAria}
            className="hidden lg:sticky lg:top-24 lg:col-span-3 lg:block"
          >
            <Card tone="paper" padding="md" className="space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--vice-border-subtle)] pb-3">
                <span className="text-sm font-extrabold text-[var(--vice-text)]">
                  {t.catalog.filtersTitle}
                </span>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.catalog.clearFilters}</span>
                  </button>
                )}
              </div>

              {filterPanelContent}
            </Card>
          </aside>

          <div className="space-y-6 lg:col-span-9">
            {/* Barra superior de resultados y orden (desktop) */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="vice-tabular text-sm font-semibold text-[var(--vice-text-soft)]">
                {t.catalog.showingCount(filteredProducts.length, allProducts.length)}
              </p>

              <div className="hidden items-center gap-2.5 lg:flex">
                <label
                  htmlFor="catalog-sort-desktop"
                  className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]"
                >
                  {t.catalog.sortLabel}
                </label>
                <select
                  id="catalog-sort-desktop"
                  value={filters.sortBy}
                  onChange={(e) =>
                    updateFilters({ sortBy: e.target.value as CatalogSortOption })
                  }
                  className="vice-select min-h-[40px] w-auto min-w-[210px] py-1.5 text-xs font-bold"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chips de filtros activos */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--vice-border-strong)] bg-[var(--vice-yellow-tint)] px-3 py-1.5 text-xs font-bold text-[var(--vice-text)] transition-colors hover:bg-[var(--vice-yellow)] hover:text-[#141B34]"
                  >
                    <span>{chip.label}</span>
                    <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer px-2 py-1 text-xs font-bold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
                >
                  {t.catalog.clearAllFilters}
                </button>
              </div>
            )}

            {/* Grilla de productos o estado vacío */}
            {filteredProducts.length === 0 ? (
              selectedGameRaw && selectedGame && selectedGameHasZeroPublished ? (
                <Card
                  tone="paper"
                  padding="lg"
                  data-testid="catalog-empty-game-state"
                  className="space-y-4 text-center"
                >
                  <div className="flex justify-center">
                    <Badge variant="neutral">
                      {selectedGameRaw.catalogStatus === 'PLANNED'
                        ? t.common.underEvaluation
                        : t.common.comingSoon}
                    </Badge>
                  </div>
                  <p className="vice-heading-3 text-[var(--vice-text)]">
                    {t.catalog.emptyGameTitle(selectedGame.name)}
                  </p>
                  <p className="mx-auto max-w-lg text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                    {t.catalog.emptyGameDescription(selectedGame.name)}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <Link
                      to={`/juego/${selectedGameRaw.slug}`}
                      data-testid="catalog-empty-game-dossier-link"
                      className={getButtonClasses({ variant: 'yellow' })}
                    >
                      <span>{t.catalog.emptyGameViewDossierCta(selectedGame.name)}</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </Link>
                    <Button variant="outline" onClick={resetFilters}>
                      <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.catalog.resetFiltersButton}</span>
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card tone="paper" padding="lg" className="space-y-4 text-center">
                  <p className="vice-heading-3 text-[var(--vice-text)]">
                    {t.catalog.emptyTitle}
                  </p>
                  <p className="mx-auto max-w-md text-sm font-medium text-[var(--vice-text-soft)]">
                    {t.catalog.emptyDescription}
                  </p>
                  <div className="pt-1">
                    <Button variant="yellow" onClick={resetFilters}>
                      <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{t.catalog.resetFiltersButton}</span>
                    </Button>
                  </div>
                </Card>
              )
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductGridCard
                    key={product.id}
                    product={product}
                    game={catalogService.getGameBySlug(product.gameSlug)}
                    category={catalogService.getCategoryById(product.categoryId)}
                    lowestPriceArs={catalogService.getLowestPriceArs(product)}
                  />
                ))}
              </div>
            )}

            {/* Enlace informativo hacia la sección Gift Cards en preparación */}
            <div className="vice-panel-elevated flex flex-col gap-5 rounded-[20px] p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--vice-tint-violet)] text-[var(--vice-text-accent-violet)]">
                  <Gift className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
                    {t.catalog.giftCardsCardTitle}
                  </h2>
                  <p className="max-w-xl text-xs font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-sm">
                    {t.catalog.giftCardsCardDescription}
                  </p>
                </div>
              </div>

              <Link
                to="/gift-cards"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-[11px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-subtle)] px-4 py-2 text-xs font-extrabold text-[var(--vice-text)] transition-colors hover:border-[var(--vice-yellow)] hover:text-[var(--vice-text-accent-gold)]"
              >
                <span>{t.common.viewGiftCards}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Drawer móvil de filtros */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-filters-title"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label={t.catalog.drawerCloseBackdropAria}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-[2px]"
          />

          <div className="relative z-10 ml-auto flex h-full w-full max-w-[340px] flex-col border-l border-[var(--vice-border)] bg-[var(--vice-surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--vice-border-subtle)] px-5 py-4">
              <h2
                id="mobile-filters-title"
                className="vice-display text-lg font-extrabold text-[var(--vice-text)]"
              >
                {t.catalog.drawerTitle}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.catalog.drawerCloseAria}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanelContent}</div>

            <div className="flex items-center gap-2.5 border-t border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] px-5 py-4">
              {activeFilterCount > 0 && (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  {t.catalog.clearFilters}
                </Button>
              )}
              <Button variant="yellow" fullWidth onClick={() => setDrawerOpen(false)}>
                {t.catalog.drawerApplyLabel(filteredProducts.length)}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
