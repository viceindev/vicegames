export type MediaProvenance =
  | 'VICE_ORIGINAL'
  | 'OFFICIAL_PUBLISHER'
  | 'PROVISIONAL_ILLUSTRATION'
  | 'TYPOGRAPHIC_CARD'
  | 'PENDING_AUTHORIZATION';

export type MediaCategory =
  | 'brand'
  | 'editorial'
  | 'game-world'
  | 'product-sku'
  | 'gift-card';

export interface MediaAssetRecord {
  key: string;
  label: string;
  category: MediaCategory;
  provenance: MediaProvenance;
  owner: string;
  /** Ruta relativa del recurso dentro del proyecto o null cuando usa tarjeta tipográfica VICE */
  assetPath: string | null;
  approvedForProduction: boolean;
  /** Indica si existe permiso comercial verificable del titular externo (si aplica) */
  commercialUsePermitted?: boolean;
  /** URL oficial verificada de política de uso o propiedad intelectual */
  policyUrl?: string;
  /** Resumen verificable de licencia y condiciones */
  licenseSummary?: string;
  notes: string;
}
