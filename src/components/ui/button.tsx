'use client';

import type { ButtonHTMLAttributes } from 'react';
import { useFormStatus } from 'react-dom';
import { cn } from '@/lib/format';

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'dark' }) {
  const { pending } = useFormStatus();
  const submitting = pending && (props.type === undefined || props.type === 'submit');
  const styles = {
    primary: 'bg-brand-500 text-brand-foreground hover:bg-brand-hover',
    secondary: 'border border-gray-300 bg-white text-gray-800 hover:bg-gray-50',
    danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
    dark: 'bg-gray-900 text-white hover:bg-black',
  }[variant];
  return (
    <button
      {...props}
      disabled={props.disabled || submitting}
      aria-busy={submitting || props['aria-busy']}
      className={cn(
        'inline-flex max-w-full min-h-11 sm:min-h-9 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        styles,
        className,
      )}
    />
  );
}
