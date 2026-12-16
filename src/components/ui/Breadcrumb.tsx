import { ChevronRight } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({
  items,
  tone = 'auto',
  className = '',
}: {
  items: BreadcrumbItem[];
  tone?: 'auto' | 'light' | 'dark';
  className?: string;
}) {
  const { t } = useTranslation();
  const isForcedDark = tone === 'dark';

  return (
    <nav aria-label={t.navigation.breadcrumbAria} className={className || 'mb-4'}>
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-sm font-medium ${
          isForcedDark ? 'text-[var(--vice-cream)]/72' : 'text-[var(--vice-text-muted)]'
        }`}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isForcedDark
                      ? 'text-[var(--vice-cream)]/40'
                      : 'text-[var(--vice-text-muted)]/60'
                  }`}
                  aria-hidden="true"
                />
              )}
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`transition-colors ${
                    isForcedDark
                      ? 'hover:text-[var(--vice-yellow)]'
                      : 'hover:text-[var(--vice-text)]'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={
                    isLast
                      ? isForcedDark
                        ? 'font-bold text-[var(--vice-cream)]'
                        : 'font-bold text-[var(--vice-text)]'
                      : ''
                  }
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
