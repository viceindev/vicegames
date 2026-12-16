import type { LocalImagePreviewAsset, MediaStorageAdapter } from '../types/admin';

export const ALLOWED_ADMIN_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const ALLOWED_ADMIN_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'] as const;

export const MAX_ADMIN_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MIN_ADMIN_IMAGE_DIMENSION_PX = 200;
export const MAX_ADMIN_IMAGE_DIMENSION_PX = 4096;

export type ImageValidationErrorCode =
  | 'INVALID_MIME_TYPE'
  | 'FILE_TOO_LARGE'
  | 'DIMENSIONS_TOO_SMALL'
  | 'DIMENSIONS_TOO_LARGE'
  | 'UNREADABLE_IMAGE';

export interface ImageValidationCheckResult {
  ok: boolean;
  errorCode?: ImageValidationErrorCode;
  errorMessage?: string;
}

export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFileMeta(meta: {
  name: string;
  type: string;
  size: number;
}): ImageValidationCheckResult {
  const normalizedType = meta.type.trim().toLowerCase();
  const normalizedName = meta.name.trim().toLowerCase();
  const hasAllowedExt = ALLOWED_ADMIN_IMAGE_EXTENSIONS.some((ext) =>
    normalizedName.endsWith(ext),
  );
  const hasAllowedMime = (ALLOWED_ADMIN_IMAGE_MIME_TYPES as readonly string[]).includes(
    normalizedType,
  );

  if (!hasAllowedMime && !hasAllowedExt) {
    return {
      ok: false,
      errorCode: 'INVALID_MIME_TYPE',
      errorMessage: 'Formato no permitido. Usá PNG, JPG o WebP.',
    };
  }

  if (normalizedType && !hasAllowedMime) {
    return {
      ok: false,
      errorCode: 'INVALID_MIME_TYPE',
      errorMessage: 'Formato no permitido. Usá PNG, JPG o WebP.',
    };
  }

  if (!Number.isFinite(meta.size) || meta.size <= 0 || meta.size > MAX_ADMIN_IMAGE_BYTES) {
    return {
      ok: false,
      errorCode: 'FILE_TOO_LARGE',
      errorMessage: `La imagen supera el límite de ${formatBytesCompact(MAX_ADMIN_IMAGE_BYTES)} (${formatBytesCompact(meta.size)}).`,
    };
  }

  return { ok: true };
}

export function validateImageDimensions(dimensions: {
  width: number;
  height: number;
}): ImageValidationCheckResult {
  const { width, height } = dimensions;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      ok: false,
      errorCode: 'UNREADABLE_IMAGE',
      errorMessage: 'No se pudieron leer las dimensiones de la imagen.',
    };
  }

  if (width < MIN_ADMIN_IMAGE_DIMENSION_PX || height < MIN_ADMIN_IMAGE_DIMENSION_PX) {
    return {
      ok: false,
      errorCode: 'DIMENSIONS_TOO_SMALL',
      errorMessage: `Resolución mínima requerida: ${MIN_ADMIN_IMAGE_DIMENSION_PX}×${MIN_ADMIN_IMAGE_DIMENSION_PX} px (recibido ${width}×${height} px).`,
    };
  }

  if (width > MAX_ADMIN_IMAGE_DIMENSION_PX || height > MAX_ADMIN_IMAGE_DIMENSION_PX) {
    return {
      ok: false,
      errorCode: 'DIMENSIONS_TOO_LARGE',
      errorMessage: `Resolución máxima admitida: ${MAX_ADMIN_IMAGE_DIMENSION_PX}×${MAX_ADMIN_IMAGE_DIMENSION_PX} px (recibido ${width}×${height} px).`,
    };
  }

  return { ok: true };
}

/**
 * Lee un File en el navegador, valida formato/peso/dimensiones y genera una
 * previsualización local sin almacenamiento remoto.
 */
export async function readAndValidateAdminImageFile(file: File): Promise<{
  ok: boolean;
  asset?: LocalImagePreviewAsset;
  errorCode?: ImageValidationErrorCode;
  errorMessage?: string;
}> {
  const metaCheck = validateImageFileMeta({
    name: file.name,
    type: file.type,
    size: file.size,
  });
  if (!metaCheck.ok) {
    return metaCheck;
  }

  if (typeof FileReader === 'undefined' || typeof Image === 'undefined') {
    return {
      ok: false,
      errorCode: 'UNREADABLE_IMAGE',
      errorMessage: 'La lectura de imágenes requiere un entorno de navegador activo.',
    };
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Invalid reader result'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  }).catch(() => null);

  if (!dataUrl) {
    return {
      ok: false,
      errorCode: 'UNREADABLE_IMAGE',
      errorMessage: 'No se pudo leer el archivo seleccionado.',
    };
  }

  const dimensions = await new Promise<{ width: number; height: number } | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });

  if (!dimensions) {
    return {
      ok: false,
      errorCode: 'UNREADABLE_IMAGE',
      errorMessage: 'El archivo no corresponde a una imagen válida.',
    };
  }

  const dimCheck = validateImageDimensions(dimensions);
  if (!dimCheck.ok) {
    return dimCheck;
  }

  return {
    ok: true,
    asset: {
      previewUrl: dataUrl,
      fileName: file.name,
      mimeType: file.type || 'image/webp',
      sizeBytes: file.size,
      width: dimensions.width,
      height: dimensions.height,
      storageMode: 'LOCAL_SESSION_PREVIEW',
      isRemotePersistent: false,
    },
  };
}

/**
 * Adaptador de almacenamiento local para Hito 1.10D.
 * Diseñado con la interfaz `MediaStorageAdapter` lista para reemplazarse por R2/S3 en Hito 2.0.
 */
export const localDemoMediaStorageAdapter: MediaStorageAdapter = {
  mode: 'LOCAL_DEMO',
  isRemotePersistent: false,
  prepareLocalPreview: readAndValidateAdminImageFile,
};
