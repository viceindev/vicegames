import { Check, Copy, Database, RotateCcw, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from '../../i18n';
import type { CatalogAdminSnapshot } from '../../types/admin';

export interface AdminSettingsSectionProps {
  snapshot: CatalogAdminSnapshot;
  onResetDemo: () => void;
  onExportJson: () => string;
}

export function AdminSettingsSection({
  snapshot,
  onResetDemo,
  onExportJson,
}: AdminSettingsSectionProps) {
  const { t } = useTranslation();
  const [resetMessage, setResetMessage] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const handleReset = () => {
    onResetDemo();
    setResetMessage(true);
    window.setTimeout(() => setResetMessage(false), 3000);
  };

  const handleCopyJson = async () => {
    const json = onExportJson();
    try {
      await navigator.clipboard.writeText(json);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 2500);
    } catch {
      // ignore clipboard permission issues
    }
  };

  return (
    <div className="space-y-6" data-testid="admin-settings-section">
      <div className="space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-[0.11em] text-[var(--vice-text-accent-cyan)]">
          {t.admin.settings.eyebrow}
        </p>
        <h1 className="vice-display text-2xl font-extrabold text-[var(--vice-text)] sm:text-3xl">
          {t.admin.settings.heading}
        </h1>
        <p className="max-w-2xl text-sm font-medium text-[var(--vice-text-soft)]">
          {t.admin.settings.subtitle}
        </p>
      </div>

      {/* Estado de tienda y acciones */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
            {t.admin.settings.storeCurrencyLabel}
          </p>
          <p className="text-sm font-extrabold text-[var(--vice-text)]">
            {t.admin.settings.storeCurrencyValue}
          </p>
        </div>

        <div className="space-y-2 rounded-[16px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-muted)]">
            {t.admin.settings.persistenceModeLabel}
          </p>
          <p className="text-sm font-extrabold text-[var(--vice-text)]">
            {t.admin.settings.persistenceModeValue}
          </p>
          <p className="text-xs font-semibold text-[var(--vice-text-accent-cyan)]">
            {snapshot.isCustomized
              ? t.admin.settings.customizedStatusYes
              : t.admin.settings.customizedStatusNo}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="admin-reset-demo-btn"
          onClick={handleReset}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[11px] border border-[var(--vice-orange)] bg-[var(--vice-orange-tint)] px-4 py-2 text-xs font-extrabold text-[var(--vice-text)] hover:bg-[var(--vice-orange)] hover:text-[#141B34]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>{t.admin.settings.resetDemoCta}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyJson}
          className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-[11px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface)] px-4 py-2 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)]"
        >
          {copiedJson ? (
            <Check className="h-4 w-4 text-[var(--vice-success)]" aria-hidden="true" />
          ) : (
            <Copy className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{t.admin.settings.exportJsonCta}</span>
        </button>
      </div>

      {resetMessage && (
        <p
          role="status"
          data-testid="admin-reset-confirm"
          className="text-xs font-extrabold text-[var(--vice-success)]"
        >
          {t.admin.settings.resetDemoConfirm}
        </p>
      )}

      {/* Preparación Hito 2.0 y limitaciones */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-3 rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--vice-text)]">
            <Database className="h-4 w-4 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
            <span>{t.admin.settings.roadmapReadinessTitle}</span>
          </h2>
          <ul className="space-y-2 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
            {t.admin.settings.roadmapReadinessItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="font-black text-[var(--vice-text-accent-cyan)]">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 rounded-[18px] border border-[var(--vice-border)] bg-[var(--vice-surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold text-[var(--vice-text)]">
            <ShieldAlert className="h-4 w-4 text-[var(--vice-orange)]" aria-hidden="true" />
            <span>{t.admin.settings.limitationsTitle}</span>
          </h2>
          <ul className="space-y-2 text-xs font-medium leading-relaxed text-[var(--vice-text-soft)]">
            {t.admin.settings.limitationsItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="font-black text-[var(--vice-orange)]">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
