'use client';

import { useState, type FormEvent } from 'react';
import { Button, Field } from '@/components/ui/ui';
import { loadAuthClient, preloadAuth, useAuthFormReady } from '@/lib/supabase/load-client';

export function RecoveryRequestForm() {
  const ready = useAuthFormReady();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(false);
    try {
      const auth = await loadAuthClient();
      if (!auth) throw new Error('Auth service unavailable');
      await auth.auth.resetPasswordForEmail(String(form.get('email')).trim(), {
        redirectTo: new URL('/auth/recovery', window.location.origin).href,
      });
      setSent(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <p role="status" className="mt-4 text-sm leading-6 text-gray-600">
    If an account exists for that email address, you’ll receive a reset link. Open it in the same browser where you requested it.
  </p>;

  return <form method="post" onFocus={preloadAuth} onSubmit={submit} className="mt-6 space-y-4">
    <Field label="Email" name="email" type="email" required autoComplete="email"/>
    {error && <p role="alert" className="text-sm text-red-600">The account service is unavailable. Try again in a moment.</p>}
    <Button type="submit" disabled={!ready || busy} className="w-full">{busy ? 'Requesting link…' : 'Send reset link'}</Button>
  </form>;
}
