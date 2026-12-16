/**
 * Capa de servicio de catálogo desacoplada de la UI.
 *
 * Lee desde `adminCatalogRepository` (cuya base por defecto es `src/data/demo/catalogDemo.ts`
 * y opcionalmente incorpora cambios locales del Admin Studio en `vice_admin_catalog_v1`).
 * Preparada para conectarse a la API Hono (`GET /catalog`) en Hito 2.0.
 */

import { useSyncExternalStore } from 'react';
import { IS_DEMO_DATA } from '../data/demo/catalogDemo';
import type { Category, Game, GiftCardBrand, Product } from '../types/catalog';
import {
  adminCatalogRepository,
  getEffectivePublicationStatus,
} from '../utils/adminCatalogRepository';

const LIFECYCLE_ORDER: Record<Game['catalogStatus'], number> = {
  ACTIVE: 0,
  COMING_SOON: 1,
  PLANNED: 2,
};

function isPublishedProduct(product: Product): boolean {
  return product.isActive && getEffectivePublicationStatus(product) === 'PUBLISHED';
}

export function useCatalogSnapshot() {
  return useSyncExternalStore(
    adminCatalogRepository.subscribe,
    adminCatalogRepository.getSnapshot,
    adminCatalogRepository.getSnapshot,
  );
}

export const catalogService = {
  isDemoMode(): boolean {
    return IS_DEMO_DATA;
  },

  /** Videojuegos con fichas activas disponibles actualmente en catálogo */
  getGames(): Game[] {
    return adminCatalogRepository
      .getSnapshot()
      .games.filter((game) => game.isActive && game.catalogStatus === 'ACTIVE')
      .sort((a, b) => a.priorityOrder - b.priorityOrder);
  },

  /** Títulos destacados en el directorio informativo (p. ej. Clash of Clans y Counter-Strike 2) */
  getDirectoryHighlightGames(): Game[] {
    return adminCatalogRepository
      .getSnapshot()
      .games.filter(
        (game) =>
          game.isActive &&
          game.catalogStatus !== 'ACTIVE' &&
          Boolean(game.directoryFeatured),
      )
      .sort((a, b) => a.priorityOrder - b.priorityOrder);
  },

  /** Videojuegos próximos y planificados (sin stock ni precios ficticios) */
  getUpcomingGames(): Game[] {
    return adminCatalogRepository
      .getSnapshot()
      .games.filter((game) => game.isActive && game.catalogStatus !== 'ACTIVE')
      .sort((a, b) => {
        const statusDiff =
          LIFECYCLE_ORDER[a.catalogStatus] - LIFECYCLE_ORDER[b.catalogStatus];
        return statusDiff !== 0 ? statusDiff : a.priorityOrder - b.priorityOrder;
      });
  },

  /** Catálogo completo de videojuegos (activos, próximos y planificados) */
  getAllGames(): Game[] {
    return adminCatalogRepository
      .getSnapshot()
      .games.filter((game) => game.isActive)
      .sort((a, b) => {
        const statusDiff =
          LIFECYCLE_ORDER[a.catalogStatus] - LIFECYCLE_ORDER[b.catalogStatus];
        return statusDiff !== 0 ? statusDiff : a.priorityOrder - b.priorityOrder;
      });
  },

  /** Resuelve cualquier videojuego del catálogo por slug (activos, próximos o planificados) */
  getGameBySlug(slug: string): Game | undefined {
    return adminCatalogRepository
      .getSnapshot()
      .games.find((game) => game.isActive && game.slug === slug);
  },

  getCategoriesByGameId(gameId: string): Category[] {
    return adminCatalogRepository
      .getSnapshot()
      .categories.filter(
        (cat) =>
          cat.isActive &&
          cat.scope === 'GAME' &&
          (cat.gameId === gameId || Boolean(cat.gameIds?.includes(gameId))),
      )
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  },

  getGlobalCategories(): Category[] {
    return adminCatalogRepository
      .getSnapshot()
      .categories.filter((cat) => cat.isActive && cat.scope === 'GLOBAL')
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  },

  getAllCategories(): Category[] {
    return adminCatalogRepository
      .getSnapshot()
      .categories.filter((cat) => cat.isActive)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  },

  getCategoryById(categoryId: string): Category | undefined {
    return adminCatalogRepository
      .getSnapshot()
      .categories.find((cat) => cat.isActive && cat.id === categoryId);
  },

  getCategoryBySlug(slug: string): Category | undefined {
    return adminCatalogRepository
      .getSnapshot()
      .categories.find((cat) => cat.isActive && cat.slug === slug);
  },

  getGiftCardBrands(): GiftCardBrand[] {
    return [...adminCatalogRepository.getSnapshot().giftCardBrands];
  },

  getProducts(): Product[] {
    return adminCatalogRepository
      .getSnapshot()
      .products.filter(isPublishedProduct)
      .sort((a, b) => (a.displayOrder ?? a.popularityRank) - (b.displayOrder ?? b.popularityRank));
  },

  getFeaturedProducts(): Product[] {
    return adminCatalogRepository
      .getSnapshot()
      .products.filter((product) => isPublishedProduct(product) && product.isFeatured)
      .sort((a, b) => a.popularityRank - b.popularityRank);
  },

  getPopularProducts(limit = 4): Product[] {
    return adminCatalogRepository
      .getSnapshot()
      .products.filter(isPublishedProduct)
      .sort((a, b) => a.popularityRank - b.popularityRank)
      .slice(0, limit);
  },

  getProductsByGameSlug(gameSlug: string): Product[] {
    return adminCatalogRepository
      .getSnapshot()
      .products.filter(
        (product) => isPublishedProduct(product) && product.gameSlug === gameSlug,
      )
      .sort((a, b) => (a.displayOrder ?? a.popularityRank) - (b.displayOrder ?? b.popularityRank));
  },

  getProductBySlug(slug: string): Product | undefined {
    return adminCatalogRepository
      .getSnapshot()
      .products.find((product) => isPublishedProduct(product) && product.slug === slug);
  },

  getProductById(id: string): Product | undefined {
    return adminCatalogRepository
      .getSnapshot()
      .products.find((product) => isPublishedProduct(product) && product.id === id);
  },

  getLowestPriceArs(product: Product): number {
    const activeVariants = product.variants.filter((variant) => variant.isActive);
    if (activeVariants.length === 0) {
      return 0;
    }
    return Math.min(...activeVariants.map((variant) => variant.priceArs));
  },
};
