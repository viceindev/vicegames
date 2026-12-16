import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Globe,
  Image as ImageIcon,
  Minus,
  Monitor,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ProductEditorialPass } from '../components/catalog/ProductEditorialPass';
import { ProductGridCard } from '../components/catalog/ProductGridCard';
import { Badge, Breadcrumb, Button, Card, getButtonClasses } from '../components/ui';
import { useCart } from '../context/CartContext';
import {
  localizeCategory,
  localizePlatform,
  localizeProduct,
  useTranslation,
} from '../i18n';
import { Link } from '../router';
import { catalogService, useCatalogSnapshot } from '../services/catalogService';
import { MAX_CART_ITEM_QUANTITY } from '../utils/cartLogic';
import { formatArs } from '../utils/format';

export interface ProductPageProps {
  slug: string;
}

export function ProductPage({ slug }: ProductPageProps) {
  const catalogSnapshot = useCatalogSnapshot();
  const { language, t } = useTranslation();

  const rawProduct = useMemo(
    () => catalogService.getProductBySlug(slug),
    [slug, catalogSnapshot],
  );
  const product = useMemo(
    () => (rawProduct ? localizeProduct(rawProduct, language) : undefined),
    [rawProduct, language],
  );
  const { addItem } = useCart();

  const activeVariants = useMemo(
    () => (product ? product.variants.filter((v) => v.isActive) : []),
    [product],
  );
  const firstActiveVariantId = activeVariants[0]?.id ?? '';

  const galleryImageList = useMemo(() => {
    if (!rawProduct) return [];
    const urls = [
      rawProduct.primaryImageUrl,
      ...(rawProduct.galleryImages ?? []),
      rawProduct.alternativeImageUrl,
    ]
      .map((u) => (u ?? '').trim())
      .filter((u, idx, arr) => u.length > 0 && arr.indexOf(u) === idx);
    return urls;
  }, [rawProduct]);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(firstActiveVariantId);
  const [quantity, setQuantity] = useState<number>(1);
  const [recentlyAdded, setRecentlyAdded] = useState(false);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [failedImageUrls, setFailedImageUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    document.title = product
      ? t.products.documentTitle(product.name)
      : t.products.fallbackDocumentTitle;
  }, [product, t.products]);

  useEffect(() => {
    setSelectedVariantId(firstActiveVariantId);
    setQuantity(1);
    setRecentlyAdded(false);
    setActiveSlideIndex(0);
    setFailedImageUrls({});
  }, [slug, firstActiveVariantId]);

  if (!rawProduct || !product) {
    return (
      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: t.navigation.home, to: '/' },
            { label: t.navigation.catalog, to: '/catalogo' },
            { label: t.products.notFoundBreadcrumb },
          ]}
        />

        <Card tone="paper" padding="lg" className="max-w-2xl space-y-4">
          <Badge variant="neutral">{t.products.notFoundBadge}</Badge>
          <h1 className="vice-font-comic text-3xl text-[var(--vice-text)] sm:text-4xl">
            {t.products.notFoundTitle}
          </h1>
          <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
            {t.products.notFoundDescription}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/catalogo" className={getButtonClasses({ variant: 'yellow' })}>
              <span>{t.common.exploreCatalog}</span>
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

  const game = catalogService.getGameBySlug(product.gameSlug);
  const rawCategory = catalogService.getCategoryById(product.categoryId);
  const category = rawCategory ? localizeCategory(rawCategory, language) : undefined;
  const selectedVariant =
    activeVariants.find((v) => v.id === selectedVariantId) ?? activeVariants[0] ?? null;

  const effectiveDeliveryType =
    selectedVariant?.deliveryTypeOverride ?? product.deliveryType;
  const effectiveDeliveryText =
    selectedVariant?.estimatedDeliveryOverride?.trim() || product.estimatedDeliveryText;
  const isAutomatic = effectiveDeliveryType === 'AUTOMATIC';

  const effectiveAvailability =
    selectedVariant?.availability && selectedVariant.availability !== 'AVAILABLE'
      ? selectedVariant.availability
      : product.availability;
  const isPurchasable = Boolean(selectedVariant) && effectiveAvailability === 'AVAILABLE';

  const totalArs = selectedVariant ? selectedVariant.priceArs * quantity : 0;

  const validCustomGallery = galleryImageList.filter((u) => !failedImageUrls[u]);
  const hasCustomImages = validCustomGallery.length > 0;
  // Slides: custom images first (if any), followed by VICE editorial pass as an inspectable slide
  const totalSlides = hasCustomImages ? validCustomGallery.length + 1 : 1;
  const clampedSlideIndex = Math.min(activeSlideIndex, totalSlides - 1);
  const showingCustomImageUrl =
    hasCustomImages && clampedSlideIndex < validCustomGallery.length
      ? validCustomGallery[clampedSlideIndex]
      : null;

  const relatedProducts = catalogService
    .getProducts()
    .filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => {
      const sameGameA = a.gameSlug === product.gameSlug ? 0 : 1;
      const sameGameB = b.gameSlug === product.gameSlug ? 0 : 1;
      return sameGameA - sameGameB;
    })
    .slice(0, 3);

  const handleAddToCart = () => {
    if (!selectedVariant || !isPurchasable) return;
    const added = addItem(product.id, selectedVariant.id, quantity);
    if (added) {
      setRecentlyAdded(true);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] space-y-12 px-4 pb-24 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12">
      <Breadcrumb
        items={[
          { label: t.navigation.home, to: '/' },
          { label: t.navigation.catalog, to: '/catalogo' },
          ...(game ? [{ label: game.name, to: `/juego/${game.slug}` }] : []),
          { label: product.name },
        ]}
      />

      {/* Bloque principal PDP en 2 columnas */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Columna izquierda: galería / pase editorial VICE + ficha técnica */}
        <div className="space-y-6 lg:col-span-7">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-[22px] border border-[var(--vice-border)] bg-[var(--vice-bg-alt)] shadow-[var(--vice-shadow-lg)]">
              <div className="w-full sm:aspect-[16/10]">
                {showingCustomImageUrl ? (
                  <img
                    src={showingCustomImageUrl}
                    alt={t.products.galleryImageAlt(product.name, clampedSlideIndex)}
                    width={960}
                    height={600}
                    onError={() =>
                      setFailedImageUrls((prev) => ({
                        ...prev,
                        [showingCustomImageUrl]: true,
                      }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ProductEditorialPass
                    product={rawProduct}
                    game={game}
                    gameSlug={product.gameSlug}
                    gameName={game?.name ?? t.common.viceCatalogFallback}
                    productName={product.name}
                    region={product.region}
                    deliveryType={effectiveDeliveryType}
                    variantCount={activeVariants.length}
                    startingPriceLabel={
                      selectedVariant
                        ? `${formatArs(selectedVariant.priceArs, language)} ${t.common.arsCode}`
                        : undefined
                    }
                    size="showcase"
                  />
                )}
              </div>
            </div>

            {hasCustomImages && (
              <div
                className="flex flex-wrap items-center gap-2.5"
                role="tablist"
                aria-label={product.name}
              >
                {validCustomGallery.map((url, index) => {
                  const selected = clampedSlideIndex === index;
                  return (
                    <button
                      key={url}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveSlideIndex(index)}
                      className={`relative h-14 w-24 cursor-pointer overflow-hidden rounded-[10px] border-2 transition-[border-color,box-shadow,opacity] duration-150 ${
                        selected
                          ? 'border-[var(--vice-yellow)] shadow-[var(--vice-shadow-sm)]'
                          : 'border-[var(--vice-border)] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={t.products.galleryImageAlt(product.name, index)}
                        loading="lazy"
                        width={96}
                        height={56}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
                <button
                  type="button"
                  role="tab"
                  aria-selected={clampedSlideIndex === validCustomGallery.length}
                  onClick={() => setActiveSlideIndex(validCustomGallery.length)}
                  className={`inline-flex h-14 cursor-pointer items-center gap-1.5 rounded-[10px] border-2 px-3 text-xs font-extrabold transition-[border-color,background-color,color] duration-150 ${
                    clampedSlideIndex === validCustomGallery.length
                      ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow-tint)] text-[var(--vice-text)]'
                      : 'border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.products.galleryTabPass}</span>
                </button>
              </div>
            )}
          </div>

          {/* Descripción, etiquetas y ficha técnica */}
          <Card tone="paper" variant="elevated" padding="lg" className="space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {category && (
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--vice-text-accent-violet)]">
                    {category.name}
                  </p>
                )}
                {game && (
                  <Link
                    to={`/juego/${game.slug}`}
                    className="rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-soft)] transition-colors hover:border-[var(--vice-yellow)] hover:text-[var(--vice-text)]"
                  >
                    {t.products.moreFromGame(game.name)}
                  </Link>
                )}
              </div>

              <h1 className="vice-display text-2xl font-extrabold leading-tight text-[var(--vice-text)] sm:text-3xl">
                {product.name}
              </h1>

              <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-base">
                {rawProduct.shortDescription || product.description}
              </p>

              {rawProduct.tags && rawProduct.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {rawProduct.tags.slice(0, 6).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-[7px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 py-1 text-[11px] font-bold text-[var(--vice-text-soft)]"
                    >
                      <Tag className="h-3 w-3 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              )}

              {rawProduct.fullDescription &&
                rawProduct.fullDescription.trim() !==
                  (rawProduct.shortDescription || product.description).trim() && (
                  <div className="rounded-[14px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface-subtle)] p-4">
                    <h2 className="mb-1.5 text-xs font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                      {t.products.fullDescriptionHeading}
                    </h2>
                    <p className="whitespace-pre-line text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                      {rawProduct.fullDescription}
                    </p>
                  </div>
                )}
            </div>

            <dl className="grid grid-cols-1 gap-3.5 border-t border-[var(--vice-border-subtle)] pt-5 sm:grid-cols-2">
              <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
                  <Globe className="h-3.5 w-3.5 text-[var(--vice-sky)]" aria-hidden="true" />
                  <span>{t.products.compatibleRegionLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-extrabold text-[var(--vice-text)]">
                  {product.region}
                </dd>
              </div>

              <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
                  <Monitor
                    className="h-3.5 w-3.5 text-[var(--vice-text-accent-violet)]"
                    aria-hidden="true"
                  />
                  <span>{t.common.platformsLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-extrabold text-[var(--vice-text)]">
                  {product.platforms.map((p) => localizePlatform(p, language)).join(' · ')}
                </dd>
              </div>

              <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 sm:col-span-2">
                <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
                  {isAutomatic ? (
                    <Zap className="h-3.5 w-3.5 text-[var(--vice-orange)]" aria-hidden="true" />
                  ) : (
                    <Clock
                      className="h-3.5 w-3.5 text-[var(--vice-text-accent-violet)]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{t.products.deliveryTermLabel}</span>
                </dt>
                <dd className="mt-1 text-sm font-bold text-[var(--vice-text)]">
                  {effectiveDeliveryText}
                </dd>
                <dd className="mt-1 text-xs font-medium text-[var(--vice-text-soft)]">
                  {product.compatibilityNote}
                </dd>
              </div>
            </dl>

            {/* Restricciones visibles antes de comprar */}
            <div className="flex items-start gap-3 rounded-[14px] border border-[rgba(242,107,46,0.34)] bg-[var(--vice-orange-tint)] p-4">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vice-orange)]"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2 className="text-xs font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text)]">
                  {t.products.beforeBuyingTitle}
                </h2>
                <p className="text-xs font-semibold leading-relaxed text-[var(--vice-text-soft)]">
                  {product.restrictions}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Columna derecha: módulo de compra interactivo sticky */}
        <aside className="lg:sticky lg:top-24 lg:col-span-5">
          <Card tone="paper" variant="elevated" padding="lg" className="space-y-6">
            {/* Precio dinámico de la variante seleccionada */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--vice-border-subtle)] pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                  {selectedVariant ? selectedVariant.name : t.products.priceInArsLabel}
                </p>
                <p
                  data-testid="pdp-selected-price"
                  className="vice-tabular mt-1 text-3xl font-extrabold leading-none text-[var(--vice-text)] sm:text-4xl"
                >
                  {selectedVariant
                    ? formatArs(selectedVariant.priceArs, language)
                    : t.common.priceTbd}{' '}
                  <span className="text-base font-bold text-[var(--vice-text-muted)]">
                    {t.common.arsCode}
                  </span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Badge variant={isAutomatic ? 'automatic' : 'manual'} />
                <span
                  data-testid="pdp-availability-badge"
                  className={`rounded-[7px] px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-[0.06em] ${
                    effectiveAvailability === 'AVAILABLE'
                      ? 'bg-[var(--vice-success-tint)] text-[var(--vice-success)]'
                      : 'bg-[var(--vice-orange-tint)] text-[var(--vice-orange)]'
                  }`}
                >
                  {effectiveAvailability === 'AVAILABLE'
                    ? t.products.availabilityAvailable
                    : effectiveAvailability === 'OUT_OF_STOCK'
                      ? t.products.availabilityOutOfStock
                      : t.products.availabilityComingSoon}
                </span>
              </div>
            </div>

            {/* Selector de variantes */}
            {activeVariants.length > 0 && (
              <fieldset className="space-y-2.5">
                <legend className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--vice-text-muted)]">
                  {t.products.chooseVariantLegend(activeVariants.length)}
                </legend>
                <div className="grid grid-cols-1 gap-2.5">
                  {activeVariants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    const variantDelivery =
                      variant.deliveryTypeOverride ?? product.deliveryType;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setRecentlyAdded(false);
                        }}
                        aria-pressed={isSelected}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border px-4 py-3.5 text-left transition-[border-color,background-color,box-shadow] duration-150 ${
                          isSelected
                            ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow-tint)] shadow-[var(--vice-shadow-xs)]'
                            : 'border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] hover:border-[var(--vice-border-strong)]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              isSelected
                                ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[#141B34]'
                                : 'border-[var(--vice-border-strong)] bg-transparent'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-extrabold text-[var(--vice-text)]">
                              {variant.name}
                            </span>
                            {variant.deliveryTypeOverride && (
                              <span className="block text-[10.5px] font-bold text-[var(--vice-text-muted)]">
                                {variantDelivery === 'AUTOMATIC'
                                  ? t.common.automaticShort
                                  : t.common.manualShort}
                              </span>
                            )}
                          </span>
                        </span>
                        <span className="vice-tabular shrink-0 text-sm font-extrabold text-[var(--vice-text)]">
                          {formatArs(variant.priceArs, language)} {t.common.arsCode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* Cantidad + total calculado */}
            <div className="flex items-center justify-between gap-4 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-4 py-3.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                  {t.products.quantityLabel}
                </p>
                {quantity > 1 && (
                  <p className="vice-tabular text-xs font-bold text-[var(--vice-text-soft)]">
                    {t.products.totalLabel}: {formatArs(totalArs, language)} {t.common.arsCode}
                  </p>
                )}
              </div>

              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || !isPurchasable}
                  aria-label={t.products.decreaseQtyAria}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text)] transition-colors hover:border-[var(--vice-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="pdp-quantity-value"
                  className="vice-tabular min-w-[28px] text-center text-base font-extrabold text-[var(--vice-text)]"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(MAX_CART_ITEM_QUANTITY, q + 1))
                  }
                  disabled={quantity >= MAX_CART_ITEM_QUANTITY || !isPurchasable}
                  aria-label={t.products.increaseQtyAria}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text)] transition-colors hover:border-[var(--vice-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Acción principal: Agregar al carrito */}
            <div className="space-y-3">
              <Button
                variant="yellow"
                size="lg"
                fullWidth
                disabled={!isPurchasable}
                onClick={handleAddToCart}
                data-testid="pdp-add-to-cart"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isPurchasable
                    ? t.products.addToCartButton(formatArs(totalArs, language))
                    : t.products.unavailableCta}
                </span>
              </Button>

              {recentlyAdded && (
                <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[rgba(52,211,153,0.3)] bg-[var(--vice-success-tint)] px-4 py-3 text-xs font-bold text-[var(--vice-text)]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-4 w-4 text-[var(--vice-success)]"
                      aria-hidden="true"
                    />
                    <span>{t.products.addedInlineLabel}</span>
                  </span>
                  <Link
                    to="/carrito"
                    className="inline-flex items-center gap-1 font-extrabold text-[var(--vice-text)] underline underline-offset-4"
                  >
                    <span>{t.products.viewCartLink}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>

            {/* Garantías directas, aviso ARS y estado de pagos */}
            <div className="space-y-2.5 border-t border-[var(--vice-border-subtle)] pt-4 text-xs">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-violet)]"
                  aria-hidden="true"
                />
                <p className="font-semibold text-[var(--vice-text-soft)]">
                  {t.products.directOpNotice}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <CreditCard
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-sky)]"
                  aria-hidden="true"
                />
                <div className="space-y-1">
                  <p className="font-medium text-[var(--vice-text-muted)]">
                    {t.products.checkoutProPendingNotice}
                  </p>
                  <p
                    data-testid="pdp-ars-notice"
                    className="font-bold text-[var(--vice-text-soft)]"
                  >
                    {t.common.arsOnlyNotice}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </aside>
      </div>

      {/* Proceso transparente de compra en 3 pasos */}
      <section className="vice-panel-elevated rounded-[22px] p-6 sm:p-8">
        <h2 className="vice-display mb-5 text-xl font-extrabold text-[var(--vice-text)]">
          {t.products.howItWorksHeading}
        </h2>
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {t.products.steps(isAutomatic).map((item) => (
            <li
              key={item.step}
              className="rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4"
            >
              <span className="vice-tabular inline-block rounded-[7px] bg-[var(--vice-yellow)] px-2.5 py-0.5 text-[11px] font-extrabold text-[#141B34]">
                {item.step}
              </span>
              <h3 className="mt-2.5 text-sm font-extrabold text-[var(--vice-text)]">
                {item.title}
              </h3>
              <p className="mt-1 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {item.text}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Productos relacionados */}
      {relatedProducts.length > 0 && (
        <section aria-labelledby="related-products-heading" className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <h2
              id="related-products-heading"
              className="vice-font-comic text-[2rem] text-[var(--vice-text)] sm:text-[2.5rem]"
            >
              {t.products.relatedHeading}
            </h2>
            <Link
              to="/catalogo"
              className="text-xs font-bold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline sm:text-sm"
            >
              {t.products.viewAllCatalogLink}
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((rel) => (
              <ProductGridCard
                key={rel.id}
                product={rel}
                game={catalogService.getGameBySlug(rel.gameSlug)}
                category={catalogService.getCategoryById(rel.categoryId)}
                lowestPriceArs={catalogService.getLowestPriceArs(rel)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Barra móvil sticky de compra (< lg) */}
      {selectedVariant && (
        <div
          data-testid="pdp-mobile-sticky-bar"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--vice-border)] bg-[var(--vice-surface-glass)] px-4 py-2.5 shadow-[0_-8px_24px_rgba(20,27,52,0.12)] backdrop-blur-md lg:hidden"
        >
          <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--vice-text-muted)]">
                {selectedVariant.name}
                {quantity > 1 ? ` · ×${quantity}` : ''}
              </p>
              <p className="vice-tabular text-lg font-extrabold leading-tight text-[var(--vice-text)]">
                {formatArs(totalArs, language)}{' '}
                <span className="text-xs font-bold text-[var(--vice-text-muted)]">
                  {t.common.arsCode}
                </span>
              </p>
            </div>
            <Button
              type="button"
              variant="yellow"
              size="sm"
              disabled={!isPurchasable}
              onClick={handleAddToCart}
              data-testid="pdp-mobile-sticky-add"
              className="shrink-0"
            >
              {recentlyAdded ? (
                <>
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.products.mobileStickyAdded}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isPurchasable
                      ? t.products.mobileStickyAdd
                      : t.products.unavailableCta}
                  </span>
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
