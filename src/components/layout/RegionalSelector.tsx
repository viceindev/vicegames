import { Check, ChevronDown, Globe, Info, Settings } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';
import {
  resolveRadioGroupTargetIndex,
  resolveRovingTabIndex,
} from '../../utils/radioGroupNavigation';

export function RegionalSelector() {
  const { effectiveReducedMotion } = useTheme();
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

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const languageOptionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const currencyOptionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const focusInside = Boolean(
          containerRef.current &&
            document.activeElement &&
            containerRef.current.contains(document.activeElement),
        );
        setOpen(false);
        if (focusInside) {
          triggerRef.current?.focus();
        }
      }
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const selectedLanguageIndex = languageOptions.findIndex((o) => o.code === language);
  const selectedCurrencyIndex = currencyOptions.findIndex((c) => c.code === currency);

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
    languageOptionRefs.current[nextIndex]?.focus();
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
    currencyOptionRefs.current[nextIndex]?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t.navigation.regionalButtonAria(activeLanguageMeta.label, currency)}
        data-testid="header-regional-selector"
        className={[
          'inline-flex h-[42px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[12px] border px-2.5 text-xs font-extrabold transition-[transform,background-color,border-color,color] duration-150 hover:-translate-y-[1px] lg:px-3',
          open
            ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow)] text-[#141B34] shadow-[var(--vice-shadow-xs)]'
            : 'border-[var(--vice-border)] bg-[var(--vice-surface)]/92 text-[var(--vice-text)] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)]',
        ].join(' ')}
      >
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="vice-tabular">
          {activeLanguageMeta.shortCode} · {currency}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-label={t.navigation.regionalPopoverAria}
            data-testid="header-regional-popover"
            initial={effectiveReducedMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.985 }}
            transition={{ duration: effectiveReducedMotion ? 0 : 0.16 }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[332px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[18px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] text-[var(--vice-text)] shadow-[var(--vice-shadow-lg)]"
          >
            <div className="border-b border-[var(--vice-border-subtle)] bg-[var(--vice-surface-elevated)] px-4 py-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
                {t.navigation.regionalPopoverTitle}
              </p>
            </div>

            <div className="space-y-4 p-4">
              {/* Idioma */}
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                  {t.navigation.regionalLanguageHeading}
                </p>
                <div
                  role="radiogroup"
                  aria-label={t.settings.languageGroupAria}
                  className="grid grid-cols-2 gap-2"
                >
                  {languageOptions.map((option, index) => {
                    const selected = language === option.code;
                    return (
                      <button
                        key={option.code}
                        ref={(el) => {
                          languageOptionRefs.current[index] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={resolveRovingTabIndex(index, selectedLanguageIndex)}
                        data-testid={`regional-lang-${option.code}`}
                        onClick={() => setLanguage(option.code)}
                        onKeyDown={(e) => handleLanguageKeyDown(e, index)}
                        className={[
                          'flex cursor-pointer items-center justify-between rounded-[11px] border px-3 py-2 text-xs font-extrabold transition-colors',
                          selected
                            ? 'border-[var(--vice-control-active-bg)] bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                            : 'border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]',
                        ].join(' ')}
                      >
                        <span>
                          {option.shortCode} · {option.nativeName}
                        </span>
                        {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Moneda regional (ISO + nombre legible, sin banderas) */}
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                  {t.navigation.regionalCurrencyHeading}
                </p>
                <div
                  role="radiogroup"
                  aria-label={t.settings.currencyGroupAria}
                  className="-mx-1.5 max-h-[216px] space-y-1 overflow-y-auto p-1.5"
                >
                  {currencyOptions.map((item, index) => {
                    const selected = currency === item.code;
                    return (
                      <button
                        key={item.code}
                        ref={(el) => {
                          currencyOptionRefs.current[index] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={resolveRovingTabIndex(index, selectedCurrencyIndex)}
                        data-testid={`regional-currency-${item.code}`}
                        onClick={() => setCurrency(item.code)}
                        onKeyDown={(e) => handleCurrencyKeyDown(e, index)}
                        className={[
                          'flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-left text-xs transition-colors',
                          selected
                            ? 'border-[var(--vice-yellow)] bg-[var(--vice-yellow-tint)] font-extrabold text-[var(--vice-text)]'
                            : 'border-transparent bg-[var(--vice-surface-subtle)] font-semibold text-[var(--vice-text-soft)] hover:border-[var(--vice-border)] hover:text-[var(--vice-text)]',
                        ].join(' ')}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="vice-tabular shrink-0 rounded-[5px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-1.5 py-0.5 text-[10.5px] font-black text-[var(--vice-text)]">
                            {item.code}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </span>
                        {selected && (
                          <Check
                            className="h-3.5 w-3.5 shrink-0 text-[var(--vice-text-accent-gold)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Aviso monetario obligatorio sin conversión */}
              <div
                role="note"
                data-testid="regional-ars-notice"
                className="flex items-start gap-2 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-sky-tint)] p-3 text-[11.5px] leading-snug text-[var(--vice-text-soft)]"
              >
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--vice-text-accent-sky)]"
                  aria-hidden="true"
                />
                <p className="font-semibold text-[var(--vice-text)]">{arsOnlyNotice}</p>
              </div>
            </div>

            <div className="border-t border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] px-4 py-2.5">
              <Link
                to="/ajustes"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[var(--vice-text-accent-cyan)] underline-offset-4 hover:underline"
              >
                <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t.navigation.regionalManageInSettings}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
