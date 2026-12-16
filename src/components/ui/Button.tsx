import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant =
  | 'yellow'
  | 'primary'
  | 'navy'
  | 'secondary'
  | 'outline'
  | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  yellow:
    'border-[1.5px] border-[rgba(10,15,31,0.94)] bg-[var(--vice-yellow)] text-[var(--vice-navy)] shadow-[0_2.5px_0_rgba(10,15,31,0.94),0_8px_16px_-6px_rgba(247,201,72,0.3)] hover:bg-[var(--vice-yellow-hover)] hover:-translate-y-[1.5px] hover:shadow-[0_4px_0_rgba(10,15,31,0.96),0_12px_18px_-6px_rgba(247,201,72,0.38)] active:translate-y-[1px] active:shadow-[0_1px_0_rgba(10,15,31,0.96)]',
  primary:
    'border border-[rgba(10,15,31,0.28)] bg-[var(--vice-orange)] text-[var(--vice-navy)] shadow-[0_2px_0_rgba(10,15,31,0.35),0_8px_16px_-6px_rgba(242,107,46,0.4)] hover:bg-[var(--vice-orange-hover)] hover:-translate-y-[1px] active:translate-y-0',
  navy:
    'border border-[var(--vice-border-subtle)] bg-[var(--vice-control-active-bg)] text-[var(--vice-control-active-text)] hover:opacity-92 hover:-translate-y-[1px] active:translate-y-0',
  secondary:
    'border border-transparent bg-[var(--vice-violet)] text-[var(--vice-cream)] shadow-[0_6px_16px_-6px_rgba(107,63,160,0.45)] hover:bg-[var(--vice-violet-hover)] hover:-translate-y-[1px] active:translate-y-0',
  outline:
    'border border-[var(--vice-border-subtle)] bg-[var(--vice-surface)] text-[var(--vice-text)] hover:border-[var(--vice-border-strong)] hover:bg-[var(--vice-surface-subtle)] hover:-translate-y-[1px] active:translate-y-0',
  ghost:
    'border border-transparent bg-transparent text-[var(--vice-text)] hover:bg-[var(--vice-surface-subtle)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
  md: 'min-h-[44px] px-5 py-2.5 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-[0.95rem]',
};

export function getButtonClasses({
  variant = 'navy',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}): string {
  return [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0',
    'rounded-[10px] font-bold tracking-[-0.01em] transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-150 ease-[cubic-bezier(0.25,1,0.5,1)]',
    'disabled:bg-[var(--vice-disabled-bg)] disabled:text-[var(--vice-disabled-text)] disabled:border-[var(--vice-border)] disabled:shadow-none disabled:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed',
    'cursor-pointer',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function Button({
  variant = 'navy',
  size = 'md',
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {children}
    </button>
  );
}
