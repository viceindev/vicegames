import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import type { Game, Product } from '../../types/catalog';
import { resolveProductPassSpec } from '../../utils/catalogPresentation';

export interface ProductEditorialPassProps {
  product?: Pick<
    Product,
    'productKind' | 'badgeCode' | 'unitLabel' | 'region' | 'regionShort'
  > &
    Partial<Pick<Product, 'slug'>>;
  game?: Pick<Game, 'visualSpec'>;
  gameSlug: string;
  gameName: string;
  productName: string;
  region: string;
  deliveryType: Product['deliveryType'];
  startingPriceLabel?: string;
  variantCount?: number;
  size?: 'compact' | 'card' | 'showcase';
  className?: string;
}

/**
 * Voucher tipográfico minimalista de VICE para SKUs digitales.
 * Superficie limpia con acento cromático contenido, código de denominación y región.
 */
export function ProductEditorialPass({
  product,
  game,
  gameName,
  productName,
  region,
  deliveryType,
  startingPriceLabel,
  variantCount,
  size = 'card',
  className = '',
}: ProductEditorialPassProps) {
  const { theme } = useTheme();
  const { language, t } = useTranslation();
  const isDark = theme === 'dark';

  const spec = resolveProductPassSpec(
    product ?? {
      productKind: 'CURRENCY',
      badgeCode: 'ARS',
      unitLabel: 'PRODUCTO DIGITAL',
      region,
      regionShort: region,
    },
    game,
    language,
  );

  if (size === 'compact') {
    return (
      <div
        aria-label={t.products.passAriaLabel(gameName)}
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] border p-2.5 ${
          isDark
            ? 'border-[rgba(244,242,250,0.14)] bg-[#10162C] text-[#F4F2FA]'
            : 'border-[rgba(20,27,52,0.14)] bg-[#F5EFE2] text-[#141B34]'
        } ${className}`}
      >
        <span
          className="h-1.5 w-6 rounded-full"
          style={{ backgroundColor: spec.accentHex }}
        />
        <div>
          <p className="vice-display text-lg font-black leading-none tracking-[-0.02em]">
            {spec.badgeCode}
          </p>
          <p
            className={`mt-0.5 truncate text-[9px] font-bold ${
              isDark ? 'text-[#C6C9DE]' : 'text-[#525B78]'
            }`}
          >
            {spec.regionShort}
          </p>
        </div>
      </div>
    );
  }

  const isShowcase = size === 'showcase';

  return (
    <div
      data-product-kind={spec.productKind}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${
        isDark ? 'bg-[#0F152A] text-[#F4F2FA]' : 'bg-[#F5EFE2] text-[#141B34]'
      } ${isShowcase ? 'p-6 sm:p-8' : 'p-4 sm:p-5'} ${className}`}
    >
      {/* Acento cromático sutil en esquina superior derecha */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isDark
            ? `radial-gradient(circle at 95% 5%, ${spec.surfaceTint} 0%, transparent 58%)`
            : `radial-gradient(circle at 95% 5%, ${spec.surfaceTint} 0%, transparent 60%)`,
        }}
      />

      {/* Línea superior: Universo + Región */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: spec.accentHex }}
          />
          <span
            className={`truncate text-xs font-bold ${
              isDark ? 'text-[#D7D3C8]' : 'text-[#2B3350]'
            }`}
          >
            {gameName}
          </span>
        </span>

        <span
          className={`shrink-0 text-[11px] font-bold ${
            isDark ? 'text-[#9BA6C4]' : 'text-[#505975]'
          }`}
        >
          {spec.regionShort}
        </span>
      </div>

      {/* Monograma central limpio */}
      <div className={isShowcase ? 'relative z-10 my-6 sm:my-10' : 'relative z-10 my-3'}>
        <p
          className={`vice-display font-black tracking-[-0.035em] leading-[0.92] ${
            isShowcase ? 'text-5xl sm:text-6xl' : 'text-[2.15rem] sm:text-[2.4rem]'
          }`}
        >
          {spec.badgeCode}
        </p>

        {isShowcase && (
          <p
            className={`mt-2.5 max-w-sm text-sm font-medium leading-snug ${
              isDark ? 'text-[#C6C9DE]' : 'text-[#2B3350]'
            }`}
          >
            {productName}
          </p>
        )}
      </div>

      {/* Pie minimalista */}
      <div
        className={`relative z-10 flex items-center justify-between gap-2 border-t pt-2.5 ${
          isDark ? 'border-[rgba(244,242,250,0.1)]' : 'border-[rgba(20,27,52,0.1)]'
        }`}
      >
        <span
          className={`truncate text-[11px] font-semibold ${
            isDark ? 'text-[#9BA6C4]' : 'text-[#505975]'
          }`}
        >
          {spec.unitLabel}
          {isShowcase && variantCount !== undefined
            ? ` · ${variantCount} ${
                variantCount === 1
                  ? t.common.denominationSingular
                  : t.common.denominationPlural
              }`
            : ''}
        </span>

        {startingPriceLabel ? (
          <span
            className="vice-tabular shrink-0 rounded-[6px] px-2.5 py-1 text-xs font-extrabold text-[#141B34]"
            style={{ backgroundColor: spec.accentHex }}
          >
            {startingPriceLabel}
          </span>
        ) : (
          <span
            className={`shrink-0 text-[11px] font-bold ${
              isDark ? 'text-[#D7D3C8]' : 'text-[#2B3350]'
            }`}
          >
            {deliveryType === 'AUTOMATIC' ? t.common.automaticShort : t.common.manualShort}
          </span>
        )}
      </div>
    </div>
  );
}
