'use client';

import { useState, type FormEvent } from 'react';
import { Button, Field } from '@/components/ui/ui';
import { loadAuthClient, preloadAuth, useAuthFormReady } from '@/lib/supabase/load-client';

export function ResetPasswordForm() {
  const ready = useAuthFormReady();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password'));
    if (password !== form.get('confirm')) {
      setError('The passwords must match.');
      return;
    }

    setError('');
    setBusy(true);
    try {
      const supabase = await loadAuthClient();
      if (!supabase) throw new Error('Auth service unavailable');
      const result = await supabase.auth.updateUser({ password });
      if (result.error) {
        setError(result.error.message);
        return;
      }
      window.location.replace('/dashboard');
    } catch {
      setError('The password could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <form method="post" onFocus={preloadAuth} onSubmit={submit} className="mt-6 space-y-4">
    <Field label="New password" name="password" type="password" required minLength={8} autoComplete="new-password"/>
    <Field label="Confirm new password" name="confirm" type="password" required minLength={8} autoComplete="new-password"/>
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    <Button type="submit" className="w-full" disabled={!ready || busy}>{busy ? 'Saving password…' : 'Save new password'}</Button>
  </form>;
}
