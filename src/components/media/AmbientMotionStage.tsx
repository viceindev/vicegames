import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  MOTION_MANIFEST,
  resolveAmbientVideoEligibility,
  type MotionSlotId,
} from '../../data/motionManifest';

export interface AmbientMotionStageProps {
  slotId?: MotionSlotId;
  posterSrc?: string | null;
  posterAlt: string;
  objectPositionClass?: string;
  eager?: boolean;
  decorative?: boolean;
  allowMobileVideo?: boolean;
  disableVideo?: boolean;
  className?: string;
  fallbackGradient?: string;
}

interface NavigatorWithConnection extends Navigator {
  connection?: {
    saveData?: boolean;
  };
}

function readIsMobileViewport(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(max-width: 767px)').matches;
}

function readSaveDataPreference(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as NavigatorWithConnection).connection?.saveData);
}

/**
 * Escenario audiovisual preparado para clips de Google Flow (MP4/WebM) con póster ilustrado.
 * - Respeta tanto la preferencia del sistema (`prefers-reduced-motion`) como el ajuste de VICE.
 * - Por defecto conserva póster estático en móvil (< 768px) y en modo ahorro de datos (`saveData`).
 * - Usa IntersectionObserver y visibilitychange para pausar/reanudar sin desmontar ni re-descargar.
 * - Si el slot está desactivado o falla la carga del video, conserva el póster ilustrado sin errores.
 */
export function AmbientMotionStage({
  slotId,
  posterSrc,
  posterAlt,
  objectPositionClass = 'object-center',
  eager = false,
  decorative = false,
  allowMobileVideo = false,
  disableVideo = false,
  className = '',
  fallbackGradient = 'linear-gradient(150deg, #0A0E1C 0%, #1F1842 55%, #2A5B8C 100%)',
}: AmbientMotionStageProps) {
  const { effectiveReducedMotion } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isInView, setIsInView] = useState(eager);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(readIsMobileViewport);
  const [saveDataEnabled] = useState<boolean>(readSaveDataPreference);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );
  const [imageFailed, setImageFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const spec = slotId ? MOTION_MANIFEST[slotId] : undefined;

  const canMountVideo = Boolean(
    spec &&
      resolveAmbientVideoEligibility({
        slotEnabled: spec.enabled,
        disableVideo,
        effectiveReducedMotion,
        isMobileViewport,
        allowMobileVideo,
        saveDataEnabled,
        videoFailed,
      }),
  );

  const shouldPlayVideo = canMountVideo && isInView && !isPageHidden;

  useEffect(() => {
    setImageFailed(false);
    setVideoFailed(false);
    setVideoReady(false);
  }, [slotId, posterSrc]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibility = () => {
      setIsPageHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const target = containerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { rootMargin: '140px 0px' },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !canMountVideo) return;

    videoEl.muted = true;
    videoEl.defaultMuted = true;

    if (videoEl.readyState >= 3) {
      setVideoReady(true);
    }

    if (!shouldPlayVideo) {
      if (!videoEl.paused) {
        videoEl.pause();
      }
      return;
    }

    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Algunos navegadores bloquean autoplay bajo ahorro de energía; el póster sigue visible.
      });
    }
  }, [canMountVideo, shouldPlayVideo]);

  const hasPoster = Boolean(posterSrc && posterSrc.trim().length > 0 && !imageFailed);
  const webmSrc =
    isMobileViewport && spec?.mobileWebm ? spec.mobileWebm : spec?.desktopWebm;
  const mp4Src =
    isMobileViewport && spec?.mobileMp4 ? spec.mobileMp4 : spec?.desktopMp4;
  const hasAnyVideoSource = Boolean(webmSrc || mp4Src);

  return (
    <div
      ref={containerRef}
      data-motion-slot={slotId ?? 'poster-only'}
      data-stage-mode={
        canMountVideo && videoReady
          ? 'flow-video'
          : hasPoster
            ? 'cinematic-artwork'
            : 'atmospheric-fallback'
      }
      className={`relative h-full w-full overflow-hidden bg-[#0A0E1C] ${className}`}
    >
      {hasPoster && posterSrc ? (
        <img
          src={posterSrc}
          alt={decorative ? '' : posterAlt}
          aria-hidden={decorative ? true : undefined}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="sync"
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${objectPositionClass}`}
        />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{ background: fallbackGradient }}
        />
      )}

      {canMountVideo && spec && hasAnyVideoSource && (
        <video
          ref={videoRef}
          autoPlay={shouldPlayVideo}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload={eager ? 'auto' : 'none'}
          tabIndex={-1}
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${objectPositionClass} ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {webmSrc && (
            <source
              src={webmSrc}
              type="video/webm"
              onError={!mp4Src ? () => setVideoFailed(true) : undefined}
            />
          )}
          {mp4Src && (
            <source
              src={mp4Src}
              type="video/mp4"
              onError={() => setVideoFailed(true)}
            />
          )}
        </video>
      )}
    </div>
  );
}
