import {
  Activity,
  Check,
  Globe,
  Info,
  MonitorCog,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Wind,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { VICE_CAMPAIGN_BANNER_ART } from '../components/home/ViceComicArtwork';
import { Breadcrumb, Button } from '../components/ui';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../i18n';
import { DEFAULT_VICE_PREFERENCES } from '../utils/preferencesLogic';
import {
  resolveRadioGroupTargetIndex,
  resolveRovingTabIndex,
} from '../utils/radioGroupNavigation';

export function SettingsPage() {
  const {
    theme,
    motionPreference,
    osPrefersReducedMotion,
    effectiveReducedMotion,
    setTheme,
    setMotionPreference,
    resetPreferences,
  } = useTheme();
  const {
    language,
    setLanguage,
    currency,
    setCurrency,
    t,
    languageOptions,
    activeLanguageMeta,
    currencyOptions,
    arsOnlyNotice,
  } = useTranslation();

  const languageRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const currencyRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const themeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const motionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    document.title = t.settings.documentTitle;
  }, [t.settings.documentTitle]);

  const isDefaultState =
    theme === DEFAULT_VICE_PREFERENCES.theme &&
    motionPreference === DEFAULT_VICE_PREFERENCES.motion &&
    language === DEFAULT_VICE_PREFERENCES.language &&
    currency === DEFAULT_VICE_PREFERENCES.currency;

  const selectedLanguageIndex = languageOptions.findIndex((o) => o.code === language);
  const selectedCurrencyIndex = currencyOptions.findIndex((c) => c.code === currency);
  const themeValues = ['light', 'dark'] as const;
  const selectedThemeIndex = theme === 'light' ? 0 : 1;
  const motionValues = ['system', 'reduce'] as const;
  const selectedMotionIndex = motionPreference === 'system' ? 0 : 1;

  const handleLanguageKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const nextIndex = resolveRadioGroupTargetIndex(
      event.key,
      currentIndex,
      languageOptions.length,
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const nextOption = languageOptions[nextIndex];
    if (!nextOption) return;
    setLanguage(nextOption.code);
    languageRefs.current[nextIndex]?.focus();
  };

  const handleCurrencyKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const nextIndex = resolveRadioGroupTargetIndex(
      event.key,
      currentIndex,
      currencyOptions.length,
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const nextCurrency = currencyOptions[nextIndex];
    if (!nextCurrency) return;
    setCurrency(nextCurrency.code);
    currencyRefs.current[nextIndex]?.focus();
  };

  const handleThemeKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const nextIndex = resolveRadioGroupTargetIndex(
      event.key,
      currentIndex,
      themeValues.length,
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTheme = themeValues[nextIndex];
    if (!nextTheme) return;
    setTheme(nextTheme);
    themeRefs.current[nextIndex]?.focus();
  };

  const handleMotionKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    const nextIndex = resolveRadioGroupTargetIndex(
      event.key,
      currentIndex,
      motionValues.length,
    );
    if (nextIndex === null) return;
    event.preventDefault();
    const nextMotion = motionValues[nextIndex];
    if (!nextMotion) return;
    setMotionPreference(nextMotion);
    motionRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="bg-[var(--vice-bg)] pb-20 text-[var(--vice-text)]">
      {/* Encabezado atmosférico */}
      <section className="relative overflow-hidden border-b border-[var(--vice-border)] bg-[var(--vice-bg-alt)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={VICE_CAMPAIGN_BANNER_ART}
            alt=""
            decoding="sync"
            className="h-full w-full object-cover object-right opacity-[0.14]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(100deg, var(--vice-bg-alt) 24%, color-mix(in srgb, var(--vice-bg-alt) 82%, transparent) 66%, color-mix(in srgb, var(--vice-bg-alt) 58%, transparent) 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1040px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <Breadcrumb
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.navigation.settings },
            ]}
            className="mb-5"
          />

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="vice-editorial-rule max-w-2xl space-y-2.5">
              <h1 className="vice-font-comic text-[2.45rem] leading-[0.95] text-[var(--vice-text)] sm:text-[3.15rem]">
                {t.settings.heading}
              </h1>
              <p className="text-sm leading-relaxed text-[var(--vice-text-soft)] sm:text-base">
                {t.settings.subtitle}
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--vice-text-muted)]">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.settings.eyebrow}</span>
              </p>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isDefaultState}
              onClick={resetPreferences}
              data-testid="settings-reset-defaults"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.settings.resetDefaults}</span>
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1040px] space-y-10 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Bloque 1: Idioma y moneda regional */}
        <section
          aria-labelledby="settings-regional-heading"
          className="vice-panel-elevated space-y-6 rounded-[20px] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2
                id="settings-regional-heading"
                className="vice-display text-lg font-extrabold tracking-[-0.02em] text-[var(--vice-text)] sm:text-xl"
              >
                {t.settings.regionalHeading}
              </h2>
              <p className="text-sm text-[var(--vice-text-soft)]">
                {t.settings.regionalDescription}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--vice-text-soft)]">
              <Globe className="h-3.5 w-3.5 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
              <span>
                {activeLanguageMeta.shortCode} · {currency}
              </span>
            </span>
          </div>

          {/* Idioma */}
          <div className="space-y-3 border-t border-[var(--vice-border-subtle)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-muted)]">
                {t.settings.languageLabel}
              </p>
              <span className="text-xs font-bold text-[var(--vice-text-soft)]">
                {t.settings.languageActiveBadge(activeLanguageMeta.nativeName)}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label={t.settings.languageGroupAria}
              data-testid="settings-language-selector"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {languageOptions.map((option, index) => {
                const selected = language === option.code;
                return (
                  <button
                    key={option.code}
                    ref={(el) => {
                      languageRefs.current[index] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={resolveRovingTabIndex(index, selectedLanguageIndex)}
                    data-testid={`settings-lang-${option.code}`}
                    onClick={() => setLanguage(option.code)}
                    onKeyDown={(e) => handleLanguageKeyDown(e, index)}
                    className={[
                      'flex cursor-pointer items-center justify-between gap-3 rounded-[12px] border-2 px-4 py-3.5 text-left transition-[border-color,background-color,box-shadow] duration-150',
                      selected
                        ? 'border-[var(--vice-navy)] bg-[var(--vice-surface-elevated)] shadow-[var(--vice-shadow-sm)]'
                        : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-8 min-w-[38px] items-center justify-center rounded-[8px] bg-[var(--vice-control-active-bg)] px-2 text-xs font-black text-[var(--vice-control-active-text)]">
                        {option.shortCode}
                      </span>
                      <span className="text-sm font-extrabold text-[var(--vice-text)]">
                        {option.nativeName}
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={[
                        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                        selected
                          ? 'border-[var(--vice-navy)] bg-[var(--vice-navy)] text-[var(--vice-cream)]'
                          : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                      ].join(' ')}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Moneda regional preferida */}
          <div className="space-y-3 border-t border-[var(--vice-border-subtle)] pt-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5">
                <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-muted)]">
                  {t.settings.currencyLabel}
                </p>
                <p className="text-xs font-medium text-[var(--vice-text-soft)]">
                  {t.settings.currencyDescription}
                </p>
              </div>
              <span className="rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2.5 py-1 text-xs font-extrabold text-[var(--vice-text)]">
                {t.settings.currencyActiveBadge(currency)}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label={t.settings.currencyGroupAria}
              data-testid="settings-currency-selector"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {currencyOptions.map((item, index) => {
                const selected = currency === item.code;
                return (
                  <button
                    key={item.code}
                    ref={(el) => {
                      currencyRefs.current[index] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={resolveRovingTabIndex(index, selectedCurrencyIndex)}
                    data-testid={`settings-currency-${item.code}`}
                    onClick={() => setCurrency(item.code)}
                    onKeyDown={(e) => handleCurrencyKeyDown(e, index)}
                    className={[
                      'flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border-2 px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow] duration-150',
                      selected
                        ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow-tint)] shadow-[var(--vice-shadow-xs)]'
                        : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-black tracking-[0.04em] text-[var(--vice-text)]">
                        {item.code}
                      </p>
                      <p className="truncate text-xs font-semibold text-[var(--vice-text-soft)]">
                        {item.name}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={[
                        'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                        selected
                          ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[#141B34]'
                          : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                      ].join(' ')}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="note"
              data-testid="settings-ars-notice"
              className="flex items-start gap-2.5 rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-sky-tint)] px-4 py-3 text-xs leading-relaxed text-[var(--vice-text)]"
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-sky)]"
                aria-hidden="true"
              />
              <p className="font-bold">{arsOnlyNotice}</p>
            </div>
          </div>
        </section>

        {/* Bloque 2: Tema visual */}
        <section
          aria-labelledby="settings-theme-heading"
          className="vice-panel-elevated rounded-[20px] p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2
                id="settings-theme-heading"
                className="vice-display text-lg font-extrabold tracking-[-0.02em] text-[var(--vice-text)] sm:text-xl"
              >
                {t.settings.themeHeading}
              </h2>
              <p className="text-sm text-[var(--vice-text-soft)]">
                {t.settings.themeDescription}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--vice-text-soft)]">
              {theme === 'light' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[var(--vice-orange)]" aria-hidden="true" />
                  <span>{t.settings.themeActiveLight}</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[var(--vice-cyan)]" aria-hidden="true" />
                  <span>{t.settings.themeActiveDark}</span>
                </>
              )}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={t.settings.themeGroupAria}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            {/* Opción Claro (Predeterminado Light-First) */}
            <motion.button
              ref={(el) => {
                themeRefs.current[0] = el;
              }}
              type="button"
              role="radio"
              aria-checked={theme === 'light'}
              tabIndex={resolveRovingTabIndex(0, selectedThemeIndex)}
              data-testid="theme-option-light"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setTheme('light')}
              onKeyDown={(e) => handleThemeKeyDown(e, 0)}
              className={[
                'group relative flex cursor-pointer flex-col gap-4 rounded-[14px] border-2 p-5 text-left transition-[border-color,background-color,box-shadow] duration-200',
                theme === 'light'
                  ? 'border-[var(--vice-navy)] bg-[var(--vice-surface-elevated)] shadow-[var(--vice-shadow-md)]'
                  : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
              ].join(' ')}
            >
              {/* Miniatura en vivo del tema claro */}
              <div
                aria-hidden="true"
                className="relative h-28 w-full overflow-hidden rounded-[12px] border border-[rgba(20,27,52,0.16)] bg-[#FAF5E8] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="h-2.5 w-14 rounded-sm bg-[#141B34]" />
                  <div className="flex gap-1.5">
                    <span className="h-2 w-6 rounded-sm bg-[#4FA8E8]/70" />
                    <span className="h-2 w-6 rounded-sm bg-[#6B3FA0]/55" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="col-span-2 rounded-[8px] border border-[rgba(20,27,52,0.14)] bg-[#FFFDF8] p-2.5">
                    <div className="h-2 w-3/4 rounded-sm bg-[#141B34]/88" />
                    <div className="mt-1.5 h-1.5 w-1/2 rounded-sm bg-[#273257]/45" />
                  </div>
                  <div className="rounded-[8px] border border-[rgba(20,27,52,0.14)] bg-[#F7C948]/45 p-2.5">
                    <div className="h-2 w-full rounded-sm bg-[#141B34]/80" />
                    <div className="mt-1.5 h-1.5 w-2/3 rounded-sm bg-[#F26B2E]/80" />
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sun className="h-4 w-4 text-[var(--vice-orange)]" aria-hidden="true" />
                    <span className="text-base font-extrabold text-[var(--vice-text)]">
                      {t.settings.themeLightTitle}
                    </span>
                    <span className="rounded-[6px] bg-[var(--vice-tint-yellow)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-[var(--vice-text-accent-gold)]">
                      {t.settings.themeDefaultBadge}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--vice-text-soft)]">
                    {t.settings.themeLightDesc}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={[
                    'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    theme === 'light'
                      ? 'border-[var(--vice-navy)] bg-[var(--vice-navy)] text-[var(--vice-cream)]'
                      : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                  ].join(' ')}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              </div>
            </motion.button>

            {/* Opción Oscuro */}
            <motion.button
              ref={(el) => {
                themeRefs.current[1] = el;
              }}
              type="button"
              role="radio"
              aria-checked={theme === 'dark'}
              tabIndex={resolveRovingTabIndex(1, selectedThemeIndex)}
              data-testid="theme-option-dark"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => setTheme('dark')}
              onKeyDown={(e) => handleThemeKeyDown(e, 1)}
              className={[
                'group relative flex cursor-pointer flex-col gap-4 rounded-[14px] border-2 p-5 text-left transition-[border-color,background-color,box-shadow] duration-200',
                theme === 'dark'
                  ? 'border-[var(--vice-yellow)] bg-[var(--vice-surface-elevated)] shadow-[var(--vice-shadow-md)]'
                  : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
              ].join(' ')}
            >
              {/* Miniatura en vivo del tema oscuro */}
              <div
                aria-hidden="true"
                className="relative h-28 w-full overflow-hidden rounded-[12px] border border-[rgba(244,242,250,0.14)] bg-[#0A0E1C] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="h-2.5 w-14 rounded-sm bg-[#F7C948]" />
                  <div className="flex gap-1.5">
                    <span className="h-2 w-6 rounded-sm bg-[#2FD4E0]/55" />
                    <span className="h-2 w-6 rounded-sm bg-[#B89CE8]/55" />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="col-span-2 rounded-[8px] border border-[rgba(244,242,250,0.12)] bg-[#141A33] p-2.5">
                    <div className="h-2 w-3/4 rounded-sm bg-[#F4F2FA]/90" />
                    <div className="mt-1.5 h-1.5 w-1/2 rounded-sm bg-[#C6C9DE]/45" />
                  </div>
                  <div className="rounded-[8px] border border-[#2FD4E0]/30 bg-[#1B2242] p-2.5">
                    <div className="h-2 w-full rounded-sm bg-[#2FD4E0]/80" />
                    <div className="mt-1.5 h-1.5 w-2/3 rounded-sm bg-[#F7C948]/70" />
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Moon
                      className="h-4 w-4 text-[var(--vice-text-accent-cyan)]"
                      aria-hidden="true"
                    />
                    <span className="text-base font-extrabold text-[var(--vice-text)]">
                      {t.settings.themeDarkTitle}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--vice-text-soft)]">
                    {t.settings.themeDarkDesc}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={[
                    'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    theme === 'dark'
                      ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[var(--vice-navy)]'
                      : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                  ].join(' ')}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
              </div>
            </motion.button>
          </div>
        </section>

        {/* Bloque 3: Preferencia de animaciones y accesibilidad */}
        <section
          aria-labelledby="settings-motion-heading"
          className="vice-panel-elevated rounded-[20px] p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2
                id="settings-motion-heading"
                className="vice-display text-lg font-extrabold tracking-[-0.02em] text-[var(--vice-text)] sm:text-xl"
              >
                {t.settings.motionHeading}
              </h2>
              <p className="text-sm text-[var(--vice-text-soft)]">
                {t.settings.motionDescription}
              </p>
            </div>
            <span
              data-testid="effective-motion-status"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-bold text-[var(--vice-text-soft)]"
            >
              <Activity
                className="h-3.5 w-3.5 text-[var(--vice-text-accent-violet)]"
                aria-hidden="true"
              />
              <span>
                {effectiveReducedMotion
                  ? t.settings.motionReducedStatus
                  : t.settings.motionFullStatus}
              </span>
            </span>
          </div>

          {osPrefersReducedMotion && (
            <div
              role="status"
              className="mb-5 flex items-start gap-2.5 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-tint-cyan)] px-4 py-3 text-xs leading-relaxed text-[var(--vice-text)]"
            >
              <MonitorCog
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-cyan)]"
                aria-hidden="true"
              />
              <p>
                {t.settings.motionOsNoticeLead}{' '}
                <strong>{t.settings.motionOsNoticeStrong}</strong>
                {t.settings.motionOsNoticeTail}
              </p>
            </div>
          )}

          <div
            role="radiogroup"
            aria-label={t.settings.motionGroupAria}
            className="grid grid-cols-1 gap-4 md:grid-cols-2"
          >
            <button
              ref={(el) => {
                motionRefs.current[0] = el;
              }}
              type="button"
              role="radio"
              aria-checked={motionPreference === 'system'}
              tabIndex={resolveRovingTabIndex(0, selectedMotionIndex)}
              data-testid="motion-option-system"
              onClick={() => setMotionPreference('system')}
              onKeyDown={(e) => handleMotionKeyDown(e, 0)}
              className={[
                'flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border-2 p-5 text-left transition-[border-color,background-color,box-shadow] duration-150',
                motionPreference === 'system'
                  ? 'border-[var(--vice-cyan)] bg-[var(--vice-surface-elevated)] shadow-[var(--vice-shadow-sm)]'
                  : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
              ].join(' ')}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Activity
                    className="h-4 w-4 text-[var(--vice-text-accent-cyan)]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-extrabold text-[var(--vice-text)]">
                    {t.settings.motionSystemTitle}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--vice-text-soft)]">
                  {t.settings.motionSystemDesc}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={[
                  'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  motionPreference === 'system'
                    ? 'border-[var(--vice-cyan)] bg-[var(--vice-cyan)] text-[var(--vice-navy)]'
                    : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                ].join(' ')}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            </button>

            <button
              ref={(el) => {
                motionRefs.current[1] = el;
              }}
              type="button"
              role="radio"
              aria-checked={motionPreference === 'reduce'}
              tabIndex={resolveRovingTabIndex(1, selectedMotionIndex)}
              data-testid="motion-option-reduce"
              onClick={() => setMotionPreference('reduce')}
              onKeyDown={(e) => handleMotionKeyDown(e, 1)}
              className={[
                'flex cursor-pointer items-start justify-between gap-3 rounded-[12px] border-2 p-5 text-left transition-[border-color,background-color,box-shadow] duration-150',
                motionPreference === 'reduce'
                  ? 'border-[var(--vice-yellow)] bg-[var(--vice-surface-elevated)] shadow-[var(--vice-shadow-sm)]'
                  : 'border-[var(--vice-border)] bg-[var(--vice-surface)] hover:border-[var(--vice-border-strong)]',
              ].join(' ')}
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <Wind
                    className="h-4 w-4 text-[var(--vice-text-accent-gold)]"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-extrabold text-[var(--vice-text)]">
                    {t.settings.motionReduceTitle}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--vice-text-soft)]">
                  {t.settings.motionReduceDesc}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={[
                  'mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                  motionPreference === 'reduce'
                    ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[var(--vice-navy)]'
                    : 'border-[var(--vice-border-strong)] bg-transparent text-transparent',
                ].join(' ')}
              >
                <Check className="h-3 w-3 stroke-[3]" />
              </span>
            </button>
          </div>
        </section>

        {/* Nota de privacidad y alcance local */}
        <section
          aria-label={t.settings.privacyAria}
          className="flex items-start gap-3 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-5 py-4 text-xs leading-relaxed text-[var(--vice-text-soft)]"
        >
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-cyan)]"
            aria-hidden="true"
          />
          <p>
            <strong className="text-[var(--vice-text)]">{t.settings.privacyLead}</strong>{' '}
            {t.settings.privacyBody}
          </p>
        </section>
      </div>
    </div>
  );
}
