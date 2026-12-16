import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  Plus,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from '../../i18n';
import type { AdminCategoryUpsertInput, CatalogAdminSnapshot } from '../../types/admin';
import type { Category, CategoryScope, CategoryVertical } from '../../types/catalog';
import {
  ADMIN_SUGGESTED_CATEGORY_TEMPLATES,
  slugifyTitle,
} from '../../utils/adminValidation';

const VERTICAL_OPTIONS: readonly CategoryVertical[] = [
  'monedas-virtuales',
  'pases-y-lotes',
  'tarjetas-saldo',
  'gift-cards',
];

export interface AdminCategoriesSectionProps {
  snapshot: CatalogAdminSnapshot;
  onUpsertCategory: (input: AdminCategoryUpsertInput) => { ok: boolean; error?: string };
  onToggleActive: (categoryId: string) => void;
  onReorder: (categoryId: string, direction: 'up' | 'down') => void;
}

export function AdminCategoriesSection({
  snapshot,
  onUpsertCategory,
  onToggleActive,
  onReorder,
}: AdminCategoriesSectionProps) {
  const { language, t } = useTranslation();
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [scope, setScope] = useState<CategoryScope>('GAME');
  const [selectedGameIds, setSelectedGameIds] = useState<string[]>(['game-valorant']);
  const [nameEs, setNameEs] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [slug, setSlug] = useState('');
  const [descEs, setDescEs] = useState('');
  const [descEn, setDescEn] = useState('');
  const [vertical, setVertical] = useState<CategoryVertical>('monedas-virtuales');
  const [sortOrder, setSortOrder] = useState<number>(80);
  const [imageUrl, setImageUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () =>
      [...snapshot.categories].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      ),
    [snapshot.categories],
  );

  const gamesById = useMemo(
    () => new Map(snapshot.games.map((g) => [g.id, g])),
    [snapshot.games],
  );

  const openNew = () => {
    setEditingCategory(null);
    setScope('GAME');
    setSelectedGameIds(['game-clash-of-clans']);
    setNameEs('');
    setNameEn('');
    setSlug('');
    setDescEs('');
    setDescEn('');
    setVertical('monedas-virtuales');
    setSortOrder((sortedCategories.length + 1) * 10);
    setImageUrl('');
    setIsActive(true);
    setError(null);
    setEditorOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingCategory(cat);
    setScope(cat.scope);
    setSelectedGameIds(
      cat.gameIds && cat.gameIds.length > 0
        ? [...cat.gameIds]
        : cat.gameId
          ? [cat.gameId]
          : [],
    );
    setNameEs(cat.name);
    setNameEn(cat.nameEn ?? '');
    setSlug(cat.slug);
    setDescEs(cat.description ?? '');
    setDescEn(cat.descriptionEn ?? '');
    setVertical(cat.vertical);
    setSortOrder(cat.sortOrder ?? 10);
    setImageUrl(cat.imageUrl ?? '');
    setIsActive(cat.isActive);
    setError(null);
    setEditorOpen(true);
  };

  const toggleGameId = (gameId: string) => {
    setSelectedGameIds((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId],
    );
  };

  const handleSave = () => {
    setError(null);
    const res = onUpsertCategory({
      id: editingCategory?.id,
      scope,
      gameId: scope === 'GLOBAL' ? null : (selectedGameIds[0] ?? null),
      gameIds: scope === 'GLOBAL' ? [] : selectedGameIds,
      slug: slug || slugifyTitle(nameEs),
      name: nameEs,
      nameEn,
      description: descEs,
      descriptionEn: descEn,
      vertical,
      sortOrder,
      imageUrl,
      isActive,
    });
    if (!res.ok) {
      setError(res.error ?? 'Error al guardar categoría');
      return;
    }
    setEditorOpen(false);
  };

  const handleApplyTemplate = (
    template: (typeof ADMIN_SUGGESTED_CATEGORY_TEMPLATES)[number],
  ) => {
    const game = snapshot.games.find((g) => g.slug === template.gameSlug);
    if (!game) return;
    onUpsertCategory({
      scope: 'GAME',
      gameId: game.id,
      gameIds: [game.id],
      slug: template.slug,
      name: template.name,
      nameEn: template.nameEn,
      description: template.description,
      descriptionEn: template.descriptionEn,
      vertical: template.vertical,
      sortOrder: (sortedCategories.length + 1) * 10,
      isActive: true,
    });
  };

  return (
    <div className="space-y-6" data-testid="admin-categories-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
            {t.admin.categories.eyebrow}
          </p>
          <h1 className="vice-display text-2xl font-extrabold text-[var(--vice-text)] sm:text-3xl">
            {t.admin.categories.heading}
          </h1>
          <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
            {t.admin.categories.subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="admin-new-category-btn"
          onClick={openNew}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[11px] bg-[var(--vice-yellow)] px-4 py-2 text-xs font-extrabold text-[#141B34] shadow-[var(--vice-shadow-sm)] hover:bg-[var(--vice-yellow-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.admin.categories.newCategoryCta}</span>
        </button>
      </div>

      {/* Plantillas estructurales sugeridas para Clash of Clans y CS2 */}
      <div className="rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5 shadow-[var(--vice-shadow-xs)]">
        <div className="mb-3 space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.admin.categories.templatesHeading}</span>
          </p>
          <p className="text-xs font-medium text-[var(--vice-text-soft)]">
            {t.admin.categories.templatesDesc}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_SUGGESTED_CATEGORY_TEMPLATES.map((tpl) => {
            const exists = snapshot.categories.some((c) => c.slug === tpl.slug);
            return (
              <div
                key={tpl.key}
                className="flex items-center justify-between gap-2 rounded-[12px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface-subtle)] px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-[var(--vice-text)]">
                    {language === 'en' ? tpl.nameEn : tpl.name}
                  </p>
                  <p className="truncate text-[11px] font-semibold text-[var(--vice-text-muted)]">
                    {tpl.gameSlug}
                  </p>
                </div>

                {exists ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-[7px] bg-[var(--vice-success-tint)] px-2 py-1 text-[10.5px] font-extrabold text-[var(--vice-success)]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    <span>{t.admin.categories.templateApplied}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    data-testid={`admin-apply-tpl-${tpl.key}`}
                    onClick={() => handleApplyTemplate(tpl)}
                    className="shrink-0 cursor-pointer rounded-[8px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
                  >
                    {t.admin.categories.applyTemplateCta}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Editor modal inline */}
      {editorOpen && (
        <div
          data-testid="admin-category-editor"
          className="space-y-4 rounded-[18px] border-2 border-[var(--vice-navy)] bg-[var(--vice-surface)] p-5 shadow-[var(--vice-shadow-md)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--vice-border-subtle)] pb-3">
            <h2 className="vice-display text-lg font-extrabold text-[var(--vice-text)]">
              {editingCategory
                ? `${t.admin.products.actionEdit}: ${editingCategory.name}`
                : t.admin.categories.newCategoryCta}
            </h2>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              aria-label={t.common.close}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {error && (
            <p role="alert" className="text-xs font-bold text-[var(--vice-orange)]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldNameEs}
              </label>
              <input
                type="text"
                data-testid="admin-cat-name-es"
                value={nameEs}
                onChange={(e) => {
                  setNameEs(e.target.value);
                  if (!editingCategory) setSlug(slugifyTitle(e.target.value));
                }}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldNameEn}
              </label>
              <input
                type="text"
                data-testid="admin-cat-name-en"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldSlug}
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="vice-input min-h-[40px] font-mono text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.categories.fieldScope}
                </label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as CategoryScope)}
                  className="vice-select min-h-[40px] text-xs"
                >
                  <option value="GAME">{t.admin.categories.scopeGame}</option>
                  <option value="GLOBAL">{t.admin.categories.scopeGlobal}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.categories.fieldVertical}
                </label>
                <select
                  value={vertical}
                  onChange={(e) => setVertical(e.target.value as CategoryVertical)}
                  className="vice-select min-h-[40px] text-xs"
                >
                  {VERTICAL_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {t.common.verticalLabels[v]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldDescEs}
              </label>
              <input
                type="text"
                value={descEs}
                onChange={(e) => setDescEs(e.target.value)}
                className="vice-input min-h-[40px] text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldDescEn}
              </label>
              <input
                type="text"
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="vice-input min-h-[40px] text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldSortOrder}
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="vice-input vice-tabular min-h-[40px] text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldImageUrl}
              </label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="vice-input min-h-[40px] text-xs"
              />
            </div>
          </div>

          {scope === 'GAME' && (
            <div>
              <p className="mb-2 text-xs font-bold text-[var(--vice-text)]">
                {t.admin.categories.fieldGames}
              </p>
              <div className="flex flex-wrap gap-2">
                {snapshot.games.map((g) => {
                  const selected = selectedGameIds.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleGameId(g.id)}
                      className={`cursor-pointer rounded-[8px] px-3 py-1.5 text-xs font-bold transition-colors ${
                        selected
                          ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                          : 'border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)]'
                      }`}
                    >
                      {g.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[var(--vice-text)]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-[var(--vice-navy)]"
              />
              <span>{t.admin.categories.fieldActive}</span>
            </label>

            <button
              type="button"
              data-testid="admin-save-category-btn"
              onClick={handleSave}
              className="cursor-pointer rounded-[10px] bg-[var(--vice-yellow)] px-5 py-2 text-xs font-extrabold text-[#141B34] hover:bg-[var(--vice-yellow-hover)]"
            >
              {t.admin.categories.saveCategoryCta}
            </button>
          </div>
        </div>
      )}

      {/* Listado de categorías */}
      <div className="space-y-2.5">
        {sortedCategories.map((cat, idx) => {
          const associatedNames =
            cat.scope === 'GLOBAL'
              ? t.admin.categories.scopeGlobal
              : (cat.gameIds && cat.gameIds.length > 0
                  ? cat.gameIds
                  : cat.gameId
                    ? [cat.gameId]
                    : []
                )
                  .map((id) => gamesById.get(id)?.name ?? id)
                  .join(', ');

          return (
            <div
              key={cat.id}
              data-testid={`admin-category-row-${cat.slug}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-4 py-3"
            >
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="vice-tabular rounded-[6px] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--vice-text-muted)]">
                    #{cat.sortOrder ?? (idx + 1) * 10}
                  </span>
                  <p className="text-sm font-extrabold text-[var(--vice-text)]">
                    {cat.name}
                    {cat.nameEn ? ` / ${cat.nameEn}` : ''}
                  </p>
                  <span className="rounded-[6px] bg-[var(--vice-tint-violet)] px-2 py-0.5 text-[10px] font-extrabold text-[var(--vice-text-accent-violet)]">
                    {t.common.verticalLabels[cat.vertical]}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--vice-text-soft)]">
                  /{cat.slug} · {associatedNames}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onReorder(cat.id, 'up')}
                  aria-label={t.admin.categories.moveUpAria}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === sortedCategories.length - 1}
                  onClick={() => onReorder(cat.id, 'down')}
                  aria-label={t.admin.categories.moveDownAria}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 text-xs font-bold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.admin.products.actionEdit}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleActive(cat.id)}
                  aria-label={t.admin.categories.toggleActiveAria}
                  className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border px-2.5 text-xs font-extrabold ${
                    cat.isActive
                      ? 'border-[var(--vice-success)] bg-[var(--vice-success-tint)] text-[var(--vice-success)]'
                      : 'border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-muted)]'
                  }`}
                >
                  {cat.isActive ? (
                    <ToggleRight className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
