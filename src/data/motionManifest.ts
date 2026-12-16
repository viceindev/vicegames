export type MotionSlotId =
  | 'hero-citadel'
  | 'campaign-vault'
  | 'giftcards-vault'
  | 'game-worlds';

export interface MotionVideoAssetSpec {
  id: MotionSlotId;
  priority: 'primary' | 'optional';
  title: string;
  placement: string;
  /**
   * Activar en `true` únicamente cuando el archivo real renderizado con Google Flow
   * esté disponible localmente en el proyecto.
   */
  enabled: boolean;
  desktopWebm?: string;
  desktopMp4: string;
  mobileWebm?: string;
  mobileMp4?: string;
  aspectRatio: string;
  durationSec: number;
  maxWeightMb: number;
  flowPrompt: string;
}

export interface AmbientVideoEligibilityInput {
  slotEnabled: boolean;
  disableVideo: boolean;
  effectiveReducedMotion: boolean;
  isMobileViewport: boolean;
  allowMobileVideo: boolean;
  saveDataEnabled: boolean;
  videoFailed: boolean;
}

export function resolveAmbientVideoEligibility({
  slotEnabled,
  disableVideo,
  effectiveReducedMotion,
  isMobileViewport,
  allowMobileVideo,
  saveDataEnabled,
  videoFailed,
}: AmbientVideoEligibilityInput): boolean {
  if (
    !slotEnabled ||
    disableVideo ||
    effectiveReducedMotion ||
    saveDataEnabled ||
    videoFailed
  ) {
    return false;
  }
  if (isMobileViewport && !allowMobileVideo) {
    return false;
  }
  return true;
}

/**
 * Manifiesto audiovisual preparado para integrar loops producidos externamente con Google Flow.
 * Prioridad única inicial: `hero-citadel` (loop sutil de 6s con cámara fija).
 * En móvil y cuando `prefers-reduced-motion` o el ajuste de VICE estén activos,
 * `AmbientMotionStage` conserva automáticamente el póster ilustrado de alta definición.
 */
export const MOTION_MANIFEST: Record<MotionSlotId, MotionVideoAssetSpec> = {
  'hero-citadel': {
    id: 'hero-citadel',
    priority: 'primary',
    title: 'Ciudadela VICE — Loop Ambiental Principal (Google Flow)',
    placement: 'Homepage · Hero principal (Desktop/Tablet 16:9 · móvil conserva póster estático)',
    enabled: true,
    desktopMp4: '/assets/aistudio/Citadel_cinematic_animation_project_0a412687_1080p_ce7a5f0c.mp4',
    aspectRatio: '16:9',
    durationSec: 6,
    maxWeightMb: 7.5,
    flowPrompt:
      'Animate this exact illustrated citadel scene into a seamless 6-second ambient loop on a strictly locked tripod camera (zero pan, zero zoom, zero camera shake). Keep every stone wall, arch, violet cliff, and navy ink outline completely faithful to the reference image. Animate only natural micro-motion: cyan waterfalls cascading steadily with gentle spray shimmer, bright cumulus clouds drifting slowly left-to-right across the azure sky, violet citadel flags rippling softly in the wind, and subtle breeze swaying the foreground botanical leaves. Editorial comic-gouache finish, seamless loop frame-1 to last-frame, zero characters, zero text, zero logos, zero UI overlays.',
  },
  'campaign-vault': {
    id: 'campaign-vault',
    priority: 'optional',
    title: 'Bóveda VICE — Loop Editorial Opcional',
    placement: 'Homepage · Banner de venta directa en ARS',
    enabled: false,
    desktopWebm: '/media/flow/vice-campaign-vault.webm',
    desktopMp4: '/media/flow/vice-campaign-vault.mp4',
    aspectRatio: '4:5',
    durationSec: 5,
    maxWeightMb: 2.5,
    flowPrompt:
      'Seamless 5-second atmospheric loop of the VICE citadel vault interior at twilight on a locked camera: gentle cyan mist drifting across stone arches, soft golden rim shimmer on violet pillars, comic-gouache editorial painting, zero text or logos.',
  },
  'giftcards-vault': {
    id: 'giftcards-vault',
    priority: 'optional',
    title: 'Bóveda Gift Cards — Loop Opcional',
    placement: 'Landing /gift-cards · Encabezado',
    enabled: false,
    desktopWebm: '/media/flow/vice-giftcards-vault.webm',
    desktopMp4: '/media/flow/vice-giftcards-vault.mp4',
    aspectRatio: '16:9',
    durationSec: 6,
    maxWeightMb: 3,
    flowPrompt:
      'Seamless 6-second loop inside a luminous illustrated dark-navy vault on a locked camera: blank iridescent cards hovering gently with soft cyan and violet rim light, comic-gouache editorial style, zero logos or text.',
  },
  'game-worlds': {
    id: 'game-worlds',
    priority: 'optional',
    title: 'Mundos de Videojuegos — Loop Opcional',
    placement: 'Portada de videojuego /juego/:slug',
    enabled: false,
    desktopWebm: '/media/flow/vice-game-world-ambient.webm',
    desktopMp4: '/media/flow/vice-game-world-ambient.mp4',
    aspectRatio: '16:9',
    durationSec: 5,
    maxWeightMb: 3,
    flowPrompt:
      'Seamless 5-second locked-camera ambient drift over stylized comic-gouache gaming landscapes with soft clouds and gentle light dust, zero characters, zero logos or text.',
  },
};
