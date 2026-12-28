import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'lg' | 'md' | 'sm';

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-2xl font-semibold tracking-wide transition-all duration-200 ease-out ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 select-none';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-gold text-ink hover:bg-gold-hover shadow-[0_10px_30px_-12px_rgba(197,163,106,0.7)] hover:shadow-[0_14px_34px_-12px_rgba(212,180,124,0.85)]',
  secondary: 'bg-surface-2 text-ivory border border-line hover:border-gold/60 hover:bg-[#2a2a2a]',
  outline: 'border border-gold/70 text-gold hover:bg-gold/10 hover:border-gold',
  ghost: 'text-muted hover:text-ivory hover:bg-white/5',
  danger: 'border border-danger/60 text-danger hover:bg-danger/10',
};

const sizes: Record<ButtonSize, string> = {
  lg: 'min-h-14 px-6 text-base',
  md: 'min-h-12 px-5 text-sm',
  sm: 'min-h-10 px-4 text-sm rounded-xl',
};

export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'lg', full = false, className?: string) {
  return cn(base, variants[variant], sizes[size], full && 'w-full', className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({ variant, size, full, loading, icon, className, children, disabled, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, full, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  icon?: ReactNode;
}

export function ButtonLink({ variant, size, full, icon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, full, className as string | undefined)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
