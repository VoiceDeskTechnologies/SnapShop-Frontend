'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Button, Field } from '@/components/ui/ui';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { loadAuthClient, preloadAuth, useAuthFormReady } from '@/lib/supabase/load-client';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const ready = useAuthFormReady();
  const [busy, setBusy] = useState(false);
  const destination = () => {
    const next = new URLSearchParams(window.location.search).get('next');
    return next && next.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : '/dashboard';
  };
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setBusy(true);
    const form = new FormData(event.currentTarget);
    const supabase = await loadAuthClient();
    if (!supabase) {
      setBusy(false);
      setError('Could not load the account service. Please refresh and try again.');
      return;
    }
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) });
    if (signInError) {
      setError(signInError.message);
      setBusy(false);
      return;
    }
    // The destination resolves store, admin and onboarding access once on the server.
    router.replace(destination());
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#f7f6f4] p-4">
    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 shadow-[0_12px_36px_rgba(30,25,20,.07)] sm:p-9">
      <Link href="/" aria-label="SnapShop home" className="mb-7 inline-flex items-center gap-2 text-xl text-gray-900"><SnapShopLogo markClassName="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-brand-500 text-brand-foreground [transform:rotate(-7deg)] [&_svg]:[transform:rotate(7deg)]" wordmarkClassName="font-extrabold tracking-[-1.5px]" dotClassName="text-brand-700"/></Link>
      <h1 className="text-2xl font-semibold tracking-tight text-gray-950">Log in to SnapShop</h1><p className="mt-2 text-sm text-gray-500">Manage your store and keep growing.</p>
      <form method="post" onFocus={preloadAuth} onSubmit={onSubmit} className="mt-6 space-y-4"><Field label="Email" name="email" type="email" required autoComplete="email"/><Field label="Password" name="password" type="password" required minLength={8} autoComplete="current-password"/>{error&&<p role="alert" className="text-sm text-red-600">{error}</p>}<Button type="submit" disabled={!ready || busy} className="w-full">{busy?'Signing in…':'Log in'}</Button></form>
      <Link href="/forgot-password" className="mt-4 inline-block text-sm font-semibold text-[#a94a2e] hover:underline">Forgot password?</Link>
      <p className="mt-6 border-t border-gray-100 pt-5 text-center text-sm text-gray-600">New to SnapShop? <Link href="/register" className="font-semibold text-[#a94a2e] hover:underline">Create an account</Link></p>
    </div>
  </main>;
}
