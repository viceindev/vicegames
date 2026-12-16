import { ArrowUpRight, Clock, Zap } from 'lucide-react';
import { useState } from 'react';
import {
  localizeCategory,
  localizeProduct,
  useTranslation,
} from '../../i18n';
import { Link } from '../../router';
import type { Category, Game, Product } from '../../types/catalog';
import { resolveProductPriceDisplay } from '../home/HeroSection';
import { ProductEditorialPass } from './ProductEditorialPass';

export interface ProductGridCardProps {
  product: Product;
  game?: Game;
  category?: Category;
  lowestPriceArs: number;
}

export function ProductGridCard({
  product: rawProduct,
  game,
  category: rawCategory,
  lowestPriceArs,
}: ProductGridCardProps) {
  const { language, t } = useTranslation();
  const [imageError, setImageError] = useState(false);
  const product = localizeProduct(rawProduct, language);
  const category = rawCategory ? localizeCategory(rawCategory, language) : undefined;
  const isAutomatic = product.deliveryType === 'AUTOMATIC';
  const activeVariants = product.variants.filter((v) => v.isActive);
  const priceDisplay = resolveProductPriceDisplay(product, lowestPriceArs, language);
  const customImageUrl =
    !imageError && rawProduct.primaryImageUrl?.trim()
      ? rawProduct.primaryImageUrl.trim()
      : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[2px] hover:border-[var(--vice-border-strong)] hover:shadow-[var(--vice-shadow-sm)]">
      <Link
        to={`/producto/${product.slug}`}
        aria-label={`${t.common.viewDetails}: ${product.name}`}
        className="flex h-full flex-1 flex-col focus-visible:outline-none"
      >
        {/* Cabecera visual */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--vice-border-hairline)] bg-[var(--vice-bg-alt)]">
          {customImageUrl ? (
            <img
              src={customImageUrl}
              alt={product.name}
              loading="lazy"
              decoding="async"
              width={640}
              height={400}
              onError={() => setImageError(true)}
              className="h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
            />
          ) : (
            <ProductEditorialPass
              product={rawProduct}
              game={game}
              gameSlug={product.gameSlug}
              gameName={game?.name ?? t.common.viceCatalogFallback}
              productName={product.name}
              region={product.region}
              deliveryType={product.deliveryType}
              variantCount={activeVariants.length}
              size="card"
            />
          )}

          {product.availability !== 'AVAILABLE' && (
            <span className="absolute right-2.5 top-2.5 rounded-[5px] bg-[#141B34]/92 px-2 py-0.5 text-[10px] font-bold text-[#F7C948]">
              {product.availability === 'OUT_OF_STOCK'
                ? t.products.availabilityOutOfStock
                : t.products.availabilityComingSoon}
            </span>
          )}
        </div>

        {/* Cuerpo limpio sin sobrecarga de badges */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[var(--vice-text-muted)]">
              <span className="truncate">{category?.name ?? game?.name ?? ''}</span>

              <span
                className={[
                  'inline-flex shrink-0 items-center gap-1',
                  isAutomatic
                    ? 'text-[var(--vice-text-accent-cyan)]'
                    : 'text-[var(--vice-text-accent-violet)]',
                ].join(' ')}
              >
                {isAutomatic ? (
                  <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>{isAutomatic ? t.common.automaticShort : t.common.manualShort}</span>
              </span>
            </div>

            <h3 className="vice-display line-clamp-2 text-[1.06rem] font-extrabold leading-snug text-[var(--vice-text)]">
              {product.name}
            </h3>

            <p className="line-clamp-2 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
              {rawProduct.shortDescription || product.description}
            </p>
          </div>

          <div className="flex items-end justify-between gap-3 border-t border-[var(--vice-border-hairline)] pt-3.5">
            <div>
              <p className="text-[11px] font-medium text-[var(--vice-text-muted)]">
                {activeVariants.length > 1
                  ? `${t.common.fromPricePrefix} · ${activeVariants.length} ${t.common.denominationPlural}`
                  : product.regionShort}
              </p>
              <p className="vice-tabular text-[1.1rem] font-extrabold leading-tight text-[var(--vice-text)]">
                {priceDisplay.kind === 'valid' ? (
                  <>
                    {priceDisplay.formatted}{' '}
                    <span className="text-xs font-bold text-[var(--vice-text-muted)]">
                      {t.common.arsCode}
                    </span>
                  </>
                ) : (
                  <span className="text-sm">{priceDisplay.label}</span>
                )}
              </p>
            </div>

            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] transition-[background-color,border-color,color] duration-150 group-hover:border-[rgba(10,15,31,0.9)] group-hover:bg-[var(--vice-yellow)] group-hover:text-[#141B34]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
