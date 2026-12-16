import {
  DEMO_CATEGORIES,
  DEMO_GAMES,
  DEMO_GIFT_CARD_BRANDS,
  DEMO_PRODUCTS,
} from '../data/demo/catalogDemo';
import type {
  AdminCategoryUpsertInput,
  AdminDashboardMetrics,
  AdminProductUpsertInput,
  AdminUniversePatchInput,
  CatalogAdminRepository,
  CatalogAdminSnapshot,
} from '../types/admin';
import type {
  Category,
  DeliveryType,
  Game,
  Product,
  ProductAvailability,
  ProductPublicationStatus,
  Variant,
} from '../types/catalog';
import {
  slugifyTitle,
  validateAdminCategoryInput,
  validateAdminProductInput,
} from './adminValidation';

export const ADMIN_CATALOG_STORAGE_KEY = 'vice_admin_catalog_v1';

interface StoredAdminPayload {
  version: 1;
  updatedAt: string;
  games: Game[];
  categories: Category[];
  products: Product[];
}

function cloneCategory(category: Category, index: number): Category {
  const gameIds =
    category.gameIds && category.gameIds.length > 0
      ? [...category.gameIds]
      : category.gameId
        ? [category.gameId]
        : [];
  return {
    ...category,
    gameIds,
    sortOrder: category.sortOrder ?? (index + 1) * 10,
  };
}

function cloneGame(game: Game): Game {
  return {
    ...game,
    platforms: [...game.platforms],
    visualSpec: { ...game.visualSpec },
    supportedProductKinds: game.supportedProductKinds
      ? [...game.supportedProductKinds]
      : undefined,
  };
}

function cloneProduct(product: Product): Product {
  return {
    ...product,
    platforms: [...product.platforms],
    galleryImages: product.galleryImages ? [...product.galleryImages] : undefined,
    tags: product.tags ? [...product.tags] : undefined,
    publicationStatus:
      product.publicationStatus ?? (product.isActive ? 'PUBLISHED' : 'PAUSED'),
    variants: product.variants.map((v) => ({ ...v })),
  };
}

export function createBaselineSnapshot(): CatalogAdminSnapshot {
  return {
    games: DEMO_GAMES.map(cloneGame),
    categories: DEMO_CATEGORIES.map((c, idx) => cloneCategory(c, idx)),
    products: DEMO_PRODUCTS.map(cloneProduct),
    giftCardBrands: DEMO_GIFT_CARD_BRANDS.map((b) => ({ ...b })),
    updatedAt: '2026-12-15T00:00:00.000Z',
    isCustomized: false,
  };
}

export function getEffectivePublicationStatus(
  product: Pick<Product, 'publicationStatus' | 'isActive'>,
): ProductPublicationStatus {
  if (product.publicationStatus) return product.publicationStatus;
  return product.isActive ? 'PUBLISHED' : 'PAUSED';
}

export function computeAdminDashboardMetrics(
  snapshot: Pick<CatalogAdminSnapshot, 'games' | 'categories' | 'products'>,
): AdminDashboardMetrics {
  let publishedProducts = 0;
  let draftProducts = 0;
  let pausedProducts = 0;
  let archivedProducts = 0;
  let outOfStockProducts = 0;
  let productsWithoutImage = 0;
  let productsWithoutValidPrice = 0;

  for (const product of snapshot.products) {
    const status = getEffectivePublicationStatus(product);
    if (status === 'PUBLISHED') publishedProducts += 1;
    else if (status === 'DRAFT') draftProducts += 1;
    else if (status === 'PAUSED') pausedProducts += 1;
    else if (status === 'ARCHIVED') archivedProducts += 1;

    if (product.availability !== 'AVAILABLE') {
      outOfStockProducts += 1;
    }

    const hasImage = Boolean(
      product.primaryImageUrl?.trim() ||
        (product.galleryImages && product.galleryImages.some((u) => u.trim().length > 0)),
    );
    if (!hasImage) {
      productsWithoutImage += 1;
    }

    const hasValidPrice = product.variants.some(
      (v) => v.isActive && Number.isInteger(v.priceArs) && v.priceArs > 0,
    );
    if (!hasValidPrice) {
      productsWithoutValidPrice += 1;
    }
  }

  return {
    totalProducts: snapshot.products.length,
    publishedProducts,
    draftProducts,
    pausedProducts,
    archivedProducts,
    outOfStockProducts,
    totalCategories: snapshot.categories.length,
    activeCategories: snapshot.categories.filter((c) => c.isActive).length,
    totalGames: snapshot.games.length,
    activeGames: snapshot.games.filter(
      (g) =>
        g.isActive &&
        snapshot.products.some(
          (p) =>
            p.gameSlug === g.slug &&
            p.isActive &&
            getEffectivePublicationStatus(p) === 'PUBLISHED',
        ),
    ).length,
    productsWithoutImage,
    productsWithoutValidPrice,
  };
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getBrowserStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function loadFromStorage(storage: StorageLike | null): CatalogAdminSnapshot {
  const baseline = createBaselineSnapshot();
  if (!storage) return baseline;

  try {
    const raw = storage.getItem(ADMIN_CATALOG_STORAGE_KEY);
    if (!raw) return baseline;

    const parsed = JSON.parse(raw) as Partial<StoredAdminPayload>;
    if (
      parsed.version !== 1 ||
      !Array.isArray(parsed.games) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.products)
    ) {
      return baseline;
    }

    return {
      games: parsed.games.map(cloneGame),
      categories: parsed.categories.map((c, idx) => cloneCategory(c, idx)),
      products: parsed.products.map(cloneProduct),
      giftCardBrands: baseline.giftCardBrands,
      updatedAt:
        typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      isCustomized: true,
    };
  } catch {
    return baseline;
  }
}

export function createAdminCatalogRepository(
  storageResolver: () => StorageLike | null = getBrowserStorage,
): CatalogAdminRepository {
  let cachedSnapshot: CatalogAdminSnapshot | null = null;
  const listeners = new Set<() => void>();

  const ensureSnapshot = (): CatalogAdminSnapshot => {
    if (!cachedSnapshot) {
      cachedSnapshot = loadFromStorage(storageResolver());
    }
    return cachedSnapshot;
  };

  const notify = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  const commit = (next: CatalogAdminSnapshot): { ok: boolean; error?: string } => {
    const payload: StoredAdminPayload = {
      version: 1,
      updatedAt: next.updatedAt,
      games: next.games,
      categories: next.categories,
      products: next.products,
    };

    const storage = storageResolver();
    if (storage) {
      try {
        storage.setItem(ADMIN_CATALOG_STORAGE_KEY, JSON.stringify(payload));
      } catch {
        return {
          ok: false,
          error:
            'No se pudo guardar en almacenamiento local (posible límite de cuota por imágenes pesadas). Reducí el peso de las imágenes o restablecé el catálogo demo.',
        };
      }
    }

    cachedSnapshot = next;
    notify();
    return { ok: true };
  };

  return {
    getSnapshot(): CatalogAdminSnapshot {
      return ensureSnapshot();
    },

    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    upsertProduct(input: AdminProductUpsertInput) {
      const current = ensureSnapshot();
      const validation = validateAdminProductInput(
        input,
        current.products,
        current.games,
        current.categories,
      );
      if (!validation.ok) {
        const firstError = Object.values(validation.errors)[0] ?? 'Datos inválidos.';
        return { ok: false, error: firstError };
      }

      const isEdit = Boolean(input.id && current.products.some((p) => p.id === input.id));
      const productId = input.id?.trim() || `prod-admin-${Date.now()}`;
      const normalizedSlug = slugifyTitle(input.slug || input.name);
      const publicationStatus = input.publicationStatus;

      const nextProduct: Product = {
        id: productId,
        categoryId: input.categoryId,
        gameSlug: input.gameSlug,
        giftCardBrandSlug: input.giftCardBrandSlug ?? null,
        slug: normalizedSlug,
        name: input.name.trim(),
        description: input.description.trim(),
        shortDescription: input.shortDescription?.trim() || undefined,
        fullDescription: input.fullDescription?.trim() || undefined,
        productKind: input.productKind,
        badgeCode: input.badgeCode.trim().toUpperCase() || 'VICE',
        unitLabel: input.unitLabel.trim().toUpperCase() || 'PRODUCTO DIGITAL',
        unitQuantityLabel: input.unitQuantityLabel?.trim() || undefined,
        redemptionPlatformNote: input.redemptionPlatformNote?.trim() || undefined,
        region: input.region.trim(),
        regionShort: input.regionShort.trim() || input.region.trim().toUpperCase(),
        platforms: [...input.platforms],
        compatibilityNote: input.compatibilityNote.trim(),
        restrictions: input.restrictions.trim(),
        deliveryType: input.deliveryType,
        estimatedDeliveryText: input.estimatedDeliveryText.trim(),
        currency: 'ARS',
        availability: input.availability,
        publicationStatus,
        primaryImageUrl: input.primaryImageUrl?.trim() || undefined,
        galleryImages: input.galleryImages?.filter((u) => u.trim().length > 0),
        alternativeImageUrl: input.alternativeImageUrl?.trim() || undefined,
        tags: input.tags?.map((t) => t.trim()).filter(Boolean),
        displayOrder: input.displayOrder,
        requiresManualVerification: input.requiresManualVerification,
        isFeatured: input.isFeatured,
        popularityRank: input.popularityRank ?? current.products.length + 1,
        isActive: publicationStatus === 'PUBLISHED',
        variants: input.variants.map((v, idx) => ({
          ...v,
          id: v.id || `${productId}-var-${idx + 1}`,
          productId,
          name: v.name.trim(),
          priceArs: Math.round(v.priceArs),
        })),
      };

      const nextProducts = isEdit
        ? current.products.map((p) => (p.id === productId ? nextProduct : p))
        : [nextProduct, ...current.products];

      const saved = commit({
        ...current,
        products: nextProducts,
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, product: nextProduct };
    },

    duplicateProduct(productId: string) {
      const current = ensureSnapshot();
      const source = current.products.find((p) => p.id === productId);
      if (!source) {
        return { ok: false, error: 'Producto no encontrado.' };
      }

      const suffix = Math.random().toString(36).slice(2, 6);
      const newId = `prod-copy-${Date.now()}-${suffix}`;
      let candidateSlug = `${source.slug}-copia`;
      let counter = 2;
      while (current.products.some((p) => p.slug === candidateSlug)) {
        candidateSlug = `${source.slug}-copia-${counter}`;
        counter += 1;
      }

      const copy: Product = {
        ...cloneProduct(source),
        id: newId,
        slug: candidateSlug,
        name: `${source.name} (Copia)`,
        publicationStatus: 'DRAFT',
        isActive: false,
        isFeatured: false,
        variants: source.variants.map((v, idx) => ({
          ...v,
          id: `${newId}-var-${idx + 1}`,
          productId: newId,
        })),
      };

      const saved = commit({
        ...current,
        products: [copy, ...current.products],
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, product: copy };
    },

    setProductStatus(productId: string, status: ProductPublicationStatus) {
      const current = ensureSnapshot();
      const target = current.products.find((p) => p.id === productId);
      if (!target) {
        return { ok: false, error: 'Producto no encontrado.' };
      }

      const updated: Product = {
        ...target,
        publicationStatus: status,
        isActive: status === 'PUBLISHED',
      };

      const saved = commit({
        ...current,
        products: current.products.map((p) => (p.id === productId ? updated : p)),
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, product: updated };
    },

    upsertCategory(input: AdminCategoryUpsertInput) {
      const current = ensureSnapshot();
      const validation = validateAdminCategoryInput(input, current.categories);
      if (!validation.ok) {
        const firstError = Object.values(validation.errors)[0] ?? 'Categoría inválida.';
        return { ok: false, error: firstError };
      }

      const isEdit = Boolean(input.id && current.categories.some((c) => c.id === input.id));
      const catId = input.id?.trim() || `cat-admin-${Date.now()}`;
      const associatedGameIds =
        input.scope === 'GLOBAL'
          ? []
          : input.gameIds && input.gameIds.length > 0
            ? [...input.gameIds]
            : input.gameId
              ? [input.gameId]
              : [];

      const nextCategory: Category = {
        id: catId,
        scope: input.scope,
        gameId: input.scope === 'GLOBAL' ? null : (associatedGameIds[0] ?? null),
        gameIds: associatedGameIds,
        slug: slugifyTitle(input.slug || input.name),
        name: input.name.trim(),
        nameEn: input.nameEn?.trim() || undefined,
        description: input.description?.trim() || undefined,
        descriptionEn: input.descriptionEn?.trim() || undefined,
        imageUrl: input.imageUrl?.trim() || undefined,
        sortOrder:
          input.sortOrder ??
          (isEdit
            ? current.categories.find((c) => c.id === catId)?.sortOrder
            : (current.categories.length + 1) * 10),
        vertical: input.vertical,
        isActive: input.isActive,
      };

      const nextCategories = isEdit
        ? current.categories.map((c) => (c.id === catId ? nextCategory : c))
        : [...current.categories, nextCategory];

      const saved = commit({
        ...current,
        categories: nextCategories,
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, category: nextCategory };
    },

    toggleCategoryActive(categoryId: string) {
      const current = ensureSnapshot();
      const target = current.categories.find((c) => c.id === categoryId);
      if (!target) {
        return { ok: false, error: 'Categoría no encontrada.' };
      }

      const updated: Category = { ...target, isActive: !target.isActive };
      const saved = commit({
        ...current,
        categories: current.categories.map((c) => (c.id === categoryId ? updated : c)),
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, category: updated };
    },

    reorderCategory(categoryId: string, direction: 'up' | 'down') {
      const current = ensureSnapshot();
      const ordered = [...current.categories].sort(
        (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0),
      );
      const index = ordered.findIndex((c) => c.id === categoryId);
      if (index === -1) return { ok: false, error: 'Categoría no encontrada.' };

      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= ordered.length) {
        return { ok: true };
      }

      const copy = [...ordered];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      const reindexed = copy.map((cat, idx) => ({
        ...cat,
        sortOrder: (idx + 1) * 10,
      }));

      return commit({
        ...current,
        categories: reindexed,
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
    },

    updateUniverse(gameId: string, patch: AdminUniversePatchInput) {
      const current = ensureSnapshot();
      const target = current.games.find((g) => g.id === gameId);
      if (!target) {
        return { ok: false, error: 'Universo no encontrado.' };
      }

      const updated: Game = {
        ...target,
        ...patch,
      };

      const saved = commit({
        ...current,
        games: current.games.map((g) => (g.id === gameId ? updated : g)),
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, game: updated };
    },

    updateInventoryAndDelivery(
      productId: string,
      patch: {
        availability?: ProductAvailability;
        deliveryType?: DeliveryType;
        estimatedDeliveryText?: string;
        restrictions?: string;
        variants?: Variant[];
      },
    ) {
      const current = ensureSnapshot();
      const target = current.products.find((p) => p.id === productId);
      if (!target) {
        return { ok: false, error: 'Producto no encontrado.' };
      }

      const updated: Product = {
        ...target,
        ...patch,
        variants: patch.variants
          ? patch.variants.map((v) => ({ ...v, priceArs: Math.round(v.priceArs) }))
          : target.variants,
      };

      const saved = commit({
        ...current,
        products: current.products.map((p) => (p.id === productId ? updated : p)),
        updatedAt: new Date().toISOString(),
        isCustomized: true,
      });
      if (!saved.ok) return { ok: false, error: saved.error };
      return { ok: true, product: updated };
    },

    resetToDemoDefaults() {
      const storage = storageResolver();
      if (storage) {
        try {
          storage.removeItem(ADMIN_CATALOG_STORAGE_KEY);
        } catch {
          // ignore storage failure
        }
      }
      cachedSnapshot = createBaselineSnapshot();
      notify();
    },

    exportSnapshotJson(): string {
      const current = ensureSnapshot();
      return JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          mode: 'VICE_ADMIN_DEMO_LOCAL',
          currency: 'ARS',
          games: current.games,
          categories: current.categories,
          products: current.products,
        },
        null,
        2,
      );
    },
  };
}

export const adminCatalogRepository = createAdminCatalogRepository();
