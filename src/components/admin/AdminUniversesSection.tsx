import { Edit3, Plus, Save, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '../../i18n';
import type { AdminUniversePatchInput, CatalogAdminSnapshot } from '../../types/admin';
import type { CatalogLifecycleStatus, Game } from '../../types/catalog';
import { getEffectivePublicationStatus } from '../../utils/adminCatalogRepository';
import { resolveUniverseCommercialStatus } from '../../utils/universeDiscovery';
import { resolveGameWorldArtwork } from '../home/ViceComicArtwork';

const CORE_UNIVERSE_SET = new Set([
  'valorant',
  'fortnite',
  'roblox',
  'league-of-legends',
  'clash-of-clans',
  'counter-strike-2',
]);

export interface AdminUniversesSectionProps {
  snapshot: CatalogAdminSnapshot;
  onUpdateUniverse: (
    gameId: string,
    patch: AdminUniversePatchInput,
  ) => { ok: boolean; error?: string };
  onCreateProductInUniverse: (gameSlug: string) => void;
}

export function AdminUniversesSection({
  snapshot,
  onUpdateUniverse,
  onCreateProductInUniverse,
}: AdminUniversesSectionProps) {
  const { language, t } = useTranslation();
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [catalogStatus, setCatalogStatus] = useState<CatalogLifecycleStatus>('ACTIVE');
  const [tagline, setTagline] = useState('');
  const [restrictionSummary, setRestrictionSummary] = useState('');
  const [commercialEvaluationNote, setCommercialEvaluationNote] = useState('');

  const openEditor = (game: Game) => {
    setEditingGame(game);
    setCatalogStatus(game.catalogStatus);
    setTagline(game.tagline);
    setRestrictionSummary(game.restrictionSummary ?? '');
    setCommercialEvaluationNote(game.commercialEvaluationNote ?? '');
  };

  const handleSave = () => {
    if (!editingGame) return;
    onUpdateUniverse(editingGame.id, {
      catalogStatus,
      tagline,
      restrictionSummary: restrictionSummary || undefined,
      commercialEvaluationNote: commercialEvaluationNote || undefined,
    });
    setEditingGame(null);
  };

  const orderedGames = [...snapshot.games].sort((a, b) => {
    const coreA = CORE_UNIVERSE_SET.has(a.slug) ? 0 : 1;
    const coreB = CORE_UNIVERSE_SET.has(b.slug) ? 0 : 1;
    if (coreA !== coreB) return coreA - coreB;
    return a.priorityOrder - b.priorityOrder;
  });

  return (
    <div className="space-y-6" data-testid="admin-universes-section">
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
          {t.admin.universes.eyebrow}
        </p>
        <h1 className="vice-display text-2xl font-extrabold text-[var(--vice-text)] sm:text-3xl">
          {t.admin.universes.heading}
        </h1>
        <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
          {t.admin.universes.subtitle}
        </p>
      </div>

      {editingGame && (
        <div
          data-testid="admin-universe-editor"
          className="space-y-4 rounded-[18px] border-2 border-[var(--vice-navy)] bg-[var(--vice-surface)] p-5 shadow-[var(--vice-shadow-md)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--vice-border-subtle)] pb-3">
            <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
              {editingGame.name} ({editingGame.publisher})
            </h2>
            <button
              type="button"
              onClick={() => setEditingGame(null)}
              aria-label={t.common.close}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.universes.statusFieldLabel}
              </label>
              <select
                data-testid="admin-universe-status-select"
                value={catalogStatus}
                onChange={(e) =>
                  setCatalogStatus(e.target.value as CatalogLifecycleStatus)
                }
                className="vice-select min-h-[40px] text-sm"
              >
                <option value="ACTIVE">{t.admin.lifecycleLabels.ACTIVE}</option>
                <option value="COMING_SOON">{t.admin.lifecycleLabels.COMING_SOON}</option>
                <option value="PLANNED">{t.admin.lifecycleLabels.PLANNED}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.universes.taglineFieldLabel}
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.universes.restrictionsFieldLabel}
              </label>
              <textarea
                rows={2}
                value={restrictionSummary}
                onChange={(e) => setRestrictionSummary(e.target.value)}
                className="vice-input py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.universes.evalNoteFieldLabel}
              </label>
              <textarea
                rows={2}
                value={commercialEvaluationNote}
                onChange={(e) => setCommercialEvaluationNote(e.target.value)}
                className="vice-input py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              data-testid="admin-save-universe-btn"
              onClick={handleSave}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] bg-[var(--vice-yellow)] px-5 py-2 text-xs font-extrabold text-[#141B34] hover:bg-[var(--vice-yellow-hover)]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.universes.saveUniverseCta}</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {orderedGames.map((game) => {
          const isCore = CORE_UNIVERSE_SET.has(game.slug);
          const worldArt = resolveGameWorldArtwork(game, language);
          const categoryCount = snapshot.categories.filter(
            (c) =>
              c.scope === 'GAME' &&
              (c.gameId === game.id || Boolean(c.gameIds?.includes(game.id))),
          ).length;
          const gameProducts = snapshot.products.filter((p) => p.gameSlug === game.slug);
          const productCount = gameProducts.length;
          const publishedCount = gameProducts.filter(
            (p) => p.isActive && getEffectivePublicationStatus(p) === 'PUBLISHED',
          ).length;
          const commercialStatus = resolveUniverseCommercialStatus(game, publishedCount);
          const commercialLabel =
            commercialStatus === 'ACTIVE_IN_STORE'
              ? t.admin.lifecycleLabels.ACTIVE
              : commercialStatus === 'UNDER_EVALUATION'
                ? t.admin.lifecycleLabels.PLANNED
                : t.admin.lifecycleLabels.COMING_SOON;

          return (
            <div
              key={game.id}
              data-testid={`admin-universe-card-${game.slug}`}
              className="flex flex-col justify-between gap-4 overflow-hidden rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-4 shadow-[var(--vice-shadow-xs)]"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="relative h-16 w-24 shrink-0 overflow-hidden rounded-[12px] border border-[var(--vice-border)]"
                  style={{ background: game.visualSpec.darkGradient }}
                >
                  {worldArt.src ? (
                    <img
                      src={worldArt.src}
                      alt={game.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-xs font-black text-[#FAF5E8]">
                      {game.visualSpec.emblemCode}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`rounded-[6px] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${
                        isCore
                          ? 'bg-[var(--vice-yellow-tint)] text-[var(--vice-text-accent-gold)]'
                          : 'bg-[var(--vice-surface-subtle)] text-[var(--vice-text-muted)]'
                      }`}
                    >
                      {isCore
                        ? t.admin.universes.protagonistBadge
                        : t.admin.universes.directoryBadge}
                    </span>
                    <span className="rounded-[6px] bg-[var(--vice-cyan-tint)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[var(--vice-text-accent-cyan)]">
                      {t.admin.universes.administrableBadge}
                    </span>
                    <span
                      data-testid={`admin-universe-commercial-status-${game.slug}`}
                      className={`rounded-[6px] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${
                        commercialStatus === 'ACTIVE_IN_STORE'
                          ? 'bg-[var(--vice-success-tint)] text-[var(--vice-success)]'
                          : commercialStatus === 'UNDER_EVALUATION'
                            ? 'bg-[var(--vice-tint-violet)] text-[var(--vice-text-accent-violet)]'
                            : 'bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)]'
                      }`}
                    >
                      {commercialLabel}
                    </span>
                  </div>

                  <h2 className="vice-display truncate text-lg font-extrabold text-[var(--vice-text)]">
                    {game.name}
                  </h2>
                  <p className="text-xs font-semibold text-[var(--vice-text-muted)]">
                    {game.publisher} · {t.admin.universes.categoriesCount(categoryCount)} ·{' '}
                    {t.admin.universes.productsCount(productCount)}
                  </p>
                </div>
              </div>

              <p className="line-clamp-2 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {game.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--vice-border-subtle)] pt-3">
                <button
                  type="button"
                  onClick={() => openEditor(game)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.universes.editUniverseCta}</span>
                </button>

                <button
                  type="button"
                  data-testid={`admin-create-in-${game.slug}`}
                  onClick={() => onCreateProductInUniverse(game.slug)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[9px] bg-[var(--vice-control-active-bg)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-control-active-text)] hover:bg-[var(--vice-yellow)] hover:text-[#141B34]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.universes.createProductInUniverseCta}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
