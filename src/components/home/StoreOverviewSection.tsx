import { useTranslation } from '../../i18n';

export interface StoreOverviewSectionProps {
  embedded?: boolean;
}

export function StoreOverviewSection({ embedded = false }: StoreOverviewSectionProps) {
  const { t } = useTranslation();

  const specList = (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="vice-editorial-rule space-y-2">
        <h2
          id="store-overview-heading"
          className="vice-font-comic text-[2.15rem] text-[var(--vice-text)] sm:text-[2.6rem]"
        >
          {t.home.overviewHeading}
        </h2>
        <p className="text-xs font-semibold text-[var(--vice-text-muted)]">
          {t.home.overviewEyebrow}
        </p>
      </div>

      <dl className="divide-y divide-[var(--vice-border-subtle)] border-y border-[var(--vice-border-strong)]">
        {t.home.overviewPillars.map((pillar) => (
          <div
            key={pillar.id}
            className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:gap-6 sm:py-5"
          >
            <dt className="sm:col-span-5">
              <h3 className="vice-display text-[0.98rem] font-extrabold leading-snug text-[var(--vice-text)]">
                {pillar.title}
              </h3>
            </dt>
            <dd className="text-[13.5px] font-medium leading-relaxed text-[var(--vice-text-soft)] sm:col-span-7">
              {pillar.description}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );

  if (embedded) {
    return (
      <section aria-labelledby="store-overview-heading" className="flex h-full flex-col">
        {specList}
      </section>
    );
  }

  return (
    <section
      aria-labelledby="store-overview-heading"
      className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-18 lg:px-8"
    >
      {specList}
    </section>
  );
}
