import { ArrowLeft, ArrowRight, Gift } from 'lucide-react';
import { useEffect, useState } from 'react';
import { VICE_NOTFOUND_PORTAL_ART } from '../components/home/ViceComicArtwork';
import { Card, getButtonClasses } from '../components/ui';
import { useTranslation } from '../i18n';
import { Link } from '../router';

export interface NotFoundPageProps {
  attemptedPath: string;
}

export function NotFoundPage({ attemptedPath }: NotFoundPageProps) {
  const { t } = useTranslation();
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    document.title = t.notFound.documentTitle;
  }, [t.notFound.documentTitle]);

  return (
    <div className="mx-auto max-w-[980px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <Card
        tone="paper"
        variant="elevated"
        padding="lg"
        className="grid grid-cols-1 items-center gap-8 md:grid-cols-12"
      >
        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-[18px] border border-[var(--vice-border)] bg-[#0A0E1C] shadow-[var(--vice-shadow-md)]">
            {!imageFailed ? (
              <img
                src={VICE_NOTFOUND_PORTAL_ART}
                alt={t.notFound.imageAlt}
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="aspect-[4/3] h-full w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center bg-[var(--vice-sky-tint)]">
                <span className="vice-font-comic text-5xl text-[var(--vice-text)]">404</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 md:col-span-7">
          <span className="inline-flex rounded-[8px] bg-[var(--vice-yellow)] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.07em] text-[#141B34]">
            {t.notFound.badge}
          </span>

          <h1 className="vice-font-comic text-[2.2rem] text-[var(--vice-text)] sm:text-[2.8rem]">
            {t.notFound.heading}
          </h1>

          <p className="text-sm font-medium leading-relaxed text-[var(--vice-text-soft)]">
            {t.notFound.descriptionPrefix}{' '}
            <code className="rounded-[6px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-xs font-bold text-[var(--vice-text)]">
              {attemptedPath}
            </code>{' '}
            {t.notFound.descriptionSuffix}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link to="/" className={getButtonClasses({ variant: 'yellow' })}>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.notFound.backHomeCta}</span>
            </Link>
            <Link to="/catalogo" className={getButtonClasses({ variant: 'outline' })}>
              <span>{t.notFound.viewCatalogCta}</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
            <Link to="/gift-cards" className={getButtonClasses({ variant: 'ghost', size: 'sm' })}>
              <Gift className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.notFound.giftCardsCta}</span>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}
