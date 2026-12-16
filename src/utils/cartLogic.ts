import type { DeliveryType, Product, Variant } from '../types/catalog';

/**
 * Persistencia mínima en cliente: solo identificadores y cantidad.
 * Nunca se almacenan precios, descuentos, PII ni tokens de pago en localStorage.
 */
export interface StoredCartEntry {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface ResolvedCartItem {
  key: string;
  product: Product;
  variant: Variant;
  quantity: number;
  unitPriceArs: number;
  lineTotalArs: number;
}

export interface CartSnapshot {
  items: ResolvedCartItem[];
  totalQuantity: number;
  subtotalArs: number;
  hasAutomatic: boolean;
  hasManual: boolean;
  deliverySummary: 'EMPTY' | DeliveryType | 'MIXED';
}

export const MAX_CART_ITEM_QUANTITY = 10;

export function clampCartQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  const rounded = Math.floor(quantity);
  if (rounded < 1) return 0;
  return Math.min(rounded, MAX_CART_ITEM_QUANTITY);
}

export function addCartEntry(
  entries: readonly StoredCartEntry[],
  productId: string,
  variantId: string,
  quantityToAdd = 1,
): StoredCartEntry[] {
  const safeAdd = clampCartQuantity(quantityToAdd);
  if (!productId || !variantId || safeAdd <= 0) {
    return [...entries];
  }

  const index = entries.findIndex(
    (item) => item.productId === productId && item.variantId === variantId,
  );

  if (index === -1) {
    return [...entries, { productId, variantId, quantity: safeAdd }];
  }

  return entries.map((item, idx) =>
    idx === index
      ? {
          ...item,
          quantity: Math.min(item.quantity + safeAdd, MAX_CART_ITEM_QUANTITY),
        }
      : item,
  );
}

export function updateCartEntryQuantity(
  entries: readonly StoredCartEntry[],
  productId: string,
  variantId: string,
  nextQuantity: number,
): StoredCartEntry[] {
  const safeQuantity = clampCartQuantity(nextQuantity);
  if (safeQuantity <= 0) {
    return removeCartEntry(entries, productId, variantId);
  }

  return entries.map((item) =>
    item.productId === productId && item.variantId === variantId
      ? { ...item, quantity: safeQuantity }
      : item,
  );
}

export function removeCartEntry(
  entries: readonly StoredCartEntry[],
  productId: string,
  variantId: string,
): StoredCartEntry[] {
  return entries.filter(
    (item) => !(item.productId === productId && item.variantId === variantId),
  );
}

export function sanitizeStoredCartEntries(raw: unknown): StoredCartEntry[] {
  if (!Array.isArray(raw)) return [];
  const deduped = new Map<string, StoredCartEntry>();

  for (const candidate of raw) {
    if (!candidate || typeof candidate !== 'object') continue;
    const record = candidate as Record<string, unknown>;
    const productId = typeof record.productId === 'string' ? record.productId.trim() : '';
    const variantId = typeof record.variantId === 'string' ? record.variantId.trim() : '';
    const quantity =
      typeof record.quantity === 'number' ? clampCartQuantity(record.quantity) : 0;

    if (!productId || !variantId || quantity <= 0) continue;

    const key = `${productId}::${variantId}`;
    const existing = deduped.get(key);
    deduped.set(key, {
      productId,
      variantId,
      quantity: existing
        ? Math.min(existing.quantity + quantity, MAX_CART_ITEM_QUANTITY)
        : quantity,
    });
  }

  return Array.from(deduped.values());
}

/**
 * Resuelve las entradas del carrito contra la fuente autoritativa de catálogo
 * para calcular importes en ARS y modalidad de entrega.
 */
export function resolveCartSnapshot(
  entries: readonly StoredCartEntry[],
  getProductById: (id: string) => Product | undefined,
): CartSnapshot {
  const items: ResolvedCartItem[] = [];

  for (const entry of entries) {
    const product = getProductById(entry.productId);
    if (!product || !product.isActive) continue;

    const variant = product.variants.find(
      (candidate) => candidate.isActive && candidate.id === entry.variantId,
    );
    if (!variant || !Number.isFinite(variant.priceArs) || variant.priceArs <= 0) {
      continue;
    }

    const quantity = clampCartQuantity(entry.quantity);
    if (quantity <= 0) continue;

    items.push({
      key: `${product.id}::${variant.id}`,
      product,
      variant,
      quantity,
      unitPriceArs: variant.priceArs,
      lineTotalArs: variant.priceArs * quantity,
    });
  }

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalArs = items.reduce((sum, item) => sum + item.lineTotalArs, 0);
  const hasAutomatic = items.some((item) => item.product.deliveryType === 'AUTOMATIC');
  const hasManual = items.some((item) => item.product.deliveryType === 'MANUAL');

  const deliverySummary: CartSnapshot['deliverySummary'] =
    items.length === 0
      ? 'EMPTY'
      : hasAutomatic && hasManual
        ? 'MIXED'
        : hasAutomatic
          ? 'AUTOMATIC'
          : 'MANUAL';

  return {
    items,
    totalQuantity,
    subtotalArs,
    hasAutomatic,
    hasManual,
    deliverySummary,
  };
}
