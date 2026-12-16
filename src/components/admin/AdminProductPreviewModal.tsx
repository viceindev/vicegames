import { ExternalLink, Globe, Monitor, Tag, X } from 'lucide-react';
import { localizePlatform, useTranslation } from '../../i18n';
import { Link } from '../../router';
import type { Category, Game, Product } from '../../types/catalog';
import { getEffectivePublicationStatus } from '../../utils/adminCatalogRepository';
import { formatArs } from '../../utils/format';
import { ProductEditorialPass } from '../catalog/ProductEditorialPass';

export interface AdminProductPreviewModalProps {
  product: Product;
  game?: Game;
  category?: Category;
  onClose: () => void;
}

export function AdminProductPreviewModal({
  product,
  game,
  category,
  onClose,
}: AdminProductPreviewModalProps) {
  const { language, t } = useTranslation();
  const status = getEffectivePublicationStatus(product);
  const activeVariants = product.variants.filter((v) => v.isActive);
  const lowestPrice =
    activeVariants.length > 0
      ? Math.min(...activeVariants.map((v) => v.priceArs))
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-preview-title"
      data-testid="admin-product-preview-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <button
        type="button"
        aria-label={t.common.close}
        onClick={onClose}
        className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-[2px]"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[22px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[var(--vice-border-subtle)] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[7px] bg-[var(--vice-yellow)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.07em] text-[#141B34]">
                {t.admin.products.actionPreview}
              </span>
              <span className="rounded-[7px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-soft)]">
                {t.admin.statusLabels[status]}
              </span>
            </div>
            <h2
              id="admin-preview-title"
              className="vice-display text-xl font-extrabold text-[var(--vice-text)] sm:text-2xl"
            >
              {product.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] hover:border-[var(--vice-border-strong)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-bg-alt)]">
              {product.primaryImageUrl ? (
                <img
                  src={product.primaryImageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ProductEditorialPass
                  product={product}
                  game={game}
                  gameSlug={product.gameSlug}
                  gameName={game?.name ?? product.gameSlug}
                  productName={product.name}
                  region={product.region}
                  deliveryType={product.deliveryType}
                  variantCount={activeVariants.length}
                  startingPriceLabel={
                    lowestPrice > 0
                      ? `${formatArs(lowestPrice, language)} ${t.common.arsCode}`
                      : undefined
                  }
                  size="showcase"
                />
              )}
            </div>

            <div className="space-y-2">
              {category && (
                <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
                  {category.name}
                </p>
              )}
              <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {product.shortDescription || product.description}
              </p>
              {product.fullDescription && (
                <p className="whitespace-pre-line rounded-[12px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface-subtle)] p-3 text-xs leading-relaxed text-[var(--vice-text-soft)]">
                  {product.fullDescription}
                </p>
              )}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[11px] font-bold text-[var(--vice-text-soft)]"
                    >
                      <Tag className="h-3 w-3 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 md:col-span-5">
            <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                {t.products.priceInArsLabel}
              </p>
              <p className="vice-tabular mt-1 text-2xl font-black text-[var(--vice-text)]">
                {lowestPrice > 0 ? `${formatArs(lowestPrice, language)} ARS` : t.common.priceTbd}
              </p>
              <p className="mt-1 text-xs font-semibold text-[var(--vice-text-soft)]">
                {t.admin.availabilityLabels[product.availability]} ·{' '}
                {product.deliveryType === 'AUTOMATIC'
                  ? t.common.automaticLabel
                  : t.common.manualLabel}
              </p>
            </div>

            <div className="space-y-2">
              {product.variants.map((variant) => (
                <div
                  key={variant.id}
                  className="flex items-center justify-between gap-2 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-3 py-2 text-xs"
                >
                  <span className="font-bold text-[var(--vice-text)]">{variant.name}</span>
                  <span className="vice-tabular font-extrabold text-[var(--vice-text)]">
                    {formatArs(variant.priceArs, language)} ARS
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-[12px] border border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] p-3 text-xs text-[var(--vice-text-soft)]">
              <p className="flex items-center gap-1.5 font-bold">
                <Globe className="h-3.5 w-3.5 text-[var(--vice-sky)]" aria-hidden="true" />
                <span>{product.region}</span>
              </p>
              <p className="flex items-center gap-1.5 font-bold">
                <Monitor className="h-3.5 w-3.5 text-[var(--vice-text-accent-violet)]" aria-hidden="true" />
                <span>{product.platforms.map((p) => localizePlatform(p, language)).join(' · ')}</span>
              </p>
              <p className="pt-1 text-[11px] leading-relaxed">{product.restrictions}</p>
            </div>

            {status === 'PUBLISHED' && (
              <Link
                to={`/producto/${product.slug}`}
                onClick={onClose}
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-[10px] bg-[var(--vice-yellow)] px-4 py-2 text-xs font-extrabold text-[#141B34] transition-colors hover:bg-[var(--vice-yellow-hover)]"
              >
                <span>{t.common.viewDetails}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
