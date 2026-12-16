import { ArrowRight } from 'lucide-react';
import { localizeGiftCardBrand, useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService } from '../../services/catalogService';

export function GiftCardsSpotlightSection() {
  const { language, t } = useTranslation();
  const previewBrands = catalogService
    .getGiftCardBrands()
    .slice(0, 6)
    .map((brand) => localizeGiftCardBrand(brand, language));

  return (
    <section
      aria-labelledby="home-giftcards-heading"
      className="border-b border-[var(--vice-border-subtle)] bg-[var(--vice-bg-violet)] py-12 text-[var(--vice-text)] sm:py-16"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="vice-editorial-rule space-y-3.5 lg:col-span-6">
            <h2
              id="home-giftcards-heading"
              className="vice-font-comic text-[2.1rem] text-[var(--vice-text)] sm:text-[2.55rem]"
            >
              {t.home.giftCardsHeading}
            </h2>

            <p className="max-w-[54ch] text-sm font-medium leading-relaxed text-[var(--vice-text-soft)] sm:text-[0.96rem]">
              {t.home.giftCardsDescription}
            </p>

            <div className="pt-1">
              <Link
                to="/gift-cards"
                className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-5 py-2 text-sm font-extrabold text-[var(--vice-text)] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[1px] hover:border-[rgba(10,15,31,0.9)] hover:bg-[var(--vice-yellow)] hover:text-[#141B34]"
              >
                <span>{t.home.giftCardsCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[var(--vice-border-strong)] pt-5 sm:grid-cols-3">
              {previewBrands.map((brand) => (
                <li key={brand.id} className="space-y-0.5">
                  <p className="truncate text-sm font-extrabold text-[var(--vice-text)]">
                    {brand.name}
                  </p>
                  <p className="truncate text-xs font-medium text-[var(--vice-text-muted)]">
                    {t.giftCards.ecosystems[brand.ecosystem]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
