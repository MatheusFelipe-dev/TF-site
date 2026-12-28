import { useId, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '../utils/format';

// ---------- Card ----------
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: 'default' | 'raised' | 'gold';
}
export function Card({ tone = 'default', className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-3xl border p-5',
        tone === 'default' && 'border-line bg-surface',
        tone === 'raised' && 'border-line bg-surface-2',
        tone === 'gold' && 'border-gold/40 bg-gradient-to-br from-[#2a2419] via-surface to-surface',
        className,
      )}
      {...rest}
    />
  );
}

// ---------- Badge ----------
type BadgeTone = 'gold' | 'neutral' | 'success' | 'warning' | 'danger';
const badgeTones: Record<BadgeTone, string> = {
  gold: 'bg-gold/15 text-gold border-gold/30',
  neutral: 'bg-white/5 text-muted border-line',
  success: 'bg-success/10 text-success border-success/30',
  warning: 'bg-warning/10 text-warning border-warning/30',
  danger: 'bg-danger/10 text-danger border-danger/30',
};
export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', badgeTones[tone], className)}>
      {children}
    </span>
  );
}

// ---------- Field helpers ----------
function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger" role="alert">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

const fieldBase =
  'w-full rounded-2xl border bg-surface-2 px-4 text-base text-ivory placeholder:text-muted/60 transition-colors ' +
  'focus:border-gold focus:outline-none focus-visible:outline-2 focus-visible:outline-gold-hover';

// ---------- Input ----------
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
}
export function Input({ label, error, hint, trailing, className, id, ...rest }: InputProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const describedBy = [hint && `${inputId}-hint`, error && `${inputId}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-2 block text-sm font-semibold text-ivory">
        {label}
        {rest.required && <span className="text-gold" aria-hidden> *</span>}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(fieldBase, 'h-14', error ? 'border-danger' : 'border-line', trailing ? 'pr-14' : undefined)}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>
      {hint && !error && (
        <p id={`${inputId}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${inputId}-error`} message={error} />
    </div>
  );
}

// ---------- Textarea ----------
interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
}
export function Textarea({ label, error, hint, className, id, ...rest }: TextareaProps) {
  const auto = useId();
  const tid = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={tid} className="mb-2 block text-sm font-semibold text-ivory">
        {label}
      </label>
      <textarea
        id={tid}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${tid}-error` : hint ? `${tid}-hint` : undefined}
        className={cn(fieldBase, 'min-h-24 py-3 leading-relaxed', error ? 'border-danger' : 'border-line')}
        {...rest}
      />
      {hint && !error && (
        <p id={`${tid}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      <FieldError id={`${tid}-error`} message={error} />
    </div>
  );
}

// ---------- Select ----------
interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: Array<{ value: string; label: string }>;
}
export function Select({ label, options, className, id, ...rest }: SelectProps) {
  const auto = useId();
  const sid = id ?? auto;
  return (
    <div className={className}>
      <label htmlFor={sid} className="mb-2 block text-sm font-semibold text-ivory">
        {label}
      </label>
      <select id={sid} className={cn(fieldBase, 'h-12 border-line pr-10')} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface-2">
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ---------- Checkbox ----------
interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: string;
}
export function Checkbox({ label, error, className, id, ...rest }: CheckboxProps) {
  const auto = useId();
  const cid = id ?? auto;
  return (
    <div className={className}>
      <label
        htmlFor={cid}
        className={cn(
          'flex min-h-12 items-start gap-3 rounded-2xl border bg-surface-2/60 p-4 text-sm leading-relaxed text-muted transition-colors has-[:checked]:border-gold/60 has-[:checked]:text-ivory',
          error ? 'border-danger' : 'border-line',
          rest.disabled && 'opacity-50',
        )}
      >
        <input
          id={cid}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${cid}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 rounded accent-[#C5A36A]"
          {...rest}
        />
        <span>{label}</span>
      </label>
      <FieldError id={`${cid}-error`} message={error} />
    </div>
  );
}

// ---------- Toggle (switch) ----------
interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}
export function Toggle({ checked, onChange, label, description, disabled }: ToggleProps) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p id={`${id}-l`} className="text-sm font-semibold text-ivory">
          {label}
        </p>
        {description && (
          <p id={`${id}-d`} className="mt-0.5 text-xs leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={description ? `${id}-d` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-8 w-14 shrink-0 rounded-full border transition-colors duration-200 disabled:opacity-50',
          checked ? 'border-gold bg-gold' : 'border-line bg-surface-2',
        )}
      >
        <span
          className={cn(
            'absolute top-1/2 size-6 -translate-y-1/2 rounded-full shadow transition-all duration-200',
            checked ? 'left-7 bg-ink' : 'left-1 bg-muted',
          )}
        />
      </button>
    </div>
  );
}

// ---------- ProgressBar ----------
export function ProgressBar({ value, max = 100, label, className }: { value: number; max?: number; label: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-white/10', className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[#a8854d] via-gold to-[#e6cd9c] transition-[width] duration-500 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ---------- Alert ----------
type AlertTone = 'info' | 'warning' | 'danger' | 'success';
const alertTones: Record<AlertTone, string> = {
  info: 'border-gold/30 bg-gold/5 text-ivory',
  warning: 'border-warning/40 bg-warning/10 text-ivory',
  danger: 'border-danger/50 bg-danger/10 text-ivory',
  success: 'border-success/40 bg-success/10 text-ivory',
};
export function Alert({ tone = 'info', icon, title, children, className, live }: {
  tone?: AlertTone; icon?: ReactNode; title?: string; children?: ReactNode; className?: string; live?: boolean;
}) {
  return (
    <div role={live ? 'alert' : undefined} className={cn('flex gap-3 rounded-2xl border p-4 text-sm leading-relaxed', alertTones[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">
        {title && <p className="mb-1 font-semibold">{title}</p>}
        <div className="text-muted [&_strong]:text-ivory">{children}</div>
      </div>
    </div>
  );
}

// ---------- Loader ----------
export function PageLoader({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24" role="status" aria-live="polite">
      <span className="size-10 animate-spin rounded-full border-2 border-line border-t-gold" aria-hidden />
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-white/5', className)} aria-hidden />;
}

// ---------- Section title ----------
export function SectionTitle({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5">
      {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-gold">{eyebrow}</p>}
      <h2 className="text-2xl font-bold leading-tight text-ivory">{title}</h2>
      {children && <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>}
    </div>
  );
}
