import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCart } from '../../context/CartContext';
import { localizeProduct, useTranslation } from '../../i18n';
import { Link } from '../../router';
import { catalogService } from '../../services/catalogService';

export function ToastBanner() {
  const { toast, dismissToast } = useCart();
  const { language, t } = useTranslation();

  let detailText = toast?.detail ?? '';
  if (toast) {
    const rawProduct = catalogService.getProductById(toast.productId);
    if (rawProduct) {
      const localized = localizeProduct(rawProduct, language);
      const localizedVariant = localized.variants.find((v) => v.id === toast.variantId);
      if (localizedVariant) {
        detailText = `${localized.name} · ${localizedVariant.name} (×${toast.quantity})`;
      }
    }
  }

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          aria-live="polite"
          data-testid="cart-toast"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-4 left-4 right-4 z-50 sm:bottom-5 sm:left-auto sm:right-5 sm:w-[390px]"
        >
          <div className="vice-surface-navy flex items-start gap-3 rounded-[16px] border border-[rgba(247,201,72,0.32)] bg-[#111830]/96 p-4 text-[var(--vice-cream)] shadow-[0_20px_48px_-14px_rgba(0,0,0,0.75)] backdrop-blur-md">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[var(--vice-yellow)] text-[var(--vice-navy)]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-sm font-extrabold leading-tight text-[var(--vice-cream)]">
                {t.notifications.addedToCartTitle}
              </p>
              <p className="truncate text-xs font-medium text-[var(--vice-cream)]/78">
                {detailText}
              </p>
              <div className="pt-1">
                <Link
                  to="/carrito"
                  onClick={dismissToast}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--vice-yellow)] transition-colors hover:text-[var(--vice-yellow-hover)]"
                >
                  <span>{t.notifications.viewCartCta}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <button
              type="button"
              onClick={dismissToast}
              aria-label={t.notifications.dismissAria}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[var(--vice-cream)]/70 transition-colors hover:bg-[rgba(250,245,232,0.1)] hover:text-[var(--vice-cream)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
