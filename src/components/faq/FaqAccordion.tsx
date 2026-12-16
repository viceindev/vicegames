import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { FaqItem } from '../../data/faqData';
import { useTheme } from '../../context/ThemeContext';

export interface FaqAccordionProps {
  items: readonly FaqItem[];
  defaultOpenId?: string;
}

export function FaqAccordion({ items, defaultOpenId }: FaqAccordionProps) {
  const { effectiveReducedMotion } = useTheme();
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--vice-border)] overflow-hidden rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `faq-trigger-${item.id}`;
        const panelId = `faq-panel-${item.id}`;

        return (
          <div key={item.id} className="group">
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-150 hover:bg-[var(--vice-surface-subtle)] sm:px-6 sm:py-5"
              >
                <span className="text-sm font-bold leading-snug text-[var(--vice-text)] sm:text-base">
                  {item.question}
                </span>
                <span
                  aria-hidden="true"
                  className={[
                    'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] transition-[transform,border-color,color] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)]',
                    isOpen ? 'rotate-180 border-[var(--vice-border-strong)] text-[var(--vice-text)]' : '',
                  ].join(' ')}
                >
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
            </h3>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={effectiveReducedMotion ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={effectiveReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: effectiveReducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="max-w-[68ch] px-5 pb-5 pt-0.5 text-sm leading-relaxed text-[var(--vice-text-soft)] sm:px-6 sm:pb-6">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
