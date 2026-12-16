/**
 * Contratos desacoplados del panel administrativo de VICE (`/admin`).
 *
 * Preparados para conectar en Hito 2.0 con:
 * - Hono API (Cloudflare Workers)
 * - PostgreSQL en Neon + Drizzle ORM
 * - Better Auth + RBAC administrativo
 * - Storage de imágenes en R2 / S3
 *
 * En Hito 1.10D operan exclusivamente en modo demostración local (`localStorage`).
 */

import type {
  Category,
  CategoryScope,
  CategoryVertical,
  DeliveryType,
  Game,
  GiftCardBrand,
  Product,
  ProductAvailability,
  ProductKind,
  ProductPublicationStatus,
  Variant,
} from './catalog';

export type AdminSectionId =
  | 'dashboard'
  | 'products'
  | 'categories'
  | 'universes'
  | 'inventory'
  | 'settings';

export interface CatalogAdminSnapshot {
  games: Game[];
  categories: Category[];
  products: Product[];
  giftCardBrands: GiftCardBrand[];
  updatedAt: string;
  isCustomized: boolean;
}

export interface AdminDashboardMetrics {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  pausedProducts: number;
  archivedProducts: number;
  outOfStockProducts: number;
  totalCategories: number;
  activeCategories: number;
  totalGames: number;
  activeGames: number;
  productsWithoutImage: number;
  productsWithoutValidPrice: number;
}

export interface LocalImagePreviewAsset {
  previewUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  storageMode: 'LOCAL_SESSION_PREVIEW';
  isRemotePersistent: false;
}

export interface MediaStorageAdapter {
  readonly mode: 'LOCAL_DEMO' | 'REMOTE_R2_S3';
  readonly isRemotePersistent: boolean;
  prepareLocalPreview(file: File): Promise<{
    ok: boolean;
    asset?: LocalImagePreviewAsset;
    errorCode?: string;
    errorMessage?: string;
  }>;
}

export interface AdminProductUpsertInput {
  id?: string;
  categoryId: string;
  gameSlug: string;
  giftCardBrandSlug?: string | null;
  slug: string;
  name: string;
  description: string;
  shortDescription?: string;
  fullDescription?: string;
  productKind: ProductKind;
  badgeCode: string;
  unitLabel: string;
  unitQuantityLabel?: string;
  redemptionPlatformNote?: string;
  region: string;
  regionShort: string;
  platforms: string[];
  compatibilityNote: string;
  restrictions: string;
  deliveryType: DeliveryType;
  estimatedDeliveryText: string;
  availability: ProductAvailability;
  publicationStatus: ProductPublicationStatus;
  primaryImageUrl?: string;
  galleryImages?: string[];
  alternativeImageUrl?: string;
  tags?: string[];
  displayOrder?: number;
  requiresManualVerification?: boolean;
  isFeatured: boolean;
  popularityRank?: number;
  variants: Variant[];
}

export interface AdminCategoryUpsertInput {
  id?: string;
  scope: CategoryScope;
  gameId: string | null;
  gameIds?: string[];
  slug: string;
  name: string;
  nameEn?: string;
  description?: string;
  descriptionEn?: string;
  imageUrl?: string;
  sortOrder?: number;
  vertical: CategoryVertical;
  isActive: boolean;
}

export interface AdminUniversePatchInput {
  catalogStatus?: Game['catalogStatus'];
  tagline?: string;
  restrictionSummary?: string;
  commercialEvaluationNote?: string;
  adminCommercialNotes?: string;
  priorityOrder?: number;
  isActive?: boolean;
  supportedProductKinds?: ProductKind[];
}

export interface AdaptiveProductFieldConfig {
  showCurrencyUnitField: boolean;
  showDurationOrSeasonField: boolean;
  showRegionRedemptionField: boolean;
  showSteamTransferabilityNotice: boolean;
  showSupercellCredentialNotice: boolean;
  showMultiVariantPricing: boolean;
  recommendedUnitPlaceholder: string;
  recommendedDeliveryMode: DeliveryType;
}

export interface CatalogAdminRepository {
  getSnapshot(): CatalogAdminSnapshot;
  subscribe(listener: () => void): () => void;
  upsertProduct(input: AdminProductUpsertInput): { ok: boolean; product?: Product; error?: string };
  duplicateProduct(productId: string): { ok: boolean; product?: Product; error?: string };
  setProductStatus(
    productId: string,
    status: ProductPublicationStatus,
  ): { ok: boolean; product?: Product; error?: string };
  upsertCategory(input: AdminCategoryUpsertInput): { ok: boolean; category?: Category; error?: string };
  toggleCategoryActive(categoryId: string): { ok: boolean; category?: Category; error?: string };
  reorderCategory(
    categoryId: string,
    direction: 'up' | 'down',
  ): { ok: boolean; error?: string };
  updateUniverse(
    gameId: string,
    patch: AdminUniversePatchInput,
  ): { ok: boolean; game?: Game; error?: string };
  updateInventoryAndDelivery(
    productId: string,
    patch: {
      availability?: ProductAvailability;
      deliveryType?: DeliveryType;
      estimatedDeliveryText?: string;
      restrictions?: string;
      variants?: Variant[];
    },
  ): { ok: boolean; product?: Product; error?: string };
  resetToDemoDefaults(): void;
  exportSnapshotJson(): string;
}

export interface AdminSuggestedCategoryTemplate {
  key: string;
  gameSlug: string;
  slug: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  vertical: CategoryVertical;
}
