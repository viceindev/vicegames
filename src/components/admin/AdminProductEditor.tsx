import {
  AlertTriangle,
  Info,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useState, type ChangeEvent } from 'react';
import { useTranslation } from '../../i18n';
import type { AdminProductUpsertInput } from '../../types/admin';
import type {
  Category,
  DeliveryType,
  Game,
  Product,
  ProductAvailability,
  ProductKind,
  ProductPublicationStatus,
  Variant,
} from '../../types/catalog';
import {
  formatBytesCompact,
  readAndValidateAdminImageFile,
} from '../../utils/adminImageValidation';
import {
  ADMIN_PRODUCT_KINDS,
  getAdaptiveProductFieldConfig,
  slugifyTitle,
} from '../../utils/adminValidation';

const PLATFORM_OPTIONS = ['PC', 'Consolas', 'Móvil'] as const;

export interface AdminProductEditorProps {
  initialProduct?: Product;
  initialGameSlug?: string;
  games: readonly Game[];
  categories: readonly Category[];
  onSave: (input: AdminProductUpsertInput) => { ok: boolean; error?: string };
  onClose: () => void;
}

export function AdminProductEditor({
  initialProduct,
  initialGameSlug,
  games,
  categories,
  onSave,
  onClose,
}: AdminProductEditorProps) {
  const { t } = useTranslation();
  const isEditing = Boolean(initialProduct);

  const defaultGameSlug =
    initialProduct?.gameSlug || initialGameSlug || games[0]?.slug || 'valorant';
  const defaultGame = games.find((g) => g.slug === defaultGameSlug);

  const [name, setName] = useState(initialProduct?.name ?? '');
  const [slug, setSlug] = useState(initialProduct?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(initialProduct));
  const [gameSlug, setGameSlug] = useState(defaultGameSlug);
  const [categoryId, setCategoryId] = useState(() => {
    if (initialProduct?.categoryId) return initialProduct.categoryId;
    const gameMatch =
      defaultGame &&
      categories.find(
        (c) =>
          c.scope === 'GAME' &&
          (c.gameId === defaultGame.id || c.gameIds?.includes(defaultGame.id)),
      );
    const globalFallback = categories.find((c) => c.scope === 'GLOBAL');
    return gameMatch?.id ?? globalFallback?.id ?? categories[0]?.id ?? '';
  });
  const [productKind, setProductKind] = useState<ProductKind>(
    initialProduct?.productKind ??
      (defaultGameSlug === 'counter-strike-2' ? 'DIGITAL_ITEM' : 'CURRENCY'),
  );
  const [badgeCode, setBadgeCode] = useState(
    initialProduct?.badgeCode ?? defaultGame?.visualSpec.emblemCode ?? 'VICE',
  );
  const [unitLabel, setUnitLabel] = useState(
    initialProduct?.unitLabel ?? 'PRODUCTO DIGITAL',
  );
  const [unitQuantityLabel, setUnitQuantityLabel] = useState(
    initialProduct?.unitQuantityLabel ?? '',
  );
  const [shortDescription, setShortDescription] = useState(
    initialProduct?.shortDescription ?? initialProduct?.description ?? '',
  );
  const [fullDescription, setFullDescription] = useState(
    initialProduct?.fullDescription ?? '',
  );
  const [tagsText, setTagsText] = useState(
    initialProduct?.tags?.join(', ') ?? '',
  );
  const [isFeatured, setIsFeatured] = useState(initialProduct?.isFeatured ?? false);
  const [primaryImageUrl, setPrimaryImageUrl] = useState(
    initialProduct?.primaryImageUrl ?? '',
  );
  const [galleryUrlsText, setGalleryUrlsText] = useState(
    initialProduct?.galleryImages?.join('\n') ?? '',
  );
  const [imageUploadMeta, setImageUploadMeta] = useState<string | null>(null);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);

  const [deliveryType, setDeliveryType] = useState<DeliveryType>(
    initialProduct?.deliveryType ?? 'AUTOMATIC',
  );
  const [estimatedDeliveryText, setEstimatedDeliveryText] = useState(
    initialProduct?.estimatedDeliveryText ??
      'Entrega automática al acreditarse el pago',
  );
  const [availability, setAvailability] = useState<ProductAvailability>(
    initialProduct?.availability ?? 'AVAILABLE',
  );
  const [publicationStatus, setPublicationStatus] = useState<ProductPublicationStatus>(
    initialProduct?.publicationStatus ??
      (initialProduct ? (initialProduct.isActive ? 'PUBLISHED' : 'PAUSED') : 'DRAFT'),
  );

  const [region, setRegion] = useState(initialProduct?.region ?? 'Argentina / Global');
  const [regionShort, setRegionShort] = useState(
    initialProduct?.regionShort ?? 'AR · GLOBAL',
  );
  const [platforms, setPlatforms] = useState<string[]>(
    initialProduct?.platforms
      ? [...initialProduct.platforms]
      : defaultGame
        ? [...defaultGame.platforms]
        : ['PC'],
  );
  const [compatibilityNote, setCompatibilityNote] = useState(
    initialProduct?.compatibilityNote ??
      'Producto digital compatible con cuentas de Argentina.',
  );
  const [restrictions, setRestrictions] = useState(
    initialProduct?.restrictions ??
      'Verificá región y plataforma antes de confirmar. VICE nunca solicita contraseñas.',
  );

  const [variants, setVariants] = useState<Variant[]>(
    initialProduct?.variants && initialProduct.variants.length > 0
      ? initialProduct.variants.map((v) => ({ ...v }))
      : [
          {
            id: `var-new-${Date.now()}`,
            productId: initialProduct?.id ?? 'pending',
            name: 'Edición Estándar',
            priceArs: 9500,
            isActive: true,
          },
        ],
  );

  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedGame = useMemo(
    () => games.find((g) => g.slug === gameSlug),
    [games, gameSlug],
  );

  const availableCategories = useMemo(() => {
    return categories.filter((cat) => {
      if (cat.scope === 'GLOBAL') return true;
      if (!selectedGame) return true;
      return (
        cat.gameId === selectedGame.id ||
        Boolean(cat.gameIds?.includes(selectedGame.id))
      );
    });
  }, [categories, selectedGame]);

  const adaptive = useMemo(
    () => getAdaptiveProductFieldConfig(productKind, gameSlug),
    [productKind, gameSlug],
  );

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) {
      setSlug(slugifyTitle(value));
    }
  };

  const handleGameChange = (nextGameSlug: string) => {
    setGameSlug(nextGameSlug);
    const nextGame = games.find((g) => g.slug === nextGameSlug);
    if (nextGame) {
      if (!isEditing) {
        setBadgeCode(nextGame.visualSpec.emblemCode);
        setPlatforms([...nextGame.platforms]);
      }
      const gameMatch = categories.find(
        (c) =>
          c.scope === 'GAME' &&
          (c.gameId === nextGame.id || Boolean(c.gameIds?.includes(nextGame.id))),
      );
      const globalFallback = categories.find((c) => c.scope === 'GLOBAL');
      const compatibleCat = gameMatch ?? globalFallback;
      if (compatibleCat) {
        setCategoryId(compatibleCat.id);
      }
    }
  };

  const handleImageFileSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageUploadError(null);
    const res = await readAndValidateAdminImageFile(file);
    if (!res.ok || !res.asset) {
      setImageUploadError(res.errorMessage ?? 'Imagen inválida');
      return;
    }
    setPrimaryImageUrl(res.asset.previewUrl);
    setImageUploadMeta(
      `${res.asset.fileName} · ${res.asset.width}×${res.asset.height} px · ${formatBytesCompact(res.asset.sizeBytes)}`,
    );
  };

  const togglePlatform = (platform: string) => {
    setPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform],
    );
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        id: `var-new-${Date.now()}-${prev.length + 1}`,
        productId: initialProduct?.id ?? 'pending',
        name: `Opción ${prev.length + 1}`,
        priceArs: 12000,
        isActive: true,
      },
    ]);
  };

  const updateVariant = (index: number, patch: Partial<Variant>) => {
    setVariants((prev) =>
      prev.map((v, idx) => (idx === index ? { ...v, ...patch } : v)),
    );
  };

  const removeVariant = (index: number) => {
    setVariants((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev));
  };

  const handleSubmit = (overrideStatus?: ProductPublicationStatus) => {
    setSubmitError(null);
    const finalStatus = overrideStatus ?? publicationStatus;
    const galleryList = galleryUrlsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const tagsList = tagsText
      .split(',')
      .map((tItem) => tItem.trim())
      .filter(Boolean);

    const res = onSave({
      id: initialProduct?.id,
      categoryId,
      gameSlug,
      slug,
      name,
      description: shortDescription || fullDescription,
      shortDescription,
      fullDescription,
      productKind,
      badgeCode,
      unitLabel,
      unitQuantityLabel,
      region,
      regionShort,
      platforms,
      compatibilityNote,
      restrictions,
      deliveryType,
      estimatedDeliveryText,
      availability,
      publicationStatus: finalStatus,
      primaryImageUrl,
      galleryImages: galleryList,
      tags: tagsList,
      isFeatured,
      variants,
    });

    if (!res.ok) {
      setSubmitError(res.error ?? 'Error al guardar el producto.');
    }
  };

  return (
    <div
      data-testid="admin-product-editor"
      className="rounded-[20px] border-2 border-[var(--vice-navy)] bg-[var(--vice-surface)] p-5 shadow-[var(--vice-shadow-lg)] sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--vice-border-subtle)] pb-4">
        <h2 className="vice-display text-xl font-extrabold text-[var(--vice-text)]">
          {isEditing ? t.admin.products.formTitleEdit : t.admin.products.formTitleNew}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.admin.products.formClose}</span>
        </button>
      </div>

      {submitError && (
        <div
          role="alert"
          data-testid="admin-product-error"
          className="mb-5 flex items-start gap-2.5 rounded-[12px] border border-[var(--vice-orange)] bg-[var(--vice-orange-tint)] px-4 py-3 text-xs font-bold text-[var(--vice-text)]"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-orange)]" aria-hidden="true" />
          <p>{submitError}</p>
        </div>
      )}

      <div className="space-y-6">
        {/* Bloque 1: Identificación y universo */}
        <section className="space-y-4 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 sm:p-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
            {t.admin.products.blockIdentification}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldName}
              </label>
              <input
                type="text"
                data-testid="admin-prod-name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="vice-input min-h-[42px] text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldSlug}
              </label>
              <input
                type="text"
                data-testid="admin-prod-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="vice-input min-h-[42px] font-mono text-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldGame}
              </label>
              <select
                data-testid="admin-prod-game"
                value={gameSlug}
                onChange={(e) => handleGameChange(e.target.value)}
                className="vice-select min-h-[42px] text-sm"
              >
                {games.map((g) => (
                  <option key={g.id} value={g.slug}>
                    {g.name} ({g.publisher})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldCategory}
              </label>
              <select
                data-testid="admin-prod-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="vice-select min-h-[42px] text-sm"
              >
                {(availableCategories.length > 0 ? availableCategories : categories).map(
                  (c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.scope === 'GLOBAL' ? '(Global)' : ''}
                    </option>
                  ),
                )}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldType}
              </label>
              <select
                data-testid="admin-prod-kind"
                value={productKind}
                onChange={(e) => setProductKind(e.target.value as ProductKind)}
                className="vice-select min-h-[42px] text-sm"
              >
                {ADMIN_PRODUCT_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {t.common.productKindLabels[kind]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.products.fieldBadgeCode}
                </label>
                <input
                  type="text"
                  value={badgeCode}
                  onChange={(e) => setBadgeCode(e.target.value)}
                  className="vice-input min-h-[42px] text-xs font-extrabold uppercase"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.products.fieldUnitLabel}
                </label>
                <input
                  type="text"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  className="vice-input min-h-[42px] text-xs font-bold uppercase"
                />
              </div>
            </div>
          </div>

          {(adaptive.showCurrencyUnitField || adaptive.showDurationOrSeasonField) && (
            <div data-testid="admin-adaptive-unit-field">
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldUnitQty}
              </label>
              <input
                type="text"
                value={unitQuantityLabel}
                onChange={(e) => setUnitQuantityLabel(e.target.value)}
                placeholder={adaptive.recommendedUnitPlaceholder}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>
          )}

          {adaptive.showSteamTransferabilityNotice && (
            <div
              data-testid="admin-steam-compliance-notice"
              className="flex items-start gap-2 rounded-[12px] border border-[rgba(79,168,232,0.4)] bg-[var(--vice-sky-tint)] px-3.5 py-2.5 text-xs font-bold text-[var(--vice-text)]"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-sky)]" aria-hidden="true" />
              <p>{t.admin.products.steamNotice}</p>
            </div>
          )}

          {adaptive.showSupercellCredentialNotice && (
            <div
              data-testid="admin-supercell-compliance-notice"
              className="flex items-start gap-2 rounded-[12px] border border-[rgba(247,201,72,0.45)] bg-[var(--vice-yellow-tint)] px-3.5 py-2.5 text-xs font-bold text-[var(--vice-text)]"
            >
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--vice-text-accent-gold)]"
                aria-hidden="true"
              />
              <p>{t.admin.products.supercellNotice}</p>
            </div>
          )}
        </section>

        {/* Bloque 2: Presentación visual y galería */}
        <section className="space-y-4 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 sm:p-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
            {t.admin.products.blockPresentation}
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.products.fieldShortDesc}
                </label>
                <textarea
                  rows={2}
                  data-testid="admin-prod-short-desc"
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="vice-input py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.products.fieldFullDesc}
                </label>
                <textarea
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  className="vice-input py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                  {t.admin.products.fieldTags}
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Entrega rápida, ARS, LAS"
                  className="vice-input min-h-[40px] text-sm"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-extrabold text-[var(--vice-text)]">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-[var(--vice-navy)]"
                />
                <span>{t.admin.products.fieldFeatured}</span>
              </label>
            </div>

            <div className="space-y-3 md:col-span-5">
              <p className="text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldPrimaryImage}
              </p>

              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-3 py-3 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]">
                <Upload className="h-4 w-4 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
                <span>{t.admin.products.fieldImageUploadHint}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  data-testid="admin-prod-image-input"
                  onChange={handleImageFileSelect}
                  className="sr-only"
                />
              </label>

              {imageUploadError && (
                <p
                  role="alert"
                  data-testid="admin-prod-image-error"
                  className="text-xs font-bold text-[var(--vice-orange)]"
                >
                  {imageUploadError}
                </p>
              )}

              {primaryImageUrl && (
                <div className="space-y-2 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-2.5">
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[8px] bg-[var(--vice-bg-alt)]">
                    <img
                      src={primaryImageUrl}
                      alt={name || 'Preview'}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {imageUploadMeta && (
                    <p className="text-[11px] font-semibold text-[var(--vice-text-soft)]">
                      {imageUploadMeta}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setPrimaryImageUrl('');
                      setImageUploadMeta(null);
                    }}
                    className="cursor-pointer text-[11px] font-extrabold text-[var(--vice-orange)] underline-offset-4 hover:underline"
                  >
                    {t.admin.products.fieldClearImage}
                  </button>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--vice-text-muted)]">
                  {t.admin.products.fieldImageUrlOptional}
                </label>
                <input
                  type="text"
                  value={primaryImageUrl.startsWith('data:') ? '' : primaryImageUrl}
                  onChange={(e) => {
                    setImageUploadMeta(null);
                    setPrimaryImageUrl(e.target.value);
                  }}
                  placeholder="/src/assets/images/..."
                  className="vice-input min-h-[38px] text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--vice-text-muted)]">
                  {t.admin.products.fieldGalleryUrls}
                </label>
                <textarea
                  rows={2}
                  value={galleryUrlsText}
                  onChange={(e) => setGalleryUrlsText(e.target.value)}
                  className="vice-input py-1.5 text-xs"
                />
              </div>

              <p className="text-[11px] leading-relaxed text-[var(--vice-text-muted)]">
                {t.admin.products.fieldImagePreviewLimitation}
              </p>
            </div>
          </div>
        </section>

        {/* Bloque 3: Variantes y precios ARS */}
        <section className="space-y-4 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
              {t.admin.products.blockCommercial}
            </h3>
            <button
              type="button"
              onClick={addVariant}
              data-testid="admin-add-variant"
              className="inline-flex cursor-pointer items-center gap-1 rounded-[9px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.admin.products.addVariantCta}</span>
            </button>
          </div>

          <div className="space-y-3">
            {variants.map((variant, index) => (
              <div
                key={variant.id}
                className="grid grid-cols-1 gap-3 rounded-[12px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-[11px] font-bold text-[var(--vice-text-muted)]">
                    {t.admin.products.variantNameLabel}
                  </label>
                  <input
                    type="text"
                    data-testid={`admin-var-name-${index}`}
                    value={variant.name}
                    onChange={(e) => updateVariant(index, { name: e.target.value })}
                    className="vice-input min-h-[38px] text-sm"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-[var(--vice-text-muted)]">
                    {t.admin.products.variantPriceLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    data-testid={`admin-var-price-${index}`}
                    value={variant.priceArs}
                    onChange={(e) =>
                      updateVariant(index, {
                        priceArs: Math.max(0, Math.round(Number(e.target.value) || 0)),
                      })
                    }
                    className="vice-input vice-tabular min-h-[38px] text-sm font-bold"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-bold text-[var(--vice-text-muted)]">
                    {t.admin.products.variantDeliveryOverrideLabel}
                  </label>
                  <select
                    value={variant.deliveryTypeOverride ?? ''}
                    onChange={(e) =>
                      updateVariant(index, {
                        deliveryTypeOverride: e.target.value
                          ? (e.target.value as DeliveryType)
                          : undefined,
                      })
                    }
                    className="vice-select min-h-[38px] text-xs"
                  >
                    <option value="">—</option>
                    <option value="AUTOMATIC">{t.common.automaticShort}</option>
                    <option value="MANUAL">{t.common.manualShort}</option>
                  </select>
                </div>

                <div className="flex items-center justify-end sm:col-span-1">
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() => removeVariant(index)}
                    aria-label="Remove variant"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[var(--vice-border)] text-[var(--vice-text-muted)] hover:border-[var(--vice-orange)] hover:text-[var(--vice-orange)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bloque 4 y 5: Entrega + compatibilidad */}
        <section className="space-y-4 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-4 sm:p-5">
          <h3 className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
            {t.admin.products.blockDelivery} &amp; {t.admin.products.blockCompatibility}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldDeliveryMode}
              </label>
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}
                className="vice-select min-h-[42px] text-sm"
              >
                <option value="AUTOMATIC">{t.common.automaticLabel}</option>
                <option value="MANUAL">{t.common.manualLabel}</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldAvailability}
              </label>
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as ProductAvailability)}
                className="vice-select min-h-[42px] text-sm"
              >
                <option value="AVAILABLE">{t.admin.availabilityLabels.AVAILABLE}</option>
                <option value="OUT_OF_STOCK">
                  {t.admin.availabilityLabels.OUT_OF_STOCK}
                </option>
                <option value="COMING_SOON">
                  {t.admin.availabilityLabels.COMING_SOON}
                </option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldStatus}
              </label>
              <select
                value={publicationStatus}
                onChange={(e) =>
                  setPublicationStatus(e.target.value as ProductPublicationStatus)
                }
                className="vice-select min-h-[42px] text-sm"
              >
                <option value="DRAFT">{t.admin.statusLabels.DRAFT}</option>
                <option value="PUBLISHED">{t.admin.statusLabels.PUBLISHED}</option>
                <option value="PAUSED">{t.admin.statusLabels.PAUSED}</option>
                <option value="ARCHIVED">{t.admin.statusLabels.ARCHIVED}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldDeliveryTime}
              </label>
              <input
                type="text"
                value={estimatedDeliveryText}
                onChange={(e) => setEstimatedDeliveryText(e.target.value)}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldRegion}
              </label>
              <input
                type="text"
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setRegionShort(e.target.value.slice(0, 14).toUpperCase());
                }}
                className="vice-input min-h-[40px] text-sm"
              />
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-bold text-[var(--vice-text)]">
              {t.admin.products.fieldPlatforms}
            </p>
            <div className="flex flex-wrap gap-2">
              {PLATFORM_OPTIONS.map((plat) => {
                const active = platforms.includes(plat);
                return (
                  <button
                    key={plat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => togglePlatform(plat)}
                    className={`cursor-pointer rounded-[9px] px-3 py-1.5 text-xs font-extrabold transition-colors ${
                      active
                        ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)]'
                        : 'border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)]'
                    }`}
                  >
                    {plat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldCompatibility}
              </label>
              <textarea
                rows={2}
                value={compatibilityNote}
                onChange={(e) => setCompatibilityNote(e.target.value)}
                className="vice-input py-2 text-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[var(--vice-text)]">
                {t.admin.products.fieldRestrictions}
              </label>
              <textarea
                rows={2}
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                className="vice-input py-2 text-xs"
              />
            </div>
          </div>
        </section>

        {/* Botones de acción */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--vice-border-subtle)] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[10px] border border-[var(--vice-border)] px-4 py-2.5 text-xs font-extrabold text-[var(--vice-text-soft)] hover:border-[var(--vice-border-strong)]"
          >
            {t.admin.products.formClose}
          </button>

          <button
            type="button"
            data-testid="admin-save-draft"
            onClick={() => handleSubmit('DRAFT')}
            className="cursor-pointer rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-subtle)] px-4 py-2.5 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-navy)]"
          >
            {t.admin.products.saveDraftCta}
          </button>

          <button
            type="button"
            data-testid="admin-save-publish"
            onClick={() => handleSubmit('PUBLISHED')}
            className="cursor-pointer rounded-[10px] bg-[var(--vice-yellow)] px-5 py-2.5 text-xs font-extrabold text-[#141B34] shadow-[var(--vice-shadow-sm)] hover:bg-[var(--vice-yellow-hover)]"
          >
            {isEditing ? t.admin.products.saveChangesCta : t.admin.products.publishCta}
          </button>
        </div>
      </div>
    </div>
  );
}
