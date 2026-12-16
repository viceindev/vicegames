import type { HTMLAttributes, ReactNode } from 'react';

export type CardTone = 'paper' | 'cream' | 'sky' | 'yellow' | 'lavender' | 'navy';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
export type CardVariant = 'editorial' | 'elevated' | 'framed' | 'dark';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  padding?: CardPadding;
  variant?: CardVariant;
  halftone?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  paper: 'bg-[var(--vice-surface)] text-[var(--vice-text)]',
  cream: 'bg-[var(--vice-surface-subtle)] text-[var(--vice-text)]',
  sky: 'bg-[var(--vice-sky-tint)] text-[var(--vice-text)]',
  yellow: 'bg-[var(--vice-yellow-tint)] text-[var(--vice-text)]',
  lavender: 'bg-[var(--vice-lavender-tint)] text-[var(--vice-text)]',
  navy: 'bg-[var(--vice-navy-elevated)] text-[var(--vice-cream)]',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const VARIANT_CLASSES: Record<CardVariant, string> = {
  editorial: 'rounded-[14px] border border-[var(--vice-border)]',
  elevated:
    'rounded-[16px] border border-[var(--vice-border-subtle)] shadow-[var(--vice-shadow-sm)]',
  framed:
    'rounded-[14px] border border-[var(--vice-border-strong)] shadow-[var(--vice-shadow-sm)]',
  dark:
    'rounded-[16px] border border-[var(--vice-border-dark-hairline)] shadow-[var(--vice-shadow-md)]',
};

export function Card({
  tone = 'paper',
  padding = 'md',
  variant = 'editorial',
  halftone = false,
  interactive = false,
  className = '',
  children,
  ...rest
}: CardProps) {
  const effectiveTone = variant === 'dark' && tone === 'paper' ? 'navy' : tone;

  return (
    <div
      className={[
        VARIANT_CLASSES[variant],
        TONE_CLASSES[effectiveTone],
        PADDING_CLASSES[padding],
        halftone ? (variant === 'dark' ? 'vice-halftone-navy' : 'vice-halftone-subtle') : '',
        interactive
          ? 'transition-[transform,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-[2px] hover:border-[var(--vice-border-strong)] hover:shadow-[var(--vice-shadow-md)]'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}
