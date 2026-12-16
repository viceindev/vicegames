import {
  ArrowRight,
  Gift,
  Globe,
  Info,
  KeyRound,
  Search,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VICE_GIFTCARDS_VAULT_ART } from '../components/home/ViceComicArtwork';
import { AmbientMotionStage } from '../components/media/AmbientMotionStage';
import { Breadcrumb, Card } from '../components/ui';
import { localizeGiftCardBrand, useTranslation } from '../i18n';
import { Link } from '../router';
import { catalogService } from '../services/catalogService';
import type { GiftCardEcosystem } from '../types/catalog';

const ECOSYSTEM_TABS: readonly ('ALL' | GiftCardEcosystem)[] = [
  'ALL',
  'Consolas',
  'PC',
  'Móvil',
];

const PLATFORM_PASS_STYLES: Record<
  string,
  { headerBg: string; accent: string }
> = {
  'playstation-store': {
    headerBg: 'linear-gradient(135deg, #0D2B78 0%, #091536 100%)',
    accent: '#4FA8E8',
  },
  xbox: {
    headerBg: 'linear-gradient(135deg, #105A22 0%, #092412 100%)',
    accent: '#5EEB83',
  },
  steam: {
    headerBg: 'linear-gradient(135deg, #1C3958 0%, #0F1D2E 100%)',
    accent: '#66C0F4',
  },
  'nintendo-eshop': {
    headerBg: 'linear-gradient(135deg, #A31621 0%, #440911 100%)',
    accent: '#FF858D',
  },
  'google-play': {
    headerBg: 'linear-gradient(135deg, #0D5E60 0%, #102438 100%)',
    accent: '#2FD4E0',
  },
  'apple-gift-card': {
    headerBg: 'linear-gradient(135deg, #2A2E3B 0%, #12141C 100%)',
    accent: '#E2E4EC',
  },
};

function StandardIcon({ id }: { id: string }) {
  switch (id) {
    case 'nominal':
      return <Tag className="h-5 w-5" aria-hidden="true" />;
    case 'region':
      return <Globe className="h-5 w-5" aria-hidden="true" />;
    case 'direct':
      return <ShieldCheck className="h-5 w-5" aria-hidden="true" />;
    default:
      return <Info className="h-5 w-5" aria-hidden="true" />;
  }
}

export function GiftCardsPage() {
  const { language, t } = useTranslation();
  const [ecosystem, setEcosystem] = useState<'ALL' | GiftCardEcosystem>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    document.title = t.giftCards.documentTitle;
  }, [t.giftCards.documentTitle]);

  const allBrands = useMemo(() => catalogService.getGiftCardBrands(), []);

  const filteredBrands = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return allBrands
      .map((rawBrand) => ({
        raw: rawBrand,
        localized: localizeGiftCardBrand(rawBrand, language),
      }))
      .filter(({ raw, localized }) => {
        if (ecosystem !== 'ALL' && raw.ecosystem !== ecosystem) return false;
        if (!normalized) return true;
        const translatedEcosystem = t.giftCards.ecosystems[raw.ecosystem];
        return `${raw.name} ${raw.publisher} ${raw.ecosystem} ${translatedEcosystem} ${raw.summary} ${localized.summary}`
          .toLowerCase()
          .includes(normalized);
      })
      .map(({ localized }) => localized);
  }, [allBrands, ecosystem, searchTerm, language, t.giftCards.ecosystems]);

  return (
    <div className="bg-[var(--vice-bg)] text-[var(--vice-text)]">
      {/* Hero cinematográfico de la bóveda de Gift Cards */}
      <section
        aria-labelledby="giftcards-heading"
        className="vice-surface-navy relative overflow-hidden border-b border-[var(--vice-border)] bg-[#0A0E1C] text-[#F4F2FA]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <AmbientMotionStage
            slotId="giftcards-vault"
            posterSrc={VICE_GIFTCARDS_VAULT_ART}
            posterAlt=""
            decorative
            eager
            objectPositionClass="object-[76%_center]"
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(96deg, rgba(10, 14, 28, 0.96) 0%, rgba(10, 14, 28, 0.88) 48%, rgba(10, 14, 28, 0.36) 78%, rgba(10, 14, 28, 0.16) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] space-y-6 px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <Breadcrumb
            tone="dark"
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.navigation.giftCards },
            ]}
          />

          <div className="max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#F7C948] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.07em] text-[#141B34]">
                <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.giftCards.badge}</span>
              </span>
              <span className="rounded-[8px] border border-[rgba(244,242,250,0.22)] bg-[#0A0E1C]/72 px-3 py-1 text-[11px] font-bold text-[#2FD4E0] backdrop-blur-sm">
                {t.giftCards.subBadge}
              </span>
            </div>

            <h1
              id="giftcards-heading"
              className="vice-font-comic text-[2.6rem] text-[#F4F2FA] sm:text-[3.5rem] lg:text-[4rem]"
            >
              {t.giftCards.heading}
            </h1>

            <p className="max-w-xl text-sm font-medium leading-relaxed text-[#C6C9DE] sm:text-base">
              {t.giftCards.description}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/catalogo"
                className="vice-cta-tactile inline-flex min-h-[46px] items-center gap-2 rounded-[12px] bg-[#F7C948] px-6 py-2.5 text-sm font-extrabold text-[#141B34] hover:bg-[#FFD86B]"
              >
                <span>{t.giftCards.ctaActiveCatalog}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-12 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Controles de exploración por ecosistema + búsqueda */}
        <section aria-label={t.giftCards.sectionAria} className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label={t.giftCards.tabsAria}
            >
              {ECOSYSTEM_TABS.map((tab) => {
                const selected = ecosystem === tab;
                const label =
                  tab === 'ALL'
                    ? t.giftCards.allEcosystems
                    : t.giftCards.ecosystems[tab];
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setEcosystem(tab)}
                    className={`cursor-pointer rounded-[10px] px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                      selected
                        ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)] shadow-[var(--vice-shadow-xs)]'
                        : 'border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:max-w-[320px]">
              <label htmlFor="giftcards-search" className="sr-only">
                {t.giftCards.searchLabel}
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="giftcards-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.giftCards.searchPlaceholder}
                className="vice-input pl-10 pr-9"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label={t.giftCards.clearSearchAria}
                  className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {filteredBrands.length === 0 ? (
            <Card tone="paper" padding="lg" className="space-y-2 text-center">
              <p className="vice-heading-3 text-[var(--vice-text)]">
                {t.giftCards.emptyTitle}
              </p>
              <p className="text-sm text-[var(--vice-text-soft)]">
                {t.giftCards.emptyDescription}
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredBrands.map((brand) => {
                const passStyle = PLATFORM_PASS_STYLES[brand.slug] ?? {
                  headerBg: 'linear-gradient(135deg, #2B194D 0%, #141B34 100%)',
                  accent: '#F7C948',
                };
                const tagLabel =
                  t.giftCards.passTags[brand.slug] ??
                  t.giftCards.ecosystems[brand.ecosystem].toUpperCase();

                return (
                  <article
                    key={brand.id}
                    className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--vice-border)] bg-[var(--vice-surface)] shadow-[var(--vice-shadow-sm)] transition-[transform,box-shadow] duration-200 hover:-translate-y-[2px] hover:shadow-[var(--vice-shadow-md)]"
                  >
                    {/* Cabecera puramente tipográfica por ecosistema (sin logotipos de terceros) */}
                    <div
                      className="relative flex min-h-[144px] flex-col justify-between overflow-hidden p-5 text-[#F4F2FA]"
                      style={{ background: passStyle.headerBg }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-25 blur-2xl transition-opacity duration-300 group-hover:opacity-45"
                        style={{ backgroundColor: passStyle.accent }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className="text-[10.5px] font-extrabold uppercase tracking-[0.12em]"
                          style={{ color: passStyle.accent }}
                        >
                          {tagLabel}
                        </span>
                        <span className="rounded-[7px] border border-[rgba(244,242,250,0.22)] bg-black/25 px-2.5 py-0.5 text-[11px] font-bold text-[#F4F2FA]">
                          {t.giftCards.inPreparationBadge}
                        </span>
                      </div>

                      <div className="relative z-10 pt-4">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F4F2FA]/72">
                          {brand.publisher}
                        </p>
                        <h2 className="vice-display mt-0.5 text-2xl font-extrabold leading-tight text-[#F4F2FA]">
                          {brand.name}
                        </h2>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                      <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
                        {brand.summary}
                      </p>

                      <dl className="space-y-3 border-t border-[var(--vice-border-subtle)] pt-4 text-xs">
                        <div className="flex items-start gap-2.5">
                          <Globe
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vice-sky)]"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="font-extrabold text-[var(--vice-text)]">
                              {t.giftCards.regionCurrencyTerm}
                            </dt>
                            <dd className="font-medium text-[var(--vice-text-soft)]">
                              {brand.supportedRegionsNote}
                            </dd>
                          </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <KeyRound
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vice-text-accent-violet)]"
                            aria-hidden="true"
                          />
                          <div>
                            <dt className="font-extrabold text-[var(--vice-text)]">
                              {t.giftCards.redemptionFormatTerm}
                            </dt>
                            <dd className="font-medium text-[var(--vice-text-soft)]">
                              {brand.redemptionNote}
                            </dd>
                          </div>
                        </div>
                      </dl>

                      <div className="flex items-center justify-between border-t border-[var(--vice-border-subtle)] pt-3 text-xs font-semibold text-[var(--vice-text-muted)]">
                        <span>{t.giftCards.noDenominationsYet}</span>
                        <span className="rounded-[7px] bg-[var(--vice-yellow-tint)] px-2.5 py-0.5 font-extrabold text-[var(--vice-text-accent-gold)]">
                          {t.common.arsCode}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Estándar de publicación VICE — hoja de especificaciones editorial */}
        <section
          aria-labelledby="giftcards-standards-heading"
          className="vice-panel rounded-[16px] p-6 sm:p-8 lg:p-10"
        >
          <div className="vice-editorial-rule mb-6">
            <h2
              id="giftcards-standards-heading"
              className="vice-font-comic text-[2.1rem] text-[var(--vice-text)] sm:text-[2.5rem]"
            >
              {t.giftCards.standardsHeading}
            </h2>
          </div>

          <dl className="grid grid-cols-1 divide-y divide-[var(--vice-border-subtle)] border-t-2 border-[var(--vice-text)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {t.giftCards.standards.map((item, idx) => (
              <div
                key={item.id}
                className={[
                  'space-y-2 py-5',
                  idx > 0 ? 'lg:pl-6' : '',
                  idx < 3 ? 'lg:pr-6' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <dt className="flex items-center gap-2 text-[var(--vice-text)]">
                  <StandardIcon id={item.id} />
                  <h3 className="vice-display text-base font-extrabold text-[var(--vice-text)]">
                    {item.title}
                  </h3>
                </dt>
                <dd className="text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
                  {item.desc}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
