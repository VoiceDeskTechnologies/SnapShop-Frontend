'use client';

import { useActionState, useRef, useEffect, type ReactNode } from 'react';
import { Button } from '@/components/ui/ui';
import type { FormState } from '@/app/actions';

/** Generic form wrapper: shows validation/server errors and resets after success. */
export function ActionForm({
  action,
  submitLabel,
  confirmMessage,
  resetOnSuccess = true,
  disabled = false,
  hideSubmit = false,
  onSuccess,
  children,
}: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submitLabel: string;
  confirmMessage?: string;
  resetOnSuccess?: boolean;
  disabled?: boolean;
  hideSubmit?: boolean;
  onSuccess?: () => void;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.success) {
      if (resetOnSuccess) ref.current?.reset();
      onSuccess?.();
    }
  }, [state, resetOnSuccess, onSuccess]);
  return (
    <form ref={ref} action={formAction} onSubmit={(event) => {
      if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
    }} className="space-y-4">
      {children}
      {state.fieldErrors && Object.entries(state.fieldErrors).map(([field, error]) => (
        <p key={field} role="alert" className="text-sm text-red-600">{field}: {error}</p>
      ))}
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="break-all text-sm text-emerald-700">
          {state.success}
        </p>
      )}
      {!hideSubmit && <Button type="submit" disabled={pending || disabled}>
        {pending ? 'Saving…' : submitLabel}
      </Button>}
    </form>
  );
}
