import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/format';

export function Card({ children, className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section {...props} className={cn('snap-card min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'dark' }) {
  const styles = {
    primary: 'bg-brand-500 text-brand-foreground hover:bg-brand-hover',
    secondary: 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
    dark: 'bg-gray-900 text-white hover:bg-black',
  }[variant];
  return (
    <button
      {...props}
      className={cn(
        'inline-flex max-w-full min-h-11 sm:min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        styles,
        className,
      )}
    />
  );
}

export function Field({ label, error, className, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-gray-700">{label}</span>
      <input
        {...props}
        className={cn('w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-brand-500', className)}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const BADGE: Record<string, string> = {
  paid: 'bg-emerald-50 text-emerald-700',
  active: 'bg-emerald-50 text-emerald-700',
  subscribed: 'bg-emerald-50 text-emerald-700',
  fulfilled: 'bg-violet-50 text-violet-700',
  pending: 'bg-amber-50 text-amber-700',
  draft: 'bg-gray-100 text-gray-700',
  unfulfilled: 'bg-amber-50 text-amber-700',
  cancelled: 'bg-red-50 text-red-700',
  archived: 'bg-gray-100 text-gray-600',
  refunded: 'bg-red-50 text-red-700',
};

export function Badge({ value }: { value: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center self-start rounded-full px-2 py-0.5 text-xs font-medium capitalize', BADGE[value] ?? 'bg-gray-100 text-gray-700')}>
      {value.replace(/_/g, ' ')}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="snap-page-header mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-sm text-gray-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
      {message}
    </div>
  );
}

export function describeApiError(status: number, error: string): string {
  if (status === 503 || error === 'api_unreachable') return 'The SnapShop API is unreachable. Check that it is running and NEXT_PUBLIC_API_URL is correct.';
  if (status === 403) return 'You do not have permission to view this.';
  return `Something went wrong (${error}).`;
}
