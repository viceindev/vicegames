import {
  ArrowLeft,
  Boxes,
  FolderKanban,
  Gamepad2,
  Globe,
  LayoutDashboard,
  Menu,
  Moon,
  PackageCheck,
  Settings,
  ShieldAlert,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminCategoriesSection } from '../components/admin/AdminCategoriesSection';
import { AdminDashboardSection } from '../components/admin/AdminDashboardSection';
import { AdminInventorySection } from '../components/admin/AdminInventorySection';
import { AdminProductsSection } from '../components/admin/AdminProductsSection';
import { AdminSettingsSection } from '../components/admin/AdminSettingsSection';
import { AdminUniversesSection } from '../components/admin/AdminUniversesSection';
import { ViceLogoSlot } from '../components/ui/ViceLogoSlot';
import { useTheme } from '../context/ThemeContext';
import { useTranslation } from '../i18n';
import { Link } from '../router';
import { useCatalogSnapshot } from '../services/catalogService';
import type { AdminSectionId } from '../types/admin';
import { adminCatalogRepository } from '../utils/adminCatalogRepository';

export function AdminPage() {
  const snapshot = useCatalogSnapshot();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useTranslation();

  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [preselectedGameSlugForNew, setPreselectedGameSlugForNew] = useState<
    string | null
  >(null);

  useEffect(() => {
    document.title = t.admin.documentTitle;
  }, [t.admin.documentTitle]);

  const navItems: {
    id: AdminSectionId;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'dashboard', label: t.admin.sections.dashboard, icon: LayoutDashboard },
    { id: 'products', label: t.admin.sections.products, icon: Boxes },
    { id: 'categories', label: t.admin.sections.categories, icon: FolderKanban },
    { id: 'universes', label: t.admin.sections.universes, icon: Gamepad2 },
    { id: 'inventory', label: t.admin.sections.inventory, icon: PackageCheck },
    { id: 'settings', label: t.admin.sections.settings, icon: Settings },
  ];

  const handleSelectSection = (id: AdminSectionId) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  const handleCreateProductInUniverse = (gameSlug: string) => {
    setPreselectedGameSlugForNew(gameSlug);
    setActiveSection('products');
    setMobileNavOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--vice-border-subtle)] pb-4">
          <div className="space-y-1">
            <ViceLogoSlot
              surface={theme === 'dark' ? 'navy' : 'light'}
              size="sm"
            />
            <p className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text-accent-violet)]">
              {t.admin.workspaceLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label={t.admin.closeMenuAria}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={t.admin.navAria} className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`admin-nav-${item.id}`}
                onClick={() => handleSelectSection(item.id)}
                className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2.5 text-left text-xs font-extrabold transition-colors ${
                  active
                    ? 'bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)] shadow-[var(--vice-shadow-xs)]'
                    : 'text-[var(--vice-text-soft)] hover:bg-[var(--vice-surface-subtle)] hover:text-[var(--vice-text)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[var(--vice-border-subtle)] pt-4">
        <Link
          to="/"
          data-testid="admin-back-to-store"
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-subtle)] px-3 py-2 text-xs font-extrabold text-[var(--vice-text)] transition-colors hover:border-[var(--vice-yellow)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t.admin.backToStore}</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--vice-bg)] text-[var(--vice-text)]">
      {/* Sidebar desktop */}
      <aside className="hidden w-[264px] shrink-0 border-r border-[var(--vice-border)] bg-[var(--vice-surface)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {/* Drawer móvil */}
      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.admin.navAria}
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label={t.admin.closeMenuAria}
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-[#080B16]/75 backdrop-blur-[2px]"
          />
          <aside className="relative z-10 h-full w-[280px] border-r border-[var(--vice-border)] bg-[var(--vice-surface)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Columna principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar del Admin Studio */}
        <header className="sticky top-0 z-30 border-b border-[var(--vice-border)] bg-[var(--vice-surface-glass)] px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label={t.admin.openMenuAria}
                data-testid="admin-mobile-menu-btn"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text)] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="text-xs font-extrabold uppercase tracking-[0.09em] text-[var(--vice-text)]">
                {t.admin.workspaceLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="admin-lang-toggle"
                onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] border border-[var(--vice-border)] bg-[var(--vice-surface)] px-3 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-border-strong)]"
              >
                <Globe className="h-3.5 w-3.5 text-[var(--vice-text-accent-cyan)]" aria-hidden="true" />
                <span>{language.toUpperCase()}</span>
              </button>

              <button
                type="button"
                data-testid="admin-theme-toggle"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                aria-label={theme === 'light' ? 'Dark mode' : 'Light mode'}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text)] hover:border-[var(--vice-border-strong)]"
              >
                {theme === 'light' ? (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sun className="h-4 w-4 text-[var(--vice-yellow)]" aria-hidden="true" />
                )}
              </button>

              <Link
                to="/"
                className="hidden min-h-[36px] items-center gap-1.5 rounded-[9px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-subtle)] px-3 text-xs font-extrabold text-[var(--vice-text)] hover:border-[var(--vice-yellow)] sm:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.admin.backToStore}</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
          {/* Banner explícito e imposible de pasar por alto de modo demostración administrativa */}
          <div
            role="note"
            data-testid="admin-demo-banner"
            className="flex items-start gap-3 rounded-[16px] border-2 border-[var(--vice-yellow)] bg-[var(--vice-yellow-tint)] px-4 py-3.5 text-xs text-[var(--vice-text)]"
          >
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--vice-text-accent-gold)]"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="font-black uppercase tracking-[0.06em]">
                {t.admin.demoBannerTitle}
              </p>
              <p className="font-semibold leading-relaxed text-[var(--vice-text-soft)]">
                {t.admin.demoBannerBody}
              </p>
            </div>
          </div>

          {activeSection === 'dashboard' && (
            <AdminDashboardSection
              snapshot={snapshot}
              onNavigate={handleSelectSection}
            />
          )}

          {activeSection === 'products' && (
            <AdminProductsSection
              snapshot={snapshot}
              preselectedGameSlugForNew={preselectedGameSlugForNew}
              onClearPreselectedGame={() => setPreselectedGameSlugForNew(null)}
              onUpsertProduct={(input) => adminCatalogRepository.upsertProduct(input)}
              onDuplicateProduct={(id) => adminCatalogRepository.duplicateProduct(id)}
              onChangeStatus={(id, status) =>
                adminCatalogRepository.setProductStatus(id, status)
              }
            />
          )}

          {activeSection === 'categories' && (
            <AdminCategoriesSection
              snapshot={snapshot}
              onUpsertCategory={(input) => adminCatalogRepository.upsertCategory(input)}
              onToggleActive={(id) => adminCatalogRepository.toggleCategoryActive(id)}
              onReorder={(id, dir) => adminCatalogRepository.reorderCategory(id, dir)}
            />
          )}

          {activeSection === 'universes' && (
            <AdminUniversesSection
              snapshot={snapshot}
              onUpdateUniverse={(id, patch) =>
                adminCatalogRepository.updateUniverse(id, patch)
              }
              onCreateProductInUniverse={handleCreateProductInUniverse}
            />
          )}

          {activeSection === 'inventory' && (
            <AdminInventorySection
              snapshot={snapshot}
              onUpdateInventory={(id, patch) =>
                adminCatalogRepository.updateInventoryAndDelivery(id, patch)
              }
            />
          )}

          {activeSection === 'settings' && (
            <AdminSettingsSection
              snapshot={snapshot}
              onResetDemo={() => adminCatalogRepository.resetToDemoDefaults()}
              onExportJson={() => adminCatalogRepository.exportSnapshotJson()}
            />
          )}
        </main>
      </div>
    </div>
  );
}
