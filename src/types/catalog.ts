/**
 * Contratos de dominio del catálogo de VICE.
 *
 * Convenciones activas:
 * - `priceArs` representa pesos argentinos enteros (ARS).
 * - `deliveryType` se define a nivel de `Product`.
 * - `Category` soporta categorías por videojuego (`scope: 'GAME'`) y categorías globales
 *   independientes (`scope: 'GLOBAL'`, por ejemplo `Gift Cards`), clasificadas por `vertical`.
 * - `Game.visualSpec` y `Product.productKind` / `badgeCode` / `unitLabel` / `regionShort`
 *   permiten escalar el catálogo sin modificar componentes de presentación.
 */

export type DeliveryType = 'AUTOMATIC' | 'MANUAL';
export type CatalogLifecycleStatus = 'ACTIVE' | 'COMING_SOON' | 'PLANNED';
export type ProductAvailability = 'AVAILABLE' | 'OUT_OF_STOCK' | 'COMING_SOON';
export type ProductPublicationStatus = 'DRAFT' | 'PUBLISHED' | 'PAUSED' | 'ARCHIVED';
export type CategoryScope = 'GAME' | 'GLOBAL';
export type GiftCardEcosystem = 'Consolas' | 'PC' | 'Móvil';

export type ProductKind =
  | 'CURRENCY'
  | 'BATTLE_PASS'
  | 'BUNDLE'
  | 'GIFT_CARD'
  | 'TOPUP'
  | 'SUBSCRIPTION'
  | 'DIGITAL_ITEM'
  | 'COSMETIC'
  | 'REWARD'
  | 'CONFIGURABLE';

export type CategoryVertical =
  | 'monedas-virtuales'
  | 'pases-y-lotes'
  | 'tarjetas-saldo'
  | 'gift-cards';

export interface GameVisualSpec {
  badgeBg: string;
  badgeText: string;
  accentHex: string;
  secondaryHex: string;
  surfaceTint: string;
  darkGradient: string;
  lightAccentTint: string;
  emblemCode: string;
  cardPosition: string;
}

export interface Game {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  accentColor: string;
  imagePath: string;
  isActive: boolean;
  catalogStatus: CatalogLifecycleStatus;
  publisher: string;
  platforms: readonly string[];
  mediaAssetKey: string;
  priorityOrder: number;
  visualSpec: GameVisualSpec;
  directoryFeatured?: boolean;
  upcomingSummary?: string;
  restrictionSummary?: string;
  commercialEvaluationNote?: string;
  adminCommercialNotes?: string;
  supportedProductKinds?: readonly ProductKind[];
}

export interface Category {
  id: string;
  scope: CategoryScope;
  gameId: string | null;
  gameIds?: readonly string[];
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

export interface GiftCardBrand {
  id: string;
  slug: string;
  name: string;
  publisher: string;
  ecosystem: GiftCardEcosystem;
  status: 'COMING_SOON' | 'PLANNED';
  accentColor: string;
  summary: string;
  supportedRegionsNote: string;
  redemptionNote: string;
  mediaAssetKey: string;
}

export interface Variant {
  id: string;
  productId: string;
  name: string;
  priceArs: number;
  isActive: boolean;
  deliveryTypeOverride?: DeliveryType;
  estimatedDeliveryOverride?: string;
  availability?: ProductAvailability;
}

export interface Product {
  id: string;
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
  region: string;
  regionShort: string;
  platforms: readonly string[];
  compatibilityNote: string;
  restrictions: string;
  deliveryType: DeliveryType;
  estimatedDeliveryText: string;
  currency: 'ARS';
  availability: ProductAvailability;
  publicationStatus?: ProductPublicationStatus;
  primaryImageUrl?: string;
  galleryImages?: readonly string[];
  alternativeImageUrl?: string;
  tags?: readonly string[];
  displayOrder?: number;
  requiresManualVerification?: boolean;
  unitQuantityLabel?: string;
  redemptionPlatformNote?: string;
  variants: Variant[];
  isFeatured: boolean;
  popularityRank: number;
  isActive: boolean;
}
