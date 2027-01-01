'use client';

import { Fragment as FormFields, useActionState, useRef, useEffect, useId, useState, type ReactNode } from 'react';
import { useSettingsEdits } from '@/components/settings/settings-workspace';
import { Button } from '@/components/ui/ui';
import type { FormState } from '@/app/actions';

function formValues(form: HTMLFormElement) {
  return JSON.stringify(Array.from(new FormData(form), ([key, value]) =>
    [key, typeof value === 'string' ? value : [value.name, value.size, value.lastModified]]));
}

/** Generic form wrapper: shows validation/server errors and resets after success. */
export function ActionForm({
  action,
  submitLabel,
  confirmMessage,
  submitVariant,
  resetOnSuccess = true,
  disabled = false,
  hideSubmit = false,
  onSuccess,
  children,
}: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submitLabel: string;
  confirmMessage?: string;
  submitVariant?: 'primary' | 'secondary' | 'danger' | 'dark';
  resetOnSuccess?: boolean;
  disabled?: boolean;
  hideSubmit?: boolean;
  onSuccess?: () => void;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  const settings = useSettingsEdits();
  const id = useId();
  const baseline = useRef('');
  const [dirty, setDirty] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (settings && ref.current) baseline.current = formValues(ref.current);
  }, [settings, revision]);

  useEffect(() => {
    if (!settings || !dirty) return;
    settings(id, {
      label: submitLabel,
      save: () => ref.current?.requestSubmit(),
      discard: () => {
        ref.current?.reset();
        setRevision(value => value + 1);
        setDirty(false);
      },
      pending, disabled,
    });
    return () => settings(id, null);
  }, [settings, dirty, id, submitLabel, pending, disabled]);

  useEffect(() => {
    if (state.success) {
      if (resetOnSuccess) ref.current?.reset();
      if (settings && ref.current) {
        baseline.current = formValues(ref.current);
        // The persisted server result establishes the baseline for the next edit.
        setDirty(false); // eslint-disable-line react-hooks/set-state-in-effect
      }
      onSuccess?.();
    }
  }, [state, resetOnSuccess, onSuccess, settings]);
  return (
    <form ref={ref} action={formAction} onInput={settings && !hideSubmit ? (event) => setDirty(Boolean(baseline.current) && formValues(event.currentTarget) !== baseline.current) : undefined} onSubmit={(event) => {
      if (confirmMessage && !window.confirm(confirmMessage)) event.preventDefault();
    }} className="space-y-4">
      <FormFields key={revision}>{children}</FormFields>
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
      {!hideSubmit && <Button type="submit" variant={submitVariant} disabled={pending || disabled}>
        {pending ? 'Saving…' : submitLabel}
      </Button>}
    </form>
  );
}
