import { Clock, Globe, Zap } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from '../../i18n';

export type BadgeVariant =
  | 'automatic'
  | 'manual'
  | 'ars'
  | 'global'
  | 'neutral';

export interface BadgeProps {
  variant: BadgeVariant;
  children?: ReactNode;
  className?: string;
}

const BADGE_STYLE: Record<
  BadgeVariant,
  {
    classes: string;
    icon?: 'zap' | 'clock' | 'global';
  }
> = {
  automatic: {
    classes:
      'bg-[var(--vice-cyan-tint)] text-[var(--vice-text-accent-cyan)] border-[rgba(47,212,224,0.34)]',
    icon: 'zap',
  },
  manual: {
    classes:
      'bg-[var(--vice-lavender-tint)] text-[var(--vice-text-accent-violet)] border-[rgba(184,156,232,0.32)]',
    icon: 'clock',
  },
  ars: {
    classes:
      'bg-[var(--vice-yellow-tint)] text-[var(--vice-text-accent-gold)] border-[rgba(247,201,72,0.42)]',
  },
  global: {
    classes:
      'bg-[var(--vice-sky-tint)] text-[var(--vice-text-accent-sky)] border-[rgba(79,168,232,0.34)]',
    icon: 'global',
  },
  neutral: {
    classes:
      'bg-[var(--vice-surface-subtle)] text-[var(--vice-text-soft)] border-[var(--vice-border-subtle)]',
  },
};

export function Badge({ variant, children, className = '' }: BadgeProps) {
  const { t } = useTranslation();
  const config = BADGE_STYLE[variant];

  const defaultLabelByVariant: Record<BadgeVariant, string> = {
    automatic: t.common.automaticLabel,
    manual: t.common.manualLabel,
    ars: t.common.arsCode,
    global: t.common.globalCategoryBadge,
    neutral: t.common.infoBadge,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-[6px] border px-2.5 py-1 text-xs font-bold leading-none ${config.classes} ${className}`}
    >
      {config.icon === 'zap' && <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {config.icon === 'clock' && (
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      {config.icon === 'global' && (
        <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{children ?? defaultLabelByVariant[variant]}</span>
    </span>
  );
}
