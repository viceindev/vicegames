import { Search, ShieldCheck, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FaqAccordion } from '../components/faq/FaqAccordion';
import { VICE_HERO_WORLD_ART } from '../components/home/ViceComicArtwork';
import { Breadcrumb, Button } from '../components/ui';
import type { FaqCategoryId } from '../data/faqData';
import { getLocalizedFaqCategories, getLocalizedFaqItems, useTranslation } from '../i18n';
import { Link } from '../router';

export function HelpFaqPage() {
  const { language, t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<'all' | FaqCategoryId>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = t.help.documentTitle;
  }, [t.help.documentTitle]);

  const localizedCategories = useMemo(
    () => getLocalizedFaqCategories(language),
    [language],
  );
  const localizedItems = useMemo(() => getLocalizedFaqItems(language), [language]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return localizedItems.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        item.question.toLowerCase().includes(normalizedQuery) ||
        item.answer.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [localizedItems, query, selectedCategory]);

  return (
    <div className="bg-[var(--vice-bg)] pb-20 text-[var(--vice-text)]">
      {/* Encabezado atmosférico */}
      <section className="relative overflow-hidden border-b border-[var(--vice-border)] bg-[var(--vice-bg-alt)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <img
            src={VICE_HERO_WORLD_ART}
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

        <div className="relative z-10 mx-auto max-w-[1080px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <Breadcrumb
            items={[
              { label: t.navigation.home, to: '/' },
              { label: t.help.breadcrumbLabel },
            ]}
            className="mb-5"
          />

          <div className="vice-editorial-rule max-w-2xl space-y-3">
            <h1 className="vice-font-comic text-[2.45rem] leading-[0.95] text-[var(--vice-text)] sm:text-[3.15rem]">
              {t.help.heading}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--vice-text-soft)] sm:text-base">
              {t.help.subtitle}
            </p>
          </div>

          {/* Buscador instantáneo */}
          <div className="mt-6 max-w-xl">
            <label htmlFor="vice-faq-search" className="sr-only">
              {t.help.searchLabel}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--vice-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="vice-faq-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.help.searchPlaceholder}
                className="vice-input pl-10 pr-10"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.help.clearSearchAria}
                  className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--vice-text-muted)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1080px] space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {/* Filtros por categoría */}
        <div
          role="tablist"
          aria-label={t.help.categoryTabsAria}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={[
              'min-h-[38px] cursor-pointer rounded-[10px] border px-3.5 py-1.5 text-xs font-bold transition-colors',
              selectedCategory === 'all'
                ? 'border-[var(--vice-control-active-bg)] bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                : 'border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]',
            ].join(' ')}
          >
            {t.help.allTab(localizedItems.length)}
          </button>

          {localizedCategories.map((category) => {
            const count = localizedItems.filter((item) => item.category === category.id).length;
            const active = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category.id)}
                className={[
                  'min-h-[38px] cursor-pointer rounded-[10px] border px-3.5 py-1.5 text-xs font-bold transition-colors',
                  active
                    ? 'border-[var(--vice-control-active-bg)] bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                    : 'border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)] hover:text-[var(--vice-text)]',
                ].join(' ')}
              >
                {category.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Lista de FAQ o estado vacío */}
        {filteredItems.length > 0 ? (
          <FaqAccordion items={filteredItems} defaultOpenId={filteredItems[0].id} />
        ) : (
          <div className="vice-panel rounded-[18px] px-6 py-12 text-center">
            <p className="text-base font-extrabold text-[var(--vice-text)]">
              {t.help.emptyTitle(query)}
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--vice-text-soft)]">
              {t.help.emptySubtitle}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-5"
              onClick={() => {
                setQuery('');
                setSelectedCategory('all');
              }}
            >
              {t.help.emptyResetButton}
            </Button>
          </div>
        )}

        {/* Transparencia operativa y accesos rápidos */}
        <section
          aria-label={t.help.transparencyAria}
          className="vice-panel grid grid-cols-1 gap-6 rounded-[14px] p-6 sm:p-7 md:grid-cols-12 md:items-center"
        >
          <div className="space-y-2 md:col-span-8">
            <h2 className="vice-display flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em] text-[var(--vice-text)] sm:text-xl">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[var(--vice-text-accent-violet)]" aria-hidden="true" />
              <span>{t.help.transparencyHeading}</span>
            </h2>
            <p className="text-sm leading-relaxed text-[var(--vice-text-soft)]">
              {t.help.transparencyBody}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 md:col-span-4 md:justify-end">
            <Link to="/catalogo">
              <Button variant="primary" size="sm">
                {t.help.ctaCatalog}
              </Button>
            </Link>
            <Link to="/ajustes">
              <Button variant="secondary" size="sm">
                {t.help.ctaSettings}
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
