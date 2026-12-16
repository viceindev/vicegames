import viceLogoDarkTransparent from '../../assets/brand/vice-logo-dark-transparent.png';
import viceLogoLightTransparent from '../../assets/brand/vice-logo-light-transparent.png';

export type ViceLogoSurface = 'light' | 'navy';
export type ViceLogoSize = 'sm' | 'md' | 'lg';

export interface ViceLogoSlotProps {
  surface?: ViceLogoSurface;
  size?: ViceLogoSize;
  className?: string;
}

const SIZE_CLASSES: Record<ViceLogoSize, string> = {
  sm: 'h-[34px] sm:h-[40px]',
  md: 'h-[44px] sm:h-[50px]',
  lg: 'h-[56px] sm:h-[64px]',
};

/**
 * Logotipo oficial de VICE con fondo completamente transparente.
 * Utiliza recortes alfa exactos del wordmark original en tinta navy (#141B34)
 * para superficies claras y crema cálida (#FAF5E8) para superficies oscuras.
 */
export function ViceLogoSlot({
  surface = 'light',
  size = 'sm',
  className = '',
}: ViceLogoSlotProps) {
  const isDarkSurface = surface === 'navy';
  const src = isDarkSurface ? viceLogoLightTransparent : viceLogoDarkTransparent;

  return (
    <span
      className={`inline-flex shrink-0 items-center select-none ${className}`}
      data-brand-slot="vice-official-logo"
      data-brand-surface={surface}
    >
      <img
        src={src}
        alt="VICE"
        decoding="sync"
        className={`w-auto object-contain ${SIZE_CLASSES[size]} ${
          isDarkSurface
            ? 'drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]'
            : 'drop-shadow-[0_1px_0_rgba(255,253,248,0.65)]'
        }`}
      />
    </span>
  );
}
