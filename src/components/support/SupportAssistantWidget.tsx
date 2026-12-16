import {
  ArrowRight,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../i18n';
import { Link, useRouter } from '../../router';
import { catalogService, useCatalogSnapshot } from '../../services/catalogService';
import {
  resolveSupportReply,
  type SupportAssistantReply,
} from '../../utils/supportAssistant';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  reply?: SupportAssistantReply;
}

export function SupportAssistantWidget() {
  const { pathname } = useRouter();
  const { effectiveReducedMotion } = useTheme();
  const { language, t } = useTranslation();
  useCatalogSnapshot();

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const panelId = useId();
  const inputId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const isMobileStickyBarRoute = pathname.startsWith('/producto/');
  const bottomPositionClass = isMobileStickyBarRoute
    ? 'bottom-[4.85rem] lg:bottom-5'
    : 'bottom-4 sm:bottom-5';

  useEffect(() => {
    if (!open) return;

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    threadEndRef.current?.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [messages, open, effectiveReducedMotion]);

  const submitQuery = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    const games = catalogService.getAllGames();
    const products = catalogService.getProducts();
    const reply = resolveSupportReply(trimmed, language, { games, products });

    const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [
      ...prev,
      { id: `${baseId}-u`, role: 'user', text: trimmed },
      { id: `${baseId}-a`, role: 'assistant', reply },
    ]);
    setInputValue('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitQuery(inputValue);
  };

  const handleClose = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const getSourceBadgeLabel = (reply: SupportAssistantReply): string | null => {
    switch (reply.sourceType) {
      case 'FAQ':
        return t.supportAssistant.sourceFaqBadge;
      case 'CATALOG':
        return t.supportAssistant.sourceCatalogBadge;
      case 'GUARDRAIL':
        return t.supportAssistant.sourceGuardrailBadge;
      case 'FALLBACK':
      default:
        return null;
    }
  };

  return (
    <div
      className={`pointer-events-none fixed right-3 z-40 flex flex-col items-end gap-3 sm:right-5 ${bottomPositionClass}`}
    >
      <AnimatePresence>
        {open && (
          <motion.section
            id={panelId}
            role="dialog"
            aria-modal="false"
            aria-label={t.supportAssistant.dialogAria}
            data-testid="support-assistant-panel"
            initial={effectiveReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={effectiveReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{
              duration: effectiveReducedMotion ? 0 : 0.18,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={[
              'pointer-events-auto flex w-[min(calc(100vw-1.5rem),384px)] flex-col overflow-hidden rounded-[20px] border border-[var(--vice-border-strong)] bg-[var(--vice-surface-elevated)] text-[var(--vice-text)] shadow-[var(--vice-shadow-lg)]',
              isMobileStickyBarRoute
                ? 'max-h-[min(65vh,500px)] lg:max-h-[min(74vh,530px)]'
                : 'max-h-[min(74vh,530px)]',
            ].join(' ')}
          >
            {/* Cabecera del asistente */}
            <header className="vice-surface-navy flex items-start justify-between gap-3 border-b border-[var(--vice-border-dark-hairline)] bg-[var(--vice-navy)] px-4 py-3 text-[var(--vice-cream)]">
              <div className="min-w-0 space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-[rgba(47,212,224,0.16)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-cyan)]">
                  <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{t.supportAssistant.badge}</span>
                </span>
                <h2 className="vice-display text-sm font-extrabold leading-tight text-[var(--vice-cream)]">
                  {t.supportAssistant.title}
                </h2>
                <p className="text-[11px] font-medium leading-snug text-[var(--vice-cream)]/76">
                  {t.supportAssistant.subtitle}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    aria-label={t.supportAssistant.clearAria}
                    title={t.supportAssistant.clearLabel}
                    data-testid="support-assistant-clear"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[9px] px-2 text-[11px] font-bold text-[var(--vice-cream)]/80 transition-colors hover:bg-[rgba(250,245,232,0.12)] hover:text-[var(--vice-cream)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">{t.supportAssistant.clearLabel}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label={t.supportAssistant.closeAria}
                  data-testid="support-assistant-close"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[9px] text-[var(--vice-cream)]/80 transition-colors hover:bg-[rgba(250,245,232,0.12)] hover:text-[var(--vice-cream)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Aviso de alcance controlado */}
            <div className="border-b border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] px-3.5 py-2 text-[11px] font-medium leading-snug text-[var(--vice-text-muted)]">
              {t.supportAssistant.disclaimer}
            </div>

            {/* Hilo de mensajes y sugerencias */}
            <div
              role="log"
              aria-live="polite"
              data-testid="support-assistant-messages"
              className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5"
            >
              {/* Mensaje inicial de bienvenida */}
              <div className="rounded-[14px] border border-[var(--vice-border)] bg-[var(--vice-surface-subtle)] p-3 text-[12.5px] font-medium leading-relaxed text-[var(--vice-text-soft)]">
                {t.supportAssistant.greeting}
              </div>

              {/* Preguntas rápidas sugeridas */}
              <div className="space-y-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-[var(--vice-text-muted)]">
                  {t.supportAssistant.suggestionsHeading}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {t.supportAssistant.suggestedQuestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => submitQuery(item.query)}
                      data-testid={`support-chip-${item.id}`}
                      className="min-h-[32px] cursor-pointer rounded-[9px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface)] px-2.5 py-1 text-left text-[11.5px] font-bold text-[var(--vice-text)] transition-colors hover:border-[var(--vice-violet)] hover:bg-[var(--vice-tint-violet)]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conversación */}
              {messages.map((message) => {
                if (message.role === 'user') {
                  return (
                    <div key={message.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-[14px] rounded-br-[4px] bg-[var(--vice-control-active-bg)] px-3.5 py-2 text-[12.5px] font-semibold leading-snug text-[var(--vice-control-active-text)] shadow-[var(--vice-shadow-xs)]">
                        {message.text}
                      </div>
                    </div>
                  );
                }

                const reply = message.reply;
                if (!reply) return null;
                const badgeLabel = getSourceBadgeLabel(reply);

                return (
                  <div key={message.id} className="flex justify-start">
                    <div
                      className={[
                        'max-w-[92%] space-y-2 rounded-[14px] rounded-bl-[4px] border p-3 text-[12.5px] leading-relaxed',
                        reply.sourceType === 'FALLBACK' || reply.sourceType === 'GUARDRAIL'
                          ? 'border-[var(--vice-border-strong)] bg-[var(--vice-tint-yellow)] text-[var(--vice-text)]'
                          : 'border-[var(--vice-border)] bg-[var(--vice-surface)] text-[var(--vice-text-soft)]',
                      ].join(' ')}
                    >
                      {badgeLabel && (
                        <span className="inline-block rounded-[6px] bg-[var(--vice-surface-subtle)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.07em] text-[var(--vice-text-accent-violet)]">
                          {badgeLabel}
                        </span>
                      )}

                      {reply.title && (
                        <p className="font-extrabold leading-snug text-[var(--vice-text)]">
                          {reply.title}
                        </p>
                      )}

                      <p className="font-medium text-[var(--vice-text-soft)]">{reply.answer}</p>

                      {(reply.actionRoute || reply.secondaryRoute) && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {reply.actionRoute && reply.actionLabel && (
                            <Link
                              to={reply.actionRoute}
                              onClick={() => setOpen(false)}
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-[8px] bg-[var(--vice-control-active-bg)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--vice-control-active-text)] transition-opacity hover:opacity-90"
                            >
                              <span>{reply.actionLabel}</span>
                              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </Link>
                          )}

                          {reply.secondaryRoute && reply.secondaryLabel && (
                            <Link
                              to={reply.secondaryRoute}
                              onClick={() => setOpen(false)}
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-[8px] border border-[var(--vice-border-subtle)] bg-[var(--vice-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--vice-text)] transition-colors hover:bg-[var(--vice-surface-subtle)]"
                            >
                              <span>{reply.secondaryLabel}</span>
                              <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div ref={threadEndRef} />
            </div>

            {/* Formulario de consulta */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[var(--vice-border)] bg-[var(--vice-surface)] px-3 py-2.5"
            >
              <label htmlFor={inputId} className="sr-only">
                {t.supportAssistant.inputLabel}
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="text"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                placeholder={t.supportAssistant.inputPlaceholder}
                data-testid="support-assistant-input"
                className="vice-input !min-h-[40px] flex-1 !rounded-[10px] !px-3 !py-1.5 !text-xs"
              />
              <button
                type="submit"
                disabled={inputValue.trim().length === 0}
                aria-label={t.supportAssistant.sendAria}
                data-testid="support-assistant-send"
                className="inline-flex h-[40px] w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[var(--vice-yellow)] text-[var(--vice-navy)] border border-[rgba(10,15,31,0.85)] transition-colors hover:bg-[var(--vice-yellow-hover)] disabled:cursor-not-allowed disabled:border-[var(--vice-border)] disabled:bg-[var(--vice-disabled-bg)] disabled:text-[var(--vice-disabled-text)]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Botón flotante de activación */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={
          open ? t.supportAssistant.triggerCloseAria : t.supportAssistant.triggerOpenAria
        }
        data-testid="support-assistant-trigger"
        className="vice-cta-tactile pointer-events-auto inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[14px] bg-[var(--vice-yellow)] px-3.5 py-2 text-xs font-extrabold tracking-[-0.01em] text-[var(--vice-navy)] sm:px-4 sm:text-[13px]"
      >
        {open ? (
          <X className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{t.supportAssistant.triggerLabel}</span>
        {!open && (
          <HelpCircle
            className="hidden h-3.5 w-3.5 shrink-0 opacity-75 sm:inline-block"
            aria-hidden="true"
          />
        )}
      </button>
    </div>
  );
}
