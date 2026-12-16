import { ArrowRight } from 'lucide-react';
import { getLocalizedHomeFaqItems, useTranslation } from '../../i18n';
import { Link } from '../../router';
import { FaqAccordion } from '../faq/FaqAccordion';

export function HomeFaqSection() {
  const { language, t } = useTranslation();
  const items = getLocalizedHomeFaqItems(language);

  return (
    <section
      aria-labelledby="home-faq-heading"
      className="relative overflow-hidden border-t border-[var(--vice-border-subtle)] bg-[var(--vice-bg-alt)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="vice-editorial-rule space-y-3.5 lg:col-span-4">
            <h2
              id="home-faq-heading"
              className="vice-font-comic text-[2.25rem] text-[var(--vice-text)] sm:text-[2.65rem]"
            >
              {t.home.faqHeading}
            </h2>
            <p className="max-w-[38ch] text-sm leading-relaxed text-[var(--vice-text-soft)]">
              {t.home.faqDescription}
            </p>

            <div className="pt-1">
              <Link
                to="/ayuda"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-[10px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface)] px-4 py-2 text-xs font-bold text-[var(--vice-text)] transition-colors hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-elevated)] sm:text-sm"
              >
                <span>{t.home.faqCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-8">
            <FaqAccordion items={items} defaultOpenId={items[0]?.id} />
          </div>
        </div>
      </div>
    </section>
  );
}
