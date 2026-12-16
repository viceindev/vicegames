import { HelpCircle, Settings, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../i18n';
import { Link } from '../../router';
import { VICE_FOOTER_TERRAIN_ART } from '../home/ViceComicArtwork';
import { ViceLogoSlot } from '../ui/ViceLogoSlot';

export function Footer() {
  const { t, arsOnlyNotice } = useTranslation();

  return (
    <footer className="vice-surface-navy relative mt-auto overflow-hidden border-t border-[rgba(244,242,250,0.12)] bg-[#080B16] text-[#F4F2FA]">
      {/* Arte de cierre panorámico de VICE integrado a bajo contraste */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={VICE_FOOTER_TERRAIN_ART}
          alt=""
          loading="lazy"
          decoding="async"
          width={1600}
          height={600}
          className="h-full w-full object-cover object-bottom opacity-[0.22]"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(8, 11, 22, 0.96) 0%, rgba(12, 16, 34, 0.84) 48%, rgba(8, 11, 22, 0.92) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-44 opacity-50"
          style={{
            background:
              'radial-gradient(ellipse 60% 80% at 18% 0%, rgba(107, 63, 160, 0.38) 0%, rgba(47, 212, 224, 0.14) 48%, rgba(8, 11, 22, 0) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Identidad y alcance comercial */}
          <div className="space-y-4 md:col-span-5">
            <Link
              to="/"
              aria-label={t.common.brandHomeAria}
              className="inline-flex items-center rounded-[10px] transition-opacity duration-150 hover:opacity-90"
            >
              <ViceLogoSlot surface="navy" size="md" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#C6C9DE]">
              {t.footer.brandDescription}
            </p>
            <p className="inline-flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.04em] text-[#2FD4E0]">
              <span>{t.footer.badgeArgentina}</span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span>{t.footer.badgeDigital}</span>
              <span aria-hidden="true" className="opacity-45">
                ·
              </span>
              <span>{t.footer.badgeDirect}</span>
            </p>
          </div>

          {/* Navegación del sitio */}
          <div className="space-y-3.5 md:col-span-3">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.11em] text-[#F7C948]">
              {t.footer.storeHeading}
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link
                  to="/"
                  className="text-[#F4F2FA]/86 transition-colors hover:text-[#F7C948]"
                >
                  {t.footer.linkHome}
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo"
                  className="text-[#F4F2FA]/86 transition-colors hover:text-[#F7C948]"
                >
                  {t.footer.linkCatalog}
                </Link>
              </li>
              <li>
                <Link
                  to="/gift-cards"
                  className="text-[#F4F2FA]/86 transition-colors hover:text-[#F7C948]"
                >
                  {t.footer.linkGiftCards}
                </Link>
              </li>
              <li>
                <Link
                  to="/carrito"
                  className="text-[#F4F2FA]/86 transition-colors hover:text-[#F7C948]"
                >
                  {t.footer.linkCart}
                </Link>
              </li>
              <li>
                <Link
                  to="/cuenta"
                  className="text-[#F4F2FA]/86 transition-colors hover:text-[#F7C948]"
                >
                  {t.footer.linkAccount}
                </Link>
              </li>
            </ul>
          </div>

          {/* Soporte, preferencias y operación */}
          <div className="space-y-3.5 md:col-span-4">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.11em] text-[#F7C948]">
              {t.footer.supportHeading}
            </h2>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link
                  to="/ayuda"
                  className="inline-flex items-center gap-2 text-[#F4F2FA]/88 transition-colors hover:text-[#F7C948]"
                >
                  <HelpCircle className="h-4 w-4 text-[#2FD4E0]" aria-hidden="true" />
                  <span>{t.footer.linkHelp}</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/ajustes"
                  className="inline-flex items-center gap-2 text-[#F4F2FA]/88 transition-colors hover:text-[#F7C948]"
                >
                  <Settings className="h-4 w-4 text-[#B89CE8]" aria-hidden="true" />
                  <span>{t.footer.linkSettings}</span>
                </Link>
              </li>
            </ul>

            <div className="rounded-[14px] border border-[rgba(244,242,250,0.12)] bg-[rgba(18,24,48,0.72)] p-3.5 text-xs leading-relaxed text-[#C6C9DE]">
              <p className="inline-flex items-center gap-1.5 font-bold text-[#F4F2FA]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F7C948]" aria-hidden="true" />
                <span>{t.footer.transparentTitle}</span>
              </p>
              <p className="mt-1">{t.footer.transparentBody}</p>
              <p className="mt-1.5 font-semibold text-[#F7C948]">{arsOnlyNotice}</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[rgba(244,242,250,0.12)] pt-6 text-xs text-[#969CB8] sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.copyright}</p>
          <p>{t.footer.operatorTagline}</p>
        </div>
      </div>
    </footer>
  );
}
