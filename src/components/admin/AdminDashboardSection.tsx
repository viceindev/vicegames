import {
  AlertCircle,
  Archive,
  ArrowRight,
  Boxes,
  CheckCircle2,
  FileEdit,
  FolderKanban,
  Gamepad2,
  ImageOff,
  PauseCircle,
  ShieldAlert,
} from 'lucide-react';
import { useTranslation } from '../../i18n';
import type { AdminSectionId, CatalogAdminSnapshot } from '../../types/admin';
import {
  computeAdminDashboardMetrics,
  getEffectivePublicationStatus,
} from '../../utils/adminCatalogRepository';
import { resolveUniverseCommercialStatus } from '../../utils/universeDiscovery';

const CORE_UNIVERSE_SLUGS = [
  'valorant',
  'fortnite',
  'roblox',
  'league-of-legends',
  'clash-of-clans',
  'counter-strike-2',
] as const;

export interface AdminDashboardSectionProps {
  snapshot: CatalogAdminSnapshot;
  onNavigate: (section: AdminSectionId) => void;
}

export function AdminDashboardSection({
  snapshot,
  onNavigate,
}: AdminDashboardSectionProps) {
  const { t } = useTranslation();
  const metrics = computeAdminDashboardMetrics(snapshot);

  const kpiCards = [
    {
      key: 'total',
      label: t.admin.dashboard.kpiTotalProducts,
      value: metrics.totalProducts,
      icon: Boxes,
      toneClass: 'text-[var(--vice-text)] bg-[var(--vice-tint-sky)]',
    },
    {
      key: 'published',
      label: t.admin.dashboard.kpiPublished,
      value: metrics.publishedProducts,
      icon: CheckCircle2,
      toneClass: 'text-[var(--vice-success)] bg-[var(--vice-success-tint)]',
    },
    {
      key: 'draft',
      label: t.admin.dashboard.kpiDraft,
      value: metrics.draftProducts,
      icon: FileEdit,
      toneClass: 'text-[var(--vice-text-accent-violet)] bg-[var(--vice-tint-violet)]',
    },
    {
      key: 'paused',
      label: t.admin.dashboard.kpiPaused,
      value: metrics.pausedProducts,
      icon: PauseCircle,
      toneClass: 'text-[var(--vice-orange)] bg-[var(--vice-orange-tint)]',
    },
    {
      key: 'archived',
      label: t.admin.dashboard.kpiArchived,
      value: metrics.archivedProducts,
      icon: Archive,
      toneClass: 'text-[var(--vice-text-muted)] bg-[var(--vice-surface-subtle)]',
    },
    {
      key: 'categories',
      label: t.admin.dashboard.kpiCategories,
      value: metrics.activeCategories,
      icon: FolderKanban,
      toneClass: 'text-[var(--vice-text-accent-cyan)] bg-[var(--vice-cyan-tint)]',
    },
    {
      key: 'games',
      label: t.admin.dashboard.kpiActiveGames,
      value: metrics.activeGames,
      icon: Gamepad2,
      toneClass: 'text-[var(--vice-text-accent-gold)] bg-[var(--vice-yellow-tint)]',
    },
    {
      key: 'no-img',
      label: t.admin.dashboard.kpiMissingImages,
      value: metrics.productsWithoutImage,
      icon: ImageOff,
      toneClass: 'text-[var(--vice-text-soft)] bg-[var(--vice-surface-subtle)]',
    },
    {
      key: 'no-price',
      label: t.admin.dashboard.kpiMissingPrice,
      value: metrics.productsWithoutValidPrice,
      icon: AlertCircle,
      toneClass:
        metrics.productsWithoutValidPrice > 0
          ? 'text-[var(--vice-orange)] bg-[var(--vice-orange-tint)]'
          : 'text-[var(--vice-success)] bg-[var(--vice-success-tint)]',
    },
  ];

  const coreUniverses = CORE_UNIVERSE_SLUGS.map((slug) =>
    snapshot.games.find((g) => g.slug === slug),
  ).filter((g): g is NonNullable<typeof g> => Boolean(g));

  return (
    <div className="space-y-8" data-testid="admin-dashboard-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
            {t.admin.dashboard.eyebrow}
          </p>
          <h1 className="vice-display text-2xl font-extrabold tracking-[-0.02em] text-[var(--vice-text)] sm:text-3xl">
            {t.admin.dashboard.heading}
          </h1>
          <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
            {t.admin.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onNavigate('products')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--vice-yellow)] px-4 py-2 text-xs font-extrabold text-[#141B34] transition-colors hover:bg-[var(--vice-yellow-hover)]"
          >
            <span>{t.admin.dashboard.goProducts}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-4 py-2 text-xs font-extrabold text-[var(--vice-text)] transition-colors hover:border-[var(--vice-yellow)]"
          >
            <span>{t.admin.dashboard.goCategories}</span>
          </button>
        </div>
      </div>

      {/* KPIs reales derivados del catálogo */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              data-testid={`admin-kpi-${item.key}`}
              className="flex items-center justify-between gap-3 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-4 shadow-[var(--vice-shadow-xs)]"
            >
              <div className="space-y-1">
                <p className="text-xs font-bold text-[var(--vice-text-muted)]">
                  {item.label}
                </p>
                <p className="vice-tabular text-2xl font-black text-[var(--vice-text)]">
                  {item.value}
                </p>
              </div>
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${item.toneClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Cobertura de los 6 universos principales */}
      <div className="rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5 shadow-[var(--vice-shadow-sm)] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
            {t.admin.dashboard.alertsHeading}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('universes')}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-extrabold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
          >
            <span>{t.admin.dashboard.goUniverses}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {coreUniverses.map((game) => {
            const gameCatCount = snapshot.categories.filter(
              (c) =>
                c.scope === 'GAME' &&
                (c.gameId === game.id || Boolean(c.gameIds?.includes(game.id))),
            ).length;
            const gameProducts = snapshot.products.filter(
              (p) => p.gameSlug === game.slug,
            );
            const gameProdCount = gameProducts.length;
            const publishedCount = gameProducts.filter(
              (p) => p.isActive && getEffectivePublicationStatus(p) === 'PUBLISHED',
            ).length;
            const commercialStatus = resolveUniverseCommercialStatus(
              game,
              publishedCount,
            );
            const commercialLabel =
              commercialStatus === 'ACTIVE_IN_STORE'
                ? t.admin.lifecycleLabels.ACTIVE
                : commercialStatus === 'UNDER_EVALUATION'
                  ? t.admin.lifecycleLabels.PLANNED
                  : t.admin.lifecycleLabels.COMING_SOON;

            return (
              <div
                key={game.id}
                className="flex items-start justify-between gap-3 rounded-[14px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface-subtle)] p-3.5"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: game.visualSpec.accentHex }}
                    />
                    <p className="truncate text-sm font-extrabold text-[var(--vice-text)]">
                      {game.name}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-[var(--vice-text-muted)]">
                    {t.admin.universes.categoriesCount(gameCatCount)} ·{' '}
                    {t.admin.universes.productsCount(gameProdCount)}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${
                    commercialStatus === 'ACTIVE_IN_STORE'
                      ? 'bg-[var(--vice-success-tint)] text-[var(--vice-success)]'
                      : commercialStatus === 'UNDER_EVALUATION'
                        ? 'bg-[var(--vice-tint-violet)] text-[var(--vice-text-accent-violet)]'
                        : 'bg-[var(--vice-yellow-tint)] text-[var(--vice-text-accent-gold)]'
                  }`}
                >
                  {commercialLabel}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-bg-alt)] px-4 py-3 text-xs font-semibold text-[var(--vice-text-soft)]">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-violet)]"
            aria-hidden="true"
          />
          <p>{t.admin.dashboard.noFakeSalesNote}</p>
        </div>
      </div>
    </div>
  );
}
