import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  FileCheck2,
  Globe,
  Monitor,
  Scale,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductGridCard } from '../components/catalog/ProductGridCard';
import {
  GameDirectoryMotif,
  resolveGameWorldArtwork,
} from '../components/home/ViceComicArtwork';
import { dispatchOpenGlobalSearch } from '../components/layout/MainLayout';
import { AmbientMotionStage } from '../components/media/AmbientMotionStage';
import { Badge, Breadcrumb, Card, getButtonClasses } from '../components/ui';
import {
  localizeCategory,
  localizeGame,
  localizePlatform,
  useTranslation,
} from '../i18n';
import { Link } from '../router';
import { catalogService, useCatalogSnapshot } from '../services/catalogService';
import { formatArs } from '../utils/format';
import { recordRecentGameVisit } from '../utils/recentGamesHistory';

export interface GamePageProps {
  slug: string;
}

export function GamePage({ slug }: GamePageProps) {
  const catalogSnapshot = useCatalogSnapshot();
  const { language, t } = useTranslation();
  const rawGame = useMemo(
    () => catalogService.getGameBySlug(slug),
    [slug, catalogSnapshot],
  );
  const game = rawGame ? localizeGame(rawGame, language) : undefined;
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('ALL');

  const validGameSlugs = useMemo(
    () =>
      new Set(
        catalogService
          .getAllGames()
          .filter((g) => g.isActive)
          .map((g) => g.slug),
      ),
    [catalogSnapshot],
  );

  useEffect(() => {
    document.title = game
      ? t.games.documentTitle(game.name)
      : t.games.fallbackDocumentTitle;
  }, [game, t.games]);

  useEffect(() => {
    setSelectedCategoryId('ALL');
  }, [slug]);

  useEffect(() => {
    if (!rawGame || typeof window === 'undefined') return;
    recordRecentGameVisit(window.localStorage, rawGame.slug, validGameSlugs);
  }, [rawGame, validGameSlugs]);

  const categories = useMemo(
    () => (rawGame ? catalogService.getCategoriesByGameId(rawGame.id) : []),
    [rawGame, catalogSnapshot],
  );

  const products = useMemo(
    () => (rawGame ? catalogService.getProductsByGameSlug(rawGame.slug) : []),
    [rawGame, catalogSnapshot],
  );

  const visibleProducts = useMemo(() => {
    if (selectedCategoryId === 'ALL') return products;
    return products.filter((p) => p.categoryId === selectedCategoryId);
  }, [products, selectedCategoryId]);

  if (!rawGame || !game) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: t.navigation.home, to: '/' },
            { label: t.navigation.catalog, to: '/catalogo' },
            { label: t.games.notFoundBreadcrumb },
          ]}
        />

        <Card tone="paper" padding="lg" className="max-w-2xl space-y-4">
          <Badge variant="neutral">{t.games.notFoundBadge}</Badge>
          <h1 className="vice-font-comic text-3xl text-[var(--vice-text)] sm:text-4xl">
            {t.games.notFoundTitle}
          </h1>
          <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
            {t.games.notFoundDescription}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/catalogo" className={getButtonClasses({ variant: 'yellow' })}>
              <span>{t.common.viewCatalog}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link to="/" className={getButtonClasses({ variant: 'outline' })}>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.common.backHome}</span>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const worldArt = resolveGameWorldArtwork(rawGame, language);
  const localizedPlatforms = game.platforms
    .map((p) => localizePlatform(p, language))
    .join(' · ');

  // Vista informativa diferenciada cuando un universo no tiene productos publicados todavía
  if (products.length === 0) {
    const isUnderEvaluation = rawGame.catalogStatus === 'PLANNED';

    return (
      <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
        {/* Cabecera diferenciada por juego sin usar assets sin licencia ni precios ficticios */}
        <section className="vice-surface-navy relative overflow-hidden border-b border-[var(--vice-border)] bg-[#0E1428] text-[#FAF5E8]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {worldArt.src ? (
              <>
                <AmbientMotionStage
                  slotId="game-worlds"
                  posterSrc={worldArt.src}
                  posterAlt=""
                  decorative
                  eager
                  objectPositionClass={
                    rawGame.slug === 'clash-of-clans'
                      ? `${worldArt.cardPosition} scale-[1.06]`
                      : worldArt.cardPosition
                  }
                  fallbackGradient={worldArt.darkGradient}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(96deg, rgba(10, 14, 28, 0.94) 0%, rgba(10, 14, 28, 0.82) 48%, rgba(10, 14, 28, 0.34) 80%, rgba(10, 14, 28, 0.18) 100%)',
                  }}
                />
              </>
            ) : (
              <GameDirectoryMotif game={rawGame} />
            )}
          </div>

          <div className="relative z-10 mx-auto max-w-[1180px] space-y-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <Breadcrumb
              tone="dark"
              items={[
                { label: t.navigation.home, to: '/' },
                { label: t.navigation.catalog, to: '/catalogo' },
                { label: game.name },
              ]}
            />

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl space-y-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center rounded-[8px] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.07em]"
                    style={{ backgroundColor: worldArt.badgeBg, color: worldArt.badgeText }}
                  >
                    {game.publisher}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-[rgba(250,245,232,0.22)] bg-[#0A0E1C]/72 px-3 py-1 text-xs font-bold text-[#FAF5E8] backdrop-blur-sm">
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{localizedPlatforms}</span>
                  </span>
                  <span className="rounded-[8px] border border-[rgba(250,245,232,0.24)] bg-[rgba(250,245,232,0.1)] px-3 py-1 text-xs font-bold text-[#2FD4E0]">
                    {isUnderEvaluation ? t.common.underEvaluation : t.common.comingSoon}
                  </span>
                </div>

                <h1 className="vice-font-comic text-[2.6rem] text-[#FAF5E8] sm:text-[3.6rem]">
                  {game.name.toUpperCase()}
                </h1>

                <p className="max-w-xl text-sm font-medium leading-relaxed text-[#D5D1C7] sm:text-base">
                  {game.upcomingSummary ?? game.tagline}
                </p>
              </div>

              <div className="self-start rounded-[16px] border border-[rgba(250,245,232,0.2)] bg-[#0A0E1C]/82 px-5 py-3.5 backdrop-blur-sm lg:self-auto">
                <p className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-[#98A3C2]">
                  {t.games.statusLabel}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-[#FAF5E8]">
                  {t.games.infoStatusValue}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1180px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Card tone="paper" variant="elevated" padding="lg" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[var(--vice-orange-tint)] text-[var(--vice-orange)]">
                  <Scale className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
                  {t.games.publisherRulesHeading}
                </h2>
              </div>
              <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {game.restrictionSummary ?? t.games.publisherRulesFallback(game.publisher)}
              </p>
            </Card>

            <Card tone="paper" variant="elevated" padding="lg" className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[11px] bg-[var(--vice-cyan-tint)] text-[var(--vice-text-accent-cyan)]">
                  <FileCheck2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
                  {t.games.arsAvailabilityHeading}
                </h2>
              </div>
              <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {game.commercialEvaluationNote ?? t.games.arsAvailabilityFallback}
              </p>
            </Card>
          </div>

          <Card tone="cream" padding="lg" className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <Globe
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vice-text-accent-sky)]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-[var(--vice-text)]">
                    {t.games.noFakePricesTitle}
                  </h3>
                  <p className="text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                    {t.games.noFakePricesDesc}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vice-text-accent-violet)]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-[var(--vice-text)]">
                    {t.games.accountSecurityTitle}
                  </h3>
                  <p className="text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                    {t.games.accountSecurityDesc}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-[var(--vice-border-subtle)] pt-5">
              <Link to="/catalogo" className={getButtonClasses({ variant: 'yellow' })}>
                <span>{t.games.exploreActiveCatalogCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              {game.slug === 'counter-strike-2' && (
                <Link to="/gift-cards" className={getButtonClasses({ variant: 'outline' })}>
                  <span>{t.games.cs2GiftCardsCta}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={dispatchOpenGlobalSearch}
                className={getButtonClasses({ variant: 'ghost' })}
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.games.searchAnotherGameCta}</span>
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Videojuego activo: mundo ambiental propio de VICE + filtros + pases editoriales
  const lowestPrices = products
    .map((p) => catalogService.getLowestPriceArs(p))
    .filter((price) => Number.isFinite(price) && price > 0);
  const startingPriceArs = lowestPrices.length > 0 ? Math.min(...lowestPrices) : null;

  return (
    <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
      <section className="vice-surface-navy relative overflow-hidden border-b border-[var(--vice-border)] bg-[#0A0E1C] text-[#F4F2FA]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <AmbientMotionStage
            slotId="game-worlds"
            posterSrc={worldArt.src}
            posterAlt=""
            decorative
            eager
            fallbackGradient={worldArt.darkGradient}
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(10, 14, 28, 0.95) 0%, rgba(10, 14, 28, 0.84) 48%, rgba(10, 14, 28, 0.3) 80%, rgba(10, 14, 28, 0.14) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Breadcrumb
            tone="dark"
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.navigation.catalog, to: '/catalogo' },
              { label: game.name },
            ]}
          />

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center rounded-[8px] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.07em]"
                  style={{ backgroundColor: worldArt.badgeBg, color: worldArt.badgeText }}
                >
                  {game.publisher}
                </span>
                <span className="rounded-[8px] border border-[rgba(244,242,250,0.22)] bg-[#0A0E1C]/72 px-3 py-1 text-xs font-bold text-[#F4F2FA] backdrop-blur-sm">
                  {localizedPlatforms}
                </span>
              </div>

              <h1 className="vice-font-comic text-[2.8rem] text-[#F4F2FA] sm:text-[3.8rem]">
                {game.name.toUpperCase()}
              </h1>

              <p className="max-w-xl text-sm font-medium leading-relaxed text-[#C6C9DE] sm:text-base">
                {game.tagline}
              </p>
            </div>

            {startingPriceArs !== null && (
              <div className="self-start rounded-[16px] bg-[#F7C948] px-5 py-3 text-[#141B34] shadow-[var(--vice-shadow-md)] lg:self-auto">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] opacity-80">
                  {t.common.fromPricePrefix}
                </p>
                <p className="vice-tabular text-2xl font-extrabold leading-tight">
                  {formatArs(startingPriceArs, language)}{' '}
                  <span className="text-xs font-extrabold">{t.common.arsCode}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        {/* Filtros por categoría dentro del juego */}
        {categories.length > 1 && (
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label={t.games.filterByCategoryAria}
          >
            <button
              type="button"
              onClick={() => setSelectedCategoryId('ALL')}
              aria-pressed={selectedCategoryId === 'ALL'}
              className={`cursor-pointer rounded-[10px] px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                selectedCategoryId === 'ALL'
                  ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                  : 'border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]'
              }`}
            >
              {t.games.allCategoriesOption(products.length)}
            </button>

            {categories.map((rawCat) => {
              const cat = localizeCategory(rawCat, language);
              const count = products.filter((p) => p.categoryId === cat.id).length;
              const selected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  aria-pressed={selected}
                  className={`vice-tabular cursor-pointer rounded-[10px] px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                    selected
                      ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                      : 'border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]'
                  }`}
                >
                  {cat.name} ({count})
                </button>
              );
            })}
          </div>
        )}

        {/* Grilla de productos */}
        <section aria-labelledby="game-products-heading" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="game-products-heading"
              className="vice-display text-2xl font-extrabold text-[var(--vice-text)]"
            >
              {t.games.digitalProductsFor(game.name)}
            </h2>
            <span className="vice-tabular text-xs font-bold text-[var(--vice-text-muted)]">
              {t.games.productsInArsCount(visibleProducts.length)}
            </span>
          </div>

          {visibleProducts.length === 0 ? (
            <Card tone="paper" padding="lg" className="space-y-2 text-center">
              <CalendarClock
                className="mx-auto h-6 w-6 text-[var(--vice-text-accent-violet)]"
                aria-hidden="true"
              />
              <p className="vice-heading-3 text-[var(--vice-text)]">
                {t.games.emptyCategoryMessage}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductGridCard
                  key={product.id}
                  product={product}
                  game={rawGame}
                  category={catalogService.getCategoryById(product.categoryId)}
                  lowestPriceArs={catalogService.getLowestPriceArs(product)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
