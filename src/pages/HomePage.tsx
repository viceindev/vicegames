import { useEffect } from 'react';
import {
  CategoriesStrip,
  EditorialBannerSection,
  FeaturedProductsSection,
  GameDiscoverySection,
  GiftCardsSpotlightSection,
  HeroSection,
  HomeFaqSection,
  StoreOverviewSection,
} from '../components/home';
import { useTranslation } from '../i18n';

export function HomePage() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t.home.documentTitle;
  }, [t.home.documentTitle]);

  return (
    <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
      {/* 1. Hero abierto con ilustración de la Ciudadela */}
      <HeroSection />

      {/* 2. Índice tipográfico horizontal de categorías */}
      <CategoriesStrip />

      {/* 3. Catálogo destacado a ancho completo (sin compresión lateral) */}
      <FeaturedProductsSection />

      {/* 4. Universos gaming con ilustraciones limpias */}
      <GameDiscoverySection />

      {/* 5. Ecosistema Gift Cards en 2 columnas */}
      <GiftCardsSpotlightSection />

      {/* 6. Manifiesto operativo + especificaciones unificadas (5/7) */}
      <div className="bg-[var(--vice-bg)] py-14 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <EditorialBannerSection embedded />
            </div>
            <div className="lg:col-span-7">
              <StoreOverviewSection embedded />
            </div>
          </div>
        </div>
      </div>

      {/* 7. Preguntas frecuentes */}
      <HomeFaqSection />
    </div>
  );
}
