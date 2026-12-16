import {
  Archive,
  Copy,
  Edit3,
  Eye,
  PauseCircle,
  PlayCircle,
  Plus,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from '../../i18n';
import type { AdminProductUpsertInput, CatalogAdminSnapshot } from '../../types/admin';
import type { DeliveryType, Product, ProductPublicationStatus } from '../../types/catalog';
import { getEffectivePublicationStatus } from '../../utils/adminCatalogRepository';
import { formatArs } from '../../utils/format';
import { AdminProductEditor } from './AdminProductEditor';
import { AdminProductPreviewModal } from './AdminProductPreviewModal';

export interface AdminProductsSectionProps {
  snapshot: CatalogAdminSnapshot;
  preselectedGameSlugForNew?: string | null;
  onClearPreselectedGame?: () => void;
  onUpsertProduct: (input: AdminProductUpsertInput) => { ok: boolean; error?: string };
  onDuplicateProduct: (productId: string) => void;
  onChangeStatus: (productId: string, status: ProductPublicationStatus) => void;
}

export function AdminProductsSection({
  snapshot,
  preselectedGameSlugForNew,
  onClearPreselectedGame,
  onUpsertProduct,
  onDuplicateProduct,
  onChangeStatus,
}: AdminProductsSectionProps) {
  const { language, t } = useTranslation();
  const [query, setQuery] = useState('');
  const [gameFilter, setGameFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<ProductPublicationStatus | 'ALL'>('ALL');
  const [deliveryFilter, setDeliveryFilter] = useState<DeliveryType | 'ALL'>('ALL');

  const [editorOpen, setEditorOpen] = useState(Boolean(preselectedGameSlugForNew));
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const gamesBySlug = useMemo(
    () => new Map(snapshot.games.map((g) => [g.slug, g])),
    [snapshot.games],
  );
  const categoriesById = useMemo(
    () => new Map(snapshot.categories.map((c) => [c.id, c])),
    [snapshot.categories],
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return snapshot.products.filter((product) => {
      const status = getEffectivePublicationStatus(product);
      if (gameFilter !== 'ALL' && product.gameSlug !== gameFilter) return false;
      if (statusFilter !== 'ALL' && status !== statusFilter) return false;
      if (deliveryFilter !== 'ALL' && product.deliveryType !== deliveryFilter) return false;
      if (!q) return true;
      const gameName = gamesBySlug.get(product.gameSlug)?.name.toLowerCase() ?? '';
      const tags = product.tags?.join(' ').toLowerCase() ?? '';
      return (
        product.name.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q) ||
        gameName.includes(q) ||
        tags.includes(q)
      );
    });
  }, [snapshot.products, query, gameFilter, statusFilter, deliveryFilter, gamesBySlug]);

  const handleOpenNew = () => {
    setEditingProduct(undefined);
    setEditorOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setEditorOpen(false);
    setEditingProduct(undefined);
    onClearPreselectedGame?.();
  };

  const handleSave = (input: AdminProductUpsertInput) => {
    const res = onUpsertProduct(input);
    if (res.ok) {
      handleCloseEditor();
    }
    return res;
  };

  const getMinPrice = (product: Product) => {
    const active = product.variants.filter((v) => v.isActive && v.priceArs > 0);
    if (active.length === 0) return 0;
    return Math.min(...active.map((v) => v.priceArs));
  };

  return (
    <div className="space-y-6" data-testid="admin-products-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
            {t.admin.products.eyebrow}
          </p>
          <h1 className="vice-display text-2xl font-extrabold text-[var(--vice-text)] sm:text-3xl">
            {t.admin.products.heading}
          </h1>
          <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
            {t.admin.products.subtitle}
          </p>
        </div>

        <button
          type="button"
          data-testid="admin-new-product-btn"
          onClick={handleOpenNew}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[11px] bg-[var(--vice-yellow)] px-4 py-2 text-xs font-extrabold text-[#141B34] shadow-[var(--vice-shadow-sm)] hover:bg-[var(--vice-yellow-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{t.admin.products.newProductCta}</span>
        </button>
      </div>

      {editorOpen && (
        <AdminProductEditor
          key={editingProduct?.id ?? `new-${preselectedGameSlugForNew ?? 'default'}`}
          initialProduct={editingProduct}
          initialGameSlug={preselectedGameSlugForNew ?? undefined}
          games={snapshot.games}
          categories={snapshot.categories}
          onSave={handleSave}
          onClose={handleCloseEditor}
        />
      )}

      {/* Filtros de tabla */}
      <div className="grid grid-cols-1 gap-3 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.admin.products.searchPlaceholder}
            className="vice-input min-h-[40px] pl-9 text-xs"
          />
        </div>

        <select
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value)}
          className="vice-select min-h-[40px] text-xs font-bold"
        >
          <option value="ALL">{t.admin.products.filterAllGames}</option>
          {snapshot.games.map((g) => (
            <option key={g.id} value={g.slug}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ProductPublicationStatus | 'ALL')
          }
          className="vice-select min-h-[40px] text-xs font-bold"
        >
          <option value="ALL">{t.admin.products.filterAllStatuses}</option>
          <option value="PUBLISHED">{t.admin.statusLabels.PUBLISHED}</option>
          <option value="DRAFT">{t.admin.statusLabels.DRAFT}</option>
          <option value="PAUSED">{t.admin.statusLabels.PAUSED}</option>
          <option value="ARCHIVED">{t.admin.statusLabels.ARCHIVED}</option>
        </select>

        <select
          value={deliveryFilter}
          onChange={(e) => setDeliveryFilter(e.target.value as DeliveryType | 'ALL')}
          className="vice-select min-h-[40px] text-xs font-bold"
        >
          <option value="ALL">{t.admin.products.filterAllDeliveries}</option>
          <option value="AUTOMATIC">{t.common.automaticLabel}</option>
          <option value="MANUAL">{t.common.manualLabel}</option>
        </select>
      </div>

      {/* Listado responsive */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-8 text-center text-sm font-bold text-[var(--vice-text-soft)]">
          {t.admin.products.emptyTitle}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Vista desktop */}
          <div className="hidden overflow-x-auto rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] shadow-[var(--vice-shadow-xs)] lg:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--vice-border-subtle)] bg-[var(--vice-surface-subtle)] text-[11px] font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
                  <th className="px-4 py-3.5">{t.admin.products.colProduct}</th>
                  <th className="px-4 py-3.5">{t.admin.products.colGameCategory}</th>
                  <th className="px-4 py-3.5">{t.admin.products.colPrice}</th>
                  <th className="px-4 py-3.5">{t.admin.products.colDelivery}</th>
                  <th className="px-4 py-3.5">{t.admin.products.colStatus}</th>
                  <th className="px-4 py-3.5 text-right">{t.admin.products.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--vice-border-subtle)]">
                {filteredProducts.map((product) => {
                  const status = getEffectivePublicationStatus(product);
                  const game = gamesBySlug.get(product.gameSlug);
                  const category = categoriesById.get(product.categoryId);
                  const minArs = getMinPrice(product);
                  return (
                    <tr
                      key={product.id}
                      data-testid={`admin-product-row-${product.slug}`}
                      className="hover:bg-[var(--vice-surface-subtle)]/60"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-extrabold text-[var(--vice-text)]">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--vice-text-muted)]">
                          /{product.slug} · {product.variants.length} var.
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[var(--vice-text)]">
                          {game?.name ?? product.gameSlug}
                        </p>
                        <p className="text-[11px] text-[var(--vice-text-soft)]">
                          {category?.name ?? product.categoryId}
                        </p>
                      </td>
                      <td className="vice-tabular px-4 py-3.5 font-extrabold text-[var(--vice-text)]">
                        {minArs > 0 ? `${formatArs(minArs, language)} ARS` : '—'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[var(--vice-text-soft)]">
                        {product.deliveryType === 'AUTOMATIC'
                          ? t.common.automaticShort
                          : t.common.manualShort}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-[7px] px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.06em] ${
                            status === 'PUBLISHED'
                              ? 'bg-[var(--vice-success-tint)] text-[var(--vice-success)]'
                              : status === 'PAUSED'
                                ? 'bg-[var(--vice-orange-tint)] text-[var(--vice-orange)]'
                                : status === 'DRAFT'
                                  ? 'bg-[var(--vice-tint-violet)] text-[var(--vice-text-accent-violet)]'
                                  : 'bg-[var(--vice-surface-subtle)] text-[var(--vice-text-muted)]'
                          }`}
                        >
                          {t.admin.statusLabels[status]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(product)}
                            title={t.admin.products.actionEdit}
                            aria-label={`${t.admin.products.actionEdit}: ${product.name}`}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-2.5 font-bold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.admin.products.actionEdit}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewProduct(product)}
                            title={t.admin.products.actionPreview}
                            aria-label={`${t.admin.products.actionPreview}: ${product.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-cyan)]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateProduct(product.id)}
                            title={t.admin.products.actionDuplicate}
                            aria-label={`${t.admin.products.actionDuplicate}: ${product.name}`}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)]"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          {status === 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(product.id, 'PAUSED')}
                              title={t.admin.products.actionPause}
                              aria-label={`${t.admin.products.actionPause}: ${product.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-orange)] hover:border-[var(--vice-orange)]"
                            >
                              <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(product.id, 'PUBLISHED')}
                              title={t.admin.products.actionActivate}
                              aria-label={`${t.admin.products.actionActivate}: ${product.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-success)] hover:border-[var(--vice-success)]"
                            >
                              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          {status !== 'ARCHIVED' && (
                            <button
                              type="button"
                              onClick={() => onChangeStatus(product.id, 'ARCHIVED')}
                              title={t.admin.products.actionArchive}
                              aria-label={`${t.admin.products.actionArchive}: ${product.name}`}
                              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-muted)] hover:border-[var(--vice-border-strong)]"
                            >
                              <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Vista móvil / tablet en tarjetas */}
          <div className="space-y-3 lg:hidden">
            {filteredProducts.map((product) => {
              const status = getEffectivePublicationStatus(product);
              const game = gamesBySlug.get(product.gameSlug);
              const minArs = getMinPrice(product);
              return (
                <div
                  key={product.id}
                  className="space-y-3 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold text-[var(--vice-text)]">
                        {product.name}
                      </p>
                      <p className="text-xs font-semibold text-[var(--vice-text-soft)]">
                        {game?.name ?? product.gameSlug} ·{' '}
                        {minArs > 0 ? `${formatArs(minArs, language)} ARS` : '—'}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-[7px] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[var(--vice-text-soft)]">
                      {t.admin.statusLabels[status]}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(product)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.admin.products.actionEdit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewProduct(product)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.admin.products.actionPreview}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateProduct(product.id)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)]"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.admin.products.actionDuplicate}</span>
                    </button>
                    {status === 'PUBLISHED' ? (
                      <button
                        type="button"
                        onClick={() => onChangeStatus(product.id, 'PAUSED')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-orange)] bg-[var(--vice-orange-tint)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)]"
                      >
                        <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.admin.products.actionPause}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onChangeStatus(product.id, 'PUBLISHED')}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[var(--vice-success)] bg-[var(--vice-success-tint)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)]"
                      >
                        <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.admin.products.actionActivate}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {previewProduct && (
        <AdminProductPreviewModal
          product={previewProduct}
          game={gamesBySlug.get(previewProduct.gameSlug)}
          category={categoriesById.get(previewProduct.categoryId)}
          onClose={() => setPreviewProduct(null)}
        />
      )}
    </div>
  );
}
