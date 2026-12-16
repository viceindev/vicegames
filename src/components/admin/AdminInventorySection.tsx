import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '../../i18n';
import type { CatalogAdminSnapshot } from '../../types/admin';
import type { DeliveryType, Product, ProductAvailability } from '../../types/catalog';
import { formatArs } from '../../utils/format';

export interface AdminInventorySectionProps {
  snapshot: CatalogAdminSnapshot;
  onUpdateInventory: (
    productId: string,
    patch: {
      availability?: ProductAvailability;
      deliveryType?: DeliveryType;
      estimatedDeliveryText?: string;
    },
  ) => void;
}

export function AdminInventorySection({
  snapshot,
  onUpdateInventory,
}: AdminInventorySectionProps) {
  const { language, t } = useTranslation();
  const [savedId, setSavedId] = useState<string | null>(null);

  const handleChange = (
    product: Product,
    patch: {
      availability?: ProductAvailability;
      deliveryType?: DeliveryType;
      estimatedDeliveryText?: string;
    },
  ) => {
    onUpdateInventory(product.id, patch);
    setSavedId(product.id);
    window.setTimeout(() => {
      setSavedId((prev) => (prev === product.id ? null : prev));
    }, 1800);
  };

  return (
    <div className="space-y-6" data-testid="admin-inventory-section">
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
          {t.admin.inventory.eyebrow}
        </p>
        <h1 className="vice-display text-2xl font-extrabold text-[var(--vice-text)] sm:text-3xl">
          {t.admin.inventory.heading}
        </h1>
        <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
          {t.admin.inventory.subtitle}
        </p>
      </div>

      <div className="space-y-3">
        {snapshot.products.map((product) => {
          const minPrice =
            product.variants.length > 0
              ? Math.min(...product.variants.map((v) => v.priceArs))
              : 0;
          return (
            <div
              key={product.id}
              data-testid={`admin-inventory-row-${product.slug}`}
              className="grid grid-cols-1 gap-3 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-4 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-0.5 lg:col-span-4">
                <p className="text-sm font-extrabold text-[var(--vice-text)]">
                  {product.name}
                </p>
                <p className="vice-tabular text-xs font-semibold text-[var(--vice-text-muted)]">
                  {product.variants.length} var. ·{' '}
                  {minPrice > 0 ? `${formatArs(minPrice, language)} ARS` : '—'}
                </p>
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-[0.06em] text-[var(--vice-text-muted)]">
                  {t.admin.inventory.colAvailability}
                </label>
                <select
                  aria-label={`${t.admin.inventory.colAvailability}: ${product.name}`}
                  data-testid={`admin-inv-availability-${product.slug}`}
                  value={product.availability}
                  onChange={(e) =>
                    handleChange(product, {
                      availability: e.target.value as ProductAvailability,
                    })
                  }
                  className="vice-select min-h-[38px] text-xs font-bold"
                >
                  <option value="AVAILABLE">{t.admin.availabilityLabels.AVAILABLE}</option>
                  <option value="OUT_OF_STOCK">
                    {t.admin.availabilityLabels.OUT_OF_STOCK}
                  </option>
                  <option value="COMING_SOON">
                    {t.admin.availabilityLabels.COMING_SOON}
                  </option>
                </select>
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1 block text-[10px] font-extrabold uppercase tracking-[0.06em] text-[var(--vice-text-muted)]">
                  {t.admin.inventory.colDelivery}
                </label>
                <select
                  aria-label={`${t.admin.inventory.colDelivery}: ${product.name}`}
                  data-testid={`admin-inv-delivery-${product.slug}`}
                  value={product.deliveryType}
                  onChange={(e) =>
                    handleChange(product, {
                      deliveryType: e.target.value as DeliveryType,
                    })
                  }
                  className="vice-select min-h-[38px] text-xs font-bold"
                >
                  <option value="AUTOMATIC">{t.common.automaticLabel}</option>
                  <option value="MANUAL">{t.common.manualLabel}</option>
                </select>
              </div>

              <div className="flex items-center justify-end lg:col-span-2">
                {savedId === product.id && (
                  <span className="inline-flex items-center gap-1 rounded-[8px] bg-[var(--vice-success-tint)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--vice-success)]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.admin.inventory.savedNotice}</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
