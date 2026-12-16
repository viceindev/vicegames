import { ArrowRight, ArrowUpRight, Clock, Zap } from 'lucide-react';
import { localizeProduct, useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import type { Game, Product } from '../../types/catalog';
import { ProductEditorialPass } from '../catalog/ProductEditorialPass';
import { Card } from '../ui/Card';
import { resolveProductPriceDisplay } from './HeroSection';

export interface FeaturedProductsSectionProps {
  embedded?: boolean;
}

function FeaturedProductCard({
  rawProduct,
  product,
  game,
  priceLabel,
  activeVariantsCount,
}: {
  rawProduct: Product;
  product: Product;
  game: Game | undefined;
  priceLabel: string;
  activeVariantsCount: number;
}) {
  const { t } = useTranslation();
  const isAutomatic = product.deliveryType === 'AUTOMATIC';

  return (
    <article className="group flex h-full w-[82vw] max-w-[330px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[2px] hover:border-[var(--vice-border-strong)] hover:shadow-[var(--vice-shadow-sm)] sm:w-auto sm:max-w-none sm:shrink">
      <Link
        to={`/producto/${product.slug}`}
        aria-label={t.home.featuredCardAria(product.name)}
        className="flex h-full flex-1 flex-col focus-visible:outline-none"
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[var(--vice-border-hairline)]">
          <ProductEditorialPass
            product={rawProduct}
            game={game}
            gameSlug={product.gameSlug}
            gameName={game?.name ?? t.common.viceCatalogFallback}
            productName={product.name}
            region={product.region}
            deliveryType={product.deliveryType}
            variantCount={activeVariantsCount}
            size="card"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="space-y-1.5">
            <span
              className={[
                'inline-flex items-center gap-1 text-xs font-bold',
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

            <h3 className="vice-display line-clamp-2 text-[1.06rem] font-extrabold leading-snug text-[var(--vice-text)]">
              {product.name}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[var(--vice-border-hairline)] pt-3.5">
            <span className="vice-tabular text-sm font-extrabold text-[var(--vice-text)]">
              {priceLabel}
            </span>

            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] transition-[background-color,border-color,color] duration-150 group-hover:border-[rgba(10,15,31,0.9)] group-hover:bg-[var(--vice-yellow)] group-hover:text-[#141B34]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function FeaturedProductsSection({ embedded = false }: FeaturedProductsSectionProps) {
  useCatalogSnapshot();
  const { language, t } = useTranslation();
  const featuredProducts = catalogService.getFeaturedProducts();

  const content = (
    <div className="flex h-full flex-col">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div className="vice-editorial-rule">
          <h2
            id="featured-products-heading"
            className="vice-font-comic text-[2.2rem] text-[var(--vice-text)] sm:text-[2.75rem]"
          >
            {t.home.featuredHeading}
          </h2>
        </div>

        <Link
          to="/catalogo"
          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[var(--vice-text)] underline-offset-4 hover:underline"
        >
          <span>{t.common.viewAll}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {featuredProducts.length === 0 ? (
        <Card padding="lg" className="flex flex-col items-start gap-3">
          <p className="vice-heading-3 text-[var(--vice-text)]">
            {t.home.featuredEmpty}
          </p>
          <Link
            to="/catalogo"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--vice-text)] hover:underline"
          >
            <span>{t.home.featuredEmptyCta}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </Card>
      ) : (
        <div
          className={
            embedded
              ? '-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:flex-1 sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0'
              : '-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4'
          }
        >
          {featuredProducts.map((rawProduct) => {
            const product = localizeProduct(rawProduct, language);
            const game = catalogService.getGameBySlug(product.gameSlug);
            const lowestPrice = catalogService.getLowestPriceArs(rawProduct);
            const priceDisplay = resolveProductPriceDisplay(product, lowestPrice, language);
            const activeVariants = product.variants.filter((v) => v.isActive);
            const compactPriceTag =
              priceDisplay.kind === 'valid'
                ? `${t.common.fromPricePrefix} ${priceDisplay.formatted} ${t.common.arsCode}`
                : priceDisplay.label;

            return (
              <FeaturedProductCard
                key={product.id}
                rawProduct={rawProduct}
                product={product}
                game={game}
                priceLabel={compactPriceTag}
                activeVariantsCount={activeVariants.length}
              />
            );
          })}
        </div>
      )}
    </div>
  );

  if (embedded) {
    return (
      <section aria-labelledby="featured-products-heading" className="flex h-full flex-col">
        {content}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="featured-products-heading"
      className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
    >
      {content}
    </section>
  );
}
