import { ArrowDown, ArrowRight, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useTheme } from '../../context/ThemeContext';
import { getDictionary, useTranslation } from '../../i18n';
import { Link } from '../../router';
import type { Game, Product } from '../../types/catalog';
import { formatArs } from '../../utils/format';
import type { ViceLanguage } from '../../utils/preferencesLogic';
import { dispatchOpenGlobalSearch } from '../layout/MainLayout';
import { AmbientMotionStage } from '../media/AmbientMotionStage';
import { VICE_HERO_WORLD_ART } from './ViceComicArtwork';

export type ProductPriceDisplay =
  | { kind: 'valid'; amount: number; formatted: string }
  | { kind: 'no-active-variants'; label: string }
  | { kind: 'invalid-price'; label: string };

/**
 * Valida estrictamente variantes activas y monto finito > 0 antes de formatear en ARS.
 * Nunca devuelve "$ 0" ni "NaN".
 */
export function resolveProductPriceDisplay(
  product: Product,
  lowestPrice: number,
  language: ViceLanguage = 'es',
): ProductPriceDisplay {
  const dict = getDictionary(language);
  const hasActiveVariants = product.variants.some((variant) => variant.isActive);
  if (!hasActiveVariants) {
    return { kind: 'no-active-variants', label: dict.common.noActiveVariants };
  }

  if (!Number.isFinite(lowestPrice) || lowestPrice <= 0) {
    return { kind: 'invalid-price', label: dict.common.priceTbd };
  }

  return {
    kind: 'valid',
    amount: lowestPrice,
    formatted: formatArs(lowestPrice, language),
  };
}

export type HeroStageState =
  | {
      status: 'empty-catalog';
      totalGames: 0;
      totalProducts: 0;
    }
  | {
      status: 'no-products';
      games: Game[];
      totalGames: number;
      totalProducts: 0;
    }
  | {
      status: 'product';
      product: Product;
      gameName: string;
      gameSlug: string | null;
      price: ProductPriceDisplay;
      games: Game[];
      totalGames: number;
      totalProducts: number;
    };

export interface HeroStageResolutionInput {
  games: Game[];
  products: Product[];
  featuredProducts: Product[];
  getGameBySlug: (slug: string) => Game | undefined;
  getLowestPriceArs: (product: Product) => number;
  language?: ViceLanguage;
}

export function resolveHeroStageState({
  games,
  products,
  featuredProducts,
  getGameBySlug,
  getLowestPriceArs,
  language = 'es',
}: HeroStageResolutionInput): HeroStageState {
  if (games.length === 0 && products.length === 0) {
    return {
      status: 'empty-catalog',
      totalGames: 0,
      totalProducts: 0,
    };
  }

  const protagonist = featuredProducts[0] ?? products[0] ?? null;
  if (!protagonist) {
    return {
      status: 'no-products',
      games,
      totalGames: games.length,
      totalProducts: 0,
    };
  }

  const associatedGame = getGameBySlug(protagonist.gameSlug);
  const lowestPrice = getLowestPriceArs(protagonist);
  const price = resolveProductPriceDisplay(protagonist, lowestPrice, language);

  return {
    status: 'product',
    product: protagonist,
    gameName: associatedGame
      ? associatedGame.name
      : getDictionary(language).common.viceCatalogFallback,
    gameSlug: associatedGame ? associatedGame.slug : null,
    price,
    games,
    totalGames: games.length,
    totalProducts: products.length,
  };
}

export interface HeroStageProps {
  artworkSrc?: string | null;
  artworkAlt?: string;
  objectPositionClass?: string;
  disableVideo?: boolean;
}

export function HeroStage({
  artworkSrc = VICE_HERO_WORLD_ART,
  artworkAlt,
  objectPositionClass = 'object-[68%_38%] md:object-[54%_center] lg:object-center',
  disableVideo = false,
}: HeroStageProps) {
  const { t } = useTranslation();
  return (
    <AmbientMotionStage
      slotId="hero-citadel"
      posterSrc={artworkSrc}
      posterAlt={artworkAlt ?? t.home.heroArtworkAlt}
      objectPositionClass={objectPositionClass}
      eager
      allowMobileVideo={false}
      disableVideo={disableVideo}
      fallbackGradient="linear-gradient(150deg, #0A0E1C 0%, #1C163A 48%, #284C7A 100%)"
    />
  );
}

export interface HeroSectionProps {
  artworkSrc?: string | null;
  artworkAlt?: string;
}

export function HeroSection({
  artworkSrc = VICE_HERO_WORLD_ART,
  artworkAlt,
}: HeroSectionProps) {
  const { theme, effectiveReducedMotion } = useTheme();
  const { t } = useTranslation();
  const isDark = theme === 'dark';
  const resolvedArtworkAlt = artworkAlt ?? t.home.heroArtworkAlt;

  const handleScrollToGames = () => {
    const target = document.getElementById('juegos-destacados');
    if (!target) return;
    target.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const staggerContainer = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: effectiveReducedMotion ? 0 : 0.06,
      },
    },
  };

  const staggerItem = {
    hidden: effectiveReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: effectiveReducedMotion ? 0 : 0.34,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[var(--vice-bg)] pt-16 md:pt-0"
    >
      {/* MÓVIL (< md): Ventana limpia de la Ciudadela */}
      <div className="px-4 pt-3 md:hidden">
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[12px] border border-[var(--vice-border)]">
          <HeroStage
            artworkSrc={artworkSrc}
            artworkAlt={resolvedArtworkAlt}
            objectPositionClass="object-[72%_34%]"
            disableVideo
          />
        </div>
      </div>

      {/* DESKTOP / TABLET (md+): Composición abierta sin píldoras ni barras extra */}
      <div className="relative md:min-h-[580px] lg:min-h-[640px] xl:min-h-[680px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block"
        >
          <div className="h-full w-full">
            <HeroStage
              artworkSrc={artworkSrc}
              artworkAlt={resolvedArtworkAlt}
              objectPositionClass="object-[56%_center] lg:object-center"
            />
          </div>

          <div
            className="absolute inset-0 transition-opacity duration-300"
            style={{
              background: isDark
                ? 'linear-gradient(96deg, rgba(10, 15, 31, 0.96) 0%, rgba(10, 15, 31, 0.84) 38%, rgba(10, 15, 31, 0.36) 64%, rgba(10, 15, 31, 0.08) 100%)'
                : 'linear-gradient(96deg, rgba(250, 245, 232, 0.97) 0%, rgba(250, 245, 232, 0.88) 38%, rgba(250, 245, 232, 0.4) 60%, rgba(250, 245, 232, 0.02) 84%)',
            }}
          />

          <div
            className="absolute inset-x-0 bottom-0 h-28"
            style={{
              background: isDark
                ? 'linear-gradient(to top, #0A0F1F 0%, rgba(10, 15, 31, 0) 100%)'
                : 'linear-gradient(to top, #FAF5E8 0%, rgba(250, 245, 232, 0) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col justify-center px-4 py-7 sm:px-6 md:min-h-[580px] md:pb-16 md:pt-28 lg:min-h-[640px] lg:px-8 lg:pb-20 lg:pt-32 xl:min-h-[680px]">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="flex max-w-[520px] flex-col items-start gap-5"
          >
            <motion.h1
              variants={staggerItem}
              id="hero-heading"
              className="vice-font-comic text-[2.7rem] text-[var(--vice-text)] sm:text-[3.5rem] md:text-[4.1rem] lg:text-[4.8rem]"
            >
              {t.home.heroTitle}
            </motion.h1>

            <motion.p
              variants={staggerItem}
              className="max-w-[44ch] text-[0.98rem] font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-[1.06rem]"
            >
              {t.home.heroSubtitle}
            </motion.p>

            {/* Acciones principales con respiración */}
            <motion.div
              variants={staggerItem}
              className="flex w-full flex-wrap items-center gap-3 pt-1 sm:w-auto"
            >
              <Link
                to="/catalogo"
                className="vice-cta-tactile inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-[var(--vice-yellow)] px-6 py-2.5 text-sm font-extrabold text-[#141B34] hover:bg-[var(--vice-yellow-hover)] sm:flex-initial sm:text-[0.95rem]"
              >
                <span>{t.home.heroCtaCatalog}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleScrollToGames}
                className="inline-flex min-h-[46px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-glass)] px-5 py-2.5 text-sm font-bold text-[var(--vice-text)] backdrop-blur-md transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[1px] hover:border-[var(--vice-text)] hover:bg-[var(--vice-surface-elevated)] sm:flex-initial sm:text-[0.95rem]"
              >
                <span>{t.home.heroCtaGames}</span>
                <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </motion.div>

            {/* Disparador compacto de búsqueda rápida */}
            <motion.div variants={staggerItem} className="w-full max-w-[420px]">
              <button
                type="button"
                onClick={dispatchOpenGlobalSearch}
                data-testid="hero-search-trigger"
                className="flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-glass)] px-3.5 py-2 text-left text-sm font-semibold text-[var(--vice-text-muted)] backdrop-blur-md transition-colors duration-150 hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t.home.heroSearchPlaceholder}</span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
