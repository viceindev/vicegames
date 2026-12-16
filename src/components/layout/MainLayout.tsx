import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { useRouter } from '../../router';
import { GlobalSearchModal } from '../search/GlobalSearchModal';
import { SupportAssistantWidget } from '../support/SupportAssistantWidget';
import { ToastBanner } from '../ui/ToastBanner';
import { Footer } from './Footer';
import { Header } from './Header';

export const OPEN_GLOBAL_SEARCH_EVENT = 'vice:open-global-search';

export function dispatchOpenGlobalSearch() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_GLOBAL_SEARCH_EVENT));
}

export function MainLayout({ children }: { children: ReactNode }) {
  const { pathname } = useRouter();
  const { effectiveReducedMotion } = useTheme();
  const { t } = useTranslation();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleOpenEvent = () => setSearchOpen(true);
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, handleOpenEvent);
    return () => window.removeEventListener(OPEN_GLOBAL_SEARCH_EVENT, handleOpenEvent);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (!isTypingTarget && event.key === '/') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--vice-bg)] text-[var(--vice-text)]">
      <a href="#main-content" className="vice-skip-link">
        {t.navigation.skipToContent}
      </a>
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <motion.main
        key={pathname}
        id="main-content"
        initial={effectiveReducedMotion ? false : { opacity: 0.92, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: effectiveReducedMotion ? 0 : 0.24,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SupportAssistantWidget />
      <ToastBanner />
    </div>
  );
}
