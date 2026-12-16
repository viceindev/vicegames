import { ArrowRight } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import type { Category, Product } from '../../types/catalog';
import { resolveCommercialVerticalTiles } from '../../utils/catalogPresentation';

export interface ActiveCatalogCategory {
  key: string;
  slug: string;
  name: string;
  productCount: number;
}

/**
 * Conservado como selector de compatibilidad para integraciones que consultan categorías por producto.
 */
export function resolveActiveCatalogCategories(
  products: Product[],
  getCategoryById: (categoryId: string) => Category | undefined,
): ActiveCatalogCategory[] {
  const map = new Map<string, ActiveCatalogCategory>();

  for (const product of products) {
    if (!product.isActive) continue;
    const category = getCategoryById(product.categoryId);
    if (!category || !category.isActive) continue;

    const normalizedKey = category.name.trim().toLowerCase();
    if (!normalizedKey) continue;

    const existing = map.get(normalizedKey);
    if (existing) {
      existing.productCount += 1;
    } else {
      map.set(normalizedKey, {
        key: normalizedKey,
        slug: category.slug,
        name: category.name.trim(),
        productCount: 1,
      });
    }
  }

  return Array.from(map.values());
}

export function CategoriesStrip() {
  useCatalogSnapshot();
  const { language, t } = useTranslation();
  const products = catalogService.getProducts();
  const categories = catalogService.getAllCategories();
  const verticals = resolveCommercialVerticalTiles(products, categories, language);

  if (verticals.length === 0) {
    return null;
  }

  return (
    <section
      aria-label={t.home.categoriesAria}
      className="border-y border-[var(--vice-border-hairline)] bg-[var(--vice-surface)]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 overflow-x-auto py-3.5">
          <ul className="flex min-w-max items-center gap-6 sm:gap-8">
            {verticals.map((tile) => (
              <li key={tile.id}>
                <Link
                  to={tile.to}
                  className="group inline-flex items-baseline gap-2 whitespace-nowrap text-sm font-bold text-[var(--vice-text-soft)] transition-colors hover:text-[var(--vice-text)]"
                >
                  <span className="underline-offset-4 group-hover:underline">
                    {tile.label}
                  </span>
                  <span className="vice-tabular text-[11px] font-semibold text-[var(--vice-text-muted)]">
                    {tile.subtitle}
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to="/catalogo"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-extrabold text-[var(--vice-text)] underline-offset-4 hover:underline"
          >
            <span>{t.home.categoriesAllTitle}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
