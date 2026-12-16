import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import { formatArs } from '../../utils/format';
import {
  resolveProtagonistUniverses,
  resolveSecondaryActiveUniverses,
  type UniverseCatalogEntry,
} from '../../utils/universeDiscovery';
import { Card } from '../ui/Card';
import { resolveGameWorldArtwork } from './ViceComicArtwork';

function ProtagonistUniverseCard({
  entry,
}: {
  entry: UniverseCatalogEntry;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const { language, t } = useTranslation();
  const { rawGame, game, statusKind, productCount, lowestPriceArs } = entry;

  const art = resolveGameWorldArtwork(rawGame, language);
  const isCocCrop = rawGame.slug === 'clash-of-clans';

  const statusText =
    statusKind === 'active'
      ? `${productCount} ${productCount === 1 ? t.common.listingSingular : t.common.listingPlural}`
      : statusKind === 'coming-soon'
        ? t.home.gamesStatusComingSoonBadge
        : t.home.gamesStatusInfoBadge;

  const infoSummary =
    rawGame.slug === 'clash-of-clans'
      ? t.home.gamesInfoSummaryCoc
      : rawGame.slug === 'counter-strike-2'
        ? t.home.gamesInfoSummaryCs2
        : t.home.gamesInfoSummaryFallback;

  return (
    <Link
      to={`/juego/${rawGame.slug}`}
      data-testid={`protagonist-universe-card-${rawGame.slug}`}
      className="group block h-full rounded-[14px]"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[2px] hover:border-[var(--vice-border-strong)] hover:shadow-[var(--vice-shadow-sm)]">
        {/* Ilustración limpia sin velos oscuros ni píldoras flotantes */}
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--vice-border-hairline)] bg-[#0A0E1C]">
          {art.src && !imageFailed ? (
            <img
              src={art.src}
              alt={art.alt}
              width={1200}
              height={896}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className={[
                'h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                art.cardPosition,
                isCocCrop
                  ? 'scale-[1.06] group-hover:scale-[1.1]'
                  : 'group-hover:scale-[1.04]',
              ].join(' ')}
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-full w-full"
              style={{ background: art.darkGradient }}
            />
          )}
        </div>

        {/* Pie editorial limpio */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--vice-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: rawGame.visualSpec.accentHex }}
                />
                <span>{game.publisher}</span>
              </span>
              <span className="vice-tabular">{statusText}</span>
            </div>

            <h3 className="vice-font-comic text-[2rem] text-[var(--vice-text)] sm:text-[2.3rem]">
              {game.name}
            </h3>

            <p className="max-w-[52ch] text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
              {game.tagline}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--vice-border-hairline)] pt-3.5">
            {statusKind === 'active' && lowestPriceArs !== null ? (
              <p className="vice-tabular text-sm font-extrabold text-[var(--vice-text)]">
                {t.common.fromPricePrefix} {formatArs(lowestPriceArs, language)} {t.common.arsCode}
              </p>
            ) : (
              <p className="text-xs font-semibold text-[var(--vice-text-muted)]">
                {infoSummary}
              </p>
            )}

            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] transition-[background-color,border-color,color] duration-150 group-hover:border-[rgba(10,15,31,0.9)] group-hover:bg-[var(--vice-yellow)] group-hover:text-[#141B34]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

function SecondaryActiveUniverseCard({ entry }: { entry: UniverseCatalogEntry }) {
  const { language, t } = useTranslation();
  const { rawGame, game, lowestPriceArs, productCount } = entry;

  return (
    <Link
      to={`/juego/${rawGame.slug}`}
      data-testid={`secondary-universe-card-${rawGame.slug}`}
      className="group flex items-center justify-between gap-4 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-5 py-4 transition-[transform,box-shadow,border-color] duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[1px] hover:border-[var(--vice-border-strong)] hover:shadow-[var(--vice-shadow-xs)]"
    >
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: rawGame.visualSpec.accentHex }}
          />
          <h4 className="vice-display truncate text-base font-extrabold text-[var(--vice-text)]">
            {game.name}
          </h4>
          <span className="vice-tabular text-xs font-semibold text-[var(--vice-text-muted)]">
            · {productCount} {productCount === 1 ? t.common.listingSingular : t.common.listingPlural}
          </span>
        </div>
        <p className="vice-tabular truncate pl-5 text-xs font-medium text-[var(--vice-text-soft)]">
          {game.publisher}
          {lowestPriceArs !== null
            ? ` · ${t.common.fromPricePrefix} ${formatArs(lowestPriceArs, language)} ${t.common.arsCode}`
            : ''}
        </p>
      </div>

      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-[var(--vice-text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--vice-text)]"
        aria-hidden="true"
      />
    </Link>
  );
}

export function GameDiscoverySection() {
  const snapshot = useCatalogSnapshot();
  const { language, t } = useTranslation();

  const rawGames = useMemo(() => catalogService.getAllGames(), [snapshot]);
  const allProducts = useMemo(() => catalogService.getProducts(), [snapshot]);
  const allCategories = useMemo(() => catalogService.getAllCategories(), [snapshot]);

  const protagonistUniverses = useMemo(
    () =>
      resolveProtagonistUniverses(rawGames, allProducts, allCategories, language),
    [rawGames, allProducts, allCategories, language],
  );

  const secondaryActiveUniverses = useMemo(
    () =>
      resolveSecondaryActiveUniverses(
        rawGames,
        allProducts,
        allCategories,
        language,
      ),
    [rawGames, allProducts, allCategories, language],
  );

  return (
    <section
      id="juegos-destacados"
      aria-labelledby="games-heading"
      className="border-y border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] scroll-mt-24 px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="vice-editorial-rule max-w-2xl space-y-2">
            <h2
              id="games-heading"
              className="vice-font-comic text-[2.25rem] text-[var(--vice-text)] sm:text-[2.85rem]"
            >
              {t.home.gamesHeading}
            </h2>
            <p className="max-w-[60ch] text-sm font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-base">
              {t.home.gamesSubtitle}
            </p>
          </div>

          <Link
            to="/catalogo"
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start whitespace-nowrap text-sm font-bold text-[var(--vice-text)] underline-offset-4 hover:underline sm:self-auto"
          >
            <span>{t.home.gamesFullCatalogCta}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-6">
          {protagonistUniverses.length === 0 ? (
            <Card padding="lg" className="flex flex-col items-start gap-3">
              <p className="vice-heading-3 text-[var(--vice-text)]">
                {t.home.gamesEmpty}
              </p>
              <Link
                to="/catalogo"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--vice-text)] hover:underline"
              >
                <span>{t.home.gamesEmptyCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </Card>
          ) : (
            <div
              data-testid="home-protagonist-universes"
              className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6"
            >
              {protagonistUniverses.map((entry) => (
                <ProtagonistUniverseCard key={entry.rawGame.id} entry={entry} />
              ))}
            </div>
          )}

          {secondaryActiveUniverses.length > 0 && (
            <div
              data-testid="home-secondary-active-universes"
              className="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2"
            >
              {secondaryActiveUniverses.map((entry) => (
                <SecondaryActiveUniverseCard key={entry.rawGame.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
