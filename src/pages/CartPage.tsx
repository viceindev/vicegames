import {
  ArrowRight,
  Clock,
  CreditCard,
  Gift,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Zap,
} from 'lucide-react';
import { useEffect } from 'react';
import { ProductEditorialPass } from '../components/catalog/ProductEditorialPass';
import { Badge, Breadcrumb, Button, Card, getButtonClasses } from '../components/ui';
import { useCart } from '../context/CartContext';
import { localizeProduct, useTranslation } from '../i18n';
import { Link } from '../router';
import { catalogService } from '../services/catalogService';
import { MAX_CART_ITEM_QUANTITY } from '../utils/cartLogic';
import { formatArs } from '../utils/format';

export function CartPage() {
  const { language, t } = useTranslation();
  const {
    items,
    totalQuantity,
    subtotalArs,
    deliverySummary,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    document.title = t.cart.documentTitle;
  }, [t.cart.documentTitle]);

  return (
    <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
      {/* Cabecera atmosférica */}
      <section className="relative overflow-hidden border-b border-[var(--vice-border)] bg-[var(--vice-bg-alt)]">
        <div className="relative z-10 mx-auto max-w-[1280px] space-y-5 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <Breadcrumb
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.navigation.cart },
            ]}
          />

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="vice-editorial-rule">
              <h1 className="vice-font-comic text-[2.45rem] text-[var(--vice-text)] sm:text-[3.15rem]">
                {t.cart.heading}
              </h1>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-4 py-2 text-xs font-bold text-[var(--vice-text-soft)] transition-colors hover:border-[var(--vice-error)] hover:bg-[var(--vice-error-tint)] hover:text-[var(--vice-error)]"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.cart.clearCartButton}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div
          role="note"
          data-testid="cart-ars-notice"
          className="flex items-start gap-2.5 rounded-[14px] border border-[rgba(247,201,72,0.42)] bg-[var(--vice-yellow-tint)] px-4 py-3 text-xs font-semibold text-[var(--vice-text)]"
        >
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-gold)]"
            aria-hidden="true"
          />
          <p>{t.common.arsOnlyNotice}</p>
        </div>

        {items.length === 0 ? (
          <Card
            tone="paper"
            variant="elevated"
            padding="lg"
            className="mx-auto max-w-2xl space-y-5 text-center"
          >
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-[16px] bg-[var(--vice-yellow-tint)] text-[var(--vice-text-accent-gold)]">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </span>

            <div className="space-y-2">
              <h2 className="vice-display text-2xl font-extrabold text-[var(--vice-text)]">
                {t.cart.emptyTitle}
              </h2>
              <p className="mx-auto max-w-md text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {t.cart.emptyDescription}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link to="/catalogo" className={getButtonClasses({ variant: 'yellow' })}>
                <span>{t.common.exploreCatalog}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link to="/gift-cards" className={getButtonClasses({ variant: 'outline' })}>
                <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.common.viewGiftCards}</span>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            {/* Lista de productos del carrito */}
            <section aria-label={t.cart.itemsSectionAria} className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const localizedProduct = localizeProduct(item.product, language);
                const localizedVariant =
                  localizedProduct.variants.find((v) => v.id === item.variant.id) ??
                  item.variant;
                const game = catalogService.getGameBySlug(item.product.gameSlug);
                const isAutomatic = item.product.deliveryType === 'AUTOMATIC';

                return (
                  <Card
                    key={item.key}
                    tone="paper"
                    padding="md"
                    className="flex flex-col gap-4 sm:flex-row sm:items-center"
                  >
                    <Link
                      to={`/producto/${item.product.slug}`}
                      className="h-24 w-full shrink-0 overflow-hidden rounded-[12px] sm:h-24 sm:w-28"
                    >
                      <ProductEditorialPass
                        product={item.product}
                        game={game}
                        gameSlug={item.product.gameSlug}
                        gameName={game?.name ?? t.common.brandName}
                        productName={localizedProduct.name}
                        region={localizedProduct.region}
                        deliveryType={item.product.deliveryType}
                        size="compact"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {game && (
                          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--vice-text-accent-violet)]">
                            {game.name}
                          </span>
                        )}
                        <Badge variant={isAutomatic ? 'automatic' : 'manual'}>
                          {isAutomatic ? t.common.automaticShort : t.common.manualShort}
                        </Badge>
                      </div>

                      <div>
                        <Link
                          to={`/producto/${item.product.slug}`}
                          className="vice-display text-base font-extrabold text-[var(--vice-text)] hover:text-[var(--vice-text-accent-gold)] sm:text-lg"
                        >
                          {localizedProduct.name}
                        </Link>
                        <p className="text-xs font-semibold text-[var(--vice-text-muted)]">
                          {t.cart.variantPrefix} {localizedVariant.name} · {localizedProduct.region}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.variant.id,
                                item.quantity - 1,
                              )
                            }
                            aria-label={t.cart.decreaseAria(localizedVariant.name)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] transition-colors hover:border-[var(--vice-border-strong)]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="vice-tabular min-w-[24px] text-center text-sm font-extrabold text-[var(--vice-text)]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.variant.id,
                                item.quantity + 1,
                              )
                            }
                            disabled={item.quantity >= MAX_CART_ITEM_QUANTITY}
                            aria-label={t.cart.increaseAria(localizedVariant.name)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text)] transition-colors hover:border-[var(--vice-border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeItem(item.product.id, item.variant.id)}
                            aria-label={t.cart.removeAria(
                              localizedProduct.name,
                              localizedVariant.name,
                            )}
                            className="ml-2 inline-flex cursor-pointer items-center gap-1 rounded-[9px] px-2.5 py-1 text-xs font-bold text-[var(--vice-text-muted)] transition-colors hover:bg-[var(--vice-error-tint)] hover:text-[var(--vice-error)]"
                          >
                            <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{t.cart.removeButton}</span>
                          </button>
                        </div>

                        <div className="text-right">
                          {item.quantity > 1 && (
                            <p className="vice-tabular text-[11px] font-semibold text-[var(--vice-text-muted)]">
                              {formatArs(item.unitPriceArs, language)} {t.common.arsCode}{' '}
                              {t.cart.eachSuffix}
                            </p>
                          )}
                          <p className="vice-tabular text-lg font-extrabold text-[var(--vice-text)]">
                            {formatArs(item.lineTotalArs, language)}{' '}
                            <span className="text-xs font-bold text-[var(--vice-text-muted)]">
                              {t.common.arsCode}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </section>

            {/* Resumen de pedido sticky */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <Card tone="paper" variant="elevated" padding="lg" className="space-y-5">
                <h2 className="vice-display text-xl font-extrabold text-[var(--vice-text)]">
                  {t.cart.summaryHeading}
                </h2>

                <dl className="space-y-2.5 border-y border-[var(--vice-border-subtle)] py-4 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="font-semibold text-[var(--vice-text-soft)]">
                      {t.cart.productsRow(totalQuantity)}
                    </dt>
                    <dd className="vice-tabular font-bold text-[var(--vice-text)]">
                      {formatArs(subtotalArs, language)} {t.common.arsCode}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between">
                    <dt className="font-semibold text-[var(--vice-text-soft)]">
                      {t.cart.digitalDeliveryRow}
                    </dt>
                    <dd className="font-bold text-[var(--vice-text)]">
                      {t.cart.digitalDeliveryFree}
                    </dd>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-[var(--vice-border-subtle)] pt-3">
                    <dt className="text-base font-extrabold text-[var(--vice-text)]">
                      {t.cart.estimatedTotalRow}
                    </dt>
                    <dd
                      data-testid="cart-subtotal-ars"
                      className="vice-tabular text-2xl font-extrabold text-[var(--vice-text)]"
                    >
                      {formatArs(subtotalArs, language)}{' '}
                      <span className="text-xs font-bold text-[var(--vice-text-muted)]">
                        {t.common.arsCode}
                      </span>
                    </dd>
                  </div>
                </dl>

                {/* Resumen de modalidad de entrega */}
                <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 text-xs">
                  <div className="flex items-center gap-2 font-extrabold text-[var(--vice-text)]">
                    {deliverySummary === 'MANUAL' ? (
                      <Clock
                        className="h-4 w-4 text-[var(--vice-text-accent-violet)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Zap className="h-4 w-4 text-[var(--vice-orange)]" aria-hidden="true" />
                    )}
                    <span>
                      {deliverySummary === 'AUTOMATIC'
                        ? t.cart.deliveryAutoTitle
                        : deliverySummary === 'MANUAL'
                          ? t.cart.deliveryManualTitle
                          : t.cart.deliveryMixedTitle}
                    </span>
                  </div>
                  <p className="mt-1 font-medium leading-relaxed text-[var(--vice-text-soft)]">
                    {deliverySummary === 'AUTOMATIC'
                      ? t.cart.deliveryAutoDesc
                      : deliverySummary === 'MANUAL'
                        ? t.cart.deliveryManualDesc
                        : t.cart.deliveryMixedDesc}
                  </p>
                </div>

                {/* Estado transparente de Checkout Pro */}
                <div className="space-y-3">
                  <Button
                    variant="yellow"
                    size="md"
                    fullWidth
                    disabled
                    className="whitespace-normal text-center"
                  >
                    <CreditCard className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t.cart.paymentDisabledButton}</span>
                  </Button>

                  <div className="flex items-start gap-2.5 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-sky-tint)] p-3.5 text-xs">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-sky)]"
                      aria-hidden="true"
                    />
                    <p className="font-medium leading-relaxed text-[var(--vice-text-soft)]">
                      {t.cart.checkoutProNoticeLead}{' '}
                      <strong className="text-[var(--vice-text)]">
                        {t.cart.checkoutProNoticeBrand}
                      </strong>{' '}
                      {t.cart.checkoutProNoticeTail}
                    </p>
                  </div>

                  <Link
                    to="/catalogo"
                    className={getButtonClasses({
                      variant: 'outline',
                      fullWidth: true,
                    })}
                  >
                    <span>{t.cart.continueShopping}</span>
                  </Link>
                </div>

                <div className="flex items-center gap-2 border-t border-[var(--vice-border-subtle)] pt-3 text-xs font-semibold text-[var(--vice-text-muted)]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[var(--vice-text-accent-violet)]"
                    aria-hidden="true"
                  />
                  <span>{t.cart.directSaleFooter}</span>
                </div>
              </Card>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
