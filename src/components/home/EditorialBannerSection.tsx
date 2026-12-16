import { ArrowRight, HelpCircle } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';
import { AmbientMotionStage } from '../media/AmbientMotionStage';
import { VICE_CAMPAIGN_BANNER_ART } from './ViceComicArtwork';

export interface EditorialBannerSectionProps {
  embedded?: boolean;
}

export function EditorialBannerSection({ embedded = false }: EditorialBannerSectionProps) {
  const { t } = useTranslation();

  const bannerCard = (
    <div
      className={`vice-surface-navy relative flex flex-col justify-between overflow-hidden rounded-[14px] border border-[rgba(244,242,250,0.14)] bg-[#10152B] text-[#F4F2FA] ${
        embedded ? 'min-h-[340px] lg:h-full' : 'min-h-[340px]'
      }`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <AmbientMotionStage
          slotId="campaign-vault"
          posterSrc={VICE_CAMPAIGN_BANNER_ART}
          posterAlt=""
          decorative
          objectPositionClass="object-[72%_center]"
        />

        <div
          className="absolute inset-0"
          style={{
            background: embedded
              ? 'linear-gradient(178deg, rgba(10, 14, 28, 0.72) 0%, rgba(10, 14, 28, 0.42) 38%, rgba(10, 14, 28, 0.92) 76%, rgba(10, 14, 28, 0.98) 100%)'
              : 'linear-gradient(96deg, rgba(10, 14, 28, 0.94) 0%, rgba(10, 14, 28, 0.8) 48%, rgba(10, 14, 28, 0.34) 74%, rgba(10, 14, 28, 0.14) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mt-auto space-y-4 p-6 pt-28 sm:p-8 sm:pt-36">
        <p className="text-xs font-bold text-[#2FD4E0]">{t.home.bannerBadge}</p>

        <h2
          id="editorial-banner-heading"
          className="vice-font-comic text-[2.15rem] text-[#F4F2FA] sm:text-[2.6rem]"
        >
          {t.home.bannerHeading}
        </h2>

        <p className="max-w-[44ch] text-sm font-medium leading-relaxed text-[#C6C9DE]">
          {t.home.bannerDescription}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/catalogo"
            className="vice-cta-tactile inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[10px] bg-[#F7C948] px-5 py-2 text-sm font-extrabold text-[#141B34] hover:bg-[#FFD86B]"
          >
            <span>{t.home.bannerCtaCatalog}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>

          <Link
            to="/ayuda"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[rgba(244,242,250,0.24)] bg-[#0A0E1C]/65 px-4 py-2 text-xs font-bold text-[#F4F2FA] transition-colors hover:border-[#FAF5E8] hover:bg-[#141C36]"
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.home.bannerCtaHelp}</span>
          </Link>
        </div>
      </div>
    </div>
  );

  if (embedded) {
    return (
      <section aria-labelledby="editorial-banner-heading" className="flex h-full flex-col">
        {bannerCard}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="editorial-banner-heading"
      className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8"
    >
      {bannerCard}
    </section>
  );
}
