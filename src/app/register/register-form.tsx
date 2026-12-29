'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { Button, Field } from '@/components/ui/ui';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { CountrySelect } from '@/components/forms/country-currency-fields';
import { loadAuthClient, preloadAuth, useAuthFormReady } from '@/lib/supabase/load-client';

const inputClass = 'mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';
const referralOptions = ['Search engine', 'Social media', 'Friend or colleague', 'Online advertisement', 'Event or webinar', 'App marketplace', 'Other'];

export default function RegisterForm() {
  const router = useRouter();
  const [country, setCountry] = useState('');
  const [referral, setReferral] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const ready = useAuthFormReady();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setNotice(null);
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');
    const other = String(form.get('heardAboutOther') ?? '').trim();
    if (password !== confirmPassword) { setError('Your passwords do not match.'); return; }
    if (referral === 'Other' && !other) { setError('Tell us where you heard about SnapShop.'); return; }
    if (!country) { setError('Choose your country or region.'); return; }
    setBusy(true);
    const supabase = await loadAuthClient();
    if (!supabase) {
      setBusy(false);
      setError('Could not load the account service. Please refresh and try again.');
      return;
    }
    const address = { line1:String(form.get('addressLine1')??'').trim(), line2:String(form.get('addressLine2')??'').trim(), city:String(form.get('city')??'').trim(), region:String(form.get('region')??'').trim(), postal_code:String(form.get('postalCode')??'').trim(), country_code:country };
    const { data, error: signUpError } = await supabase.auth.signUp({
      email:String(form.get('email')??'').trim(), password,
      options:{data:{full_name:String(form.get('fullName')??'').trim(),address,country_code:country,heard_about_us:referral,heard_about_us_other:referral==='Other'?other:null}},
    });
    if (signUpError) { setBusy(false); setError(signUpError.message); return; }
    if (data.session) { router.replace('/onboarding'); return; }
    setBusy(false);
    setNotice('Your account is ready. Check your email to confirm your address, then log in to finish setting up your store.');
  }

  return <main className="min-h-dvh bg-[#f7f6f4] px-3 py-4 sm:px-4 sm:py-12 [overflow-wrap:anywhere] max-sm:[&_input]:text-base max-sm:[&_select]:text-base [&_label]:min-w-0 [&_input]:min-w-0 [&_select]:min-w-0">
    <div className="mx-auto grid max-w-6xl grid-cols-1 rounded-3xl border border-gray-200 bg-white shadow-[0_18px_60px_rgba(30,25,20,.08)] lg:grid-cols-[.76fr_1.24fr]">
      <aside className="relative hidden rounded-l-3xl flex-col justify-between overflow-hidden bg-[#211b18] p-10 text-white lg:flex"><div className="absolute -right-32 -top-24 size-96 rounded-full bg-[#ff9d79]/20 blur-3xl"/><Link href="/" className="relative inline-flex w-fit items-center gap-3"><SnapShopLogo markClassName="grid size-[38px] place-items-center rounded-xl bg-[#FFA07A] text-[#4a2418]" wordmarkClassName="font-extrabold tracking-tight text-white" dotClassName="text-[#FFA07A]"/></Link><div className="relative my-16"><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#ffb392]">A better way to sell</p><h1 className="mt-4 max-w-md text-4xl font-semibold leading-tight tracking-[-.04em]">Your next chapter starts here.</h1><p className="mt-4 max-w-sm text-sm leading-6 text-white/65">Create your account, bring your business details, and build a storefront around your ideas.</p></div><p className="relative text-xs text-white/45">One account. Your store, your way.</p></aside>
      <section className="min-w-0 p-4 sm:p-8 lg:p-10"><div className="mb-6 flex flex-wrap items-center justify-between gap-3 lg:mb-8"><Link href="/" className="inline-flex items-center gap-2 lg:hidden"><SnapShopLogo markClassName="grid size-8 place-items-center rounded-[10px] bg-brand-500 text-brand-foreground" wordmarkClassName="font-extrabold tracking-tight text-gray-900" dotClassName="text-brand-700"/></Link><span className="text-sm text-gray-500 sm:ml-auto">Already have an account? <Link href="/login" className="font-semibold text-[#a94a2e] hover:underline">Log in</Link></span></div>
        <div className="mb-6"><p className="text-xs font-semibold uppercase tracking-[.16em] text-[#a94a2e]">Create your account</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950 sm:text-3xl">Let’s get to know you</h2><p className="mt-2 text-sm leading-5 text-gray-500">A few details help us set up your merchant account.</p></div>
        <form method="post" onFocus={preloadAuth} onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Field label="Full name" name="fullName" required maxLength={120} autoComplete="name"/><Field label="Email address" name="email" type="email" required maxLength={254} autoComplete="email" className={inputClass}/></div>
          <div className="rounded-2xl border border-gray-200 p-3 sm:p-5"><h3 className="text-sm font-semibold text-gray-900">Your address</h3><p className="mt-1 text-xs text-gray-500">Used for your merchant profile and account records.</p><div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"><Field label="Address" name="addressLine1" required maxLength={200} autoComplete="address-line1" className={inputClass}/><Field label="Apartment, suite, etc." name="addressLine2" maxLength={200} autoComplete="address-line2" className={inputClass}/><Field label="City or town" name="city" required maxLength={120} autoComplete="address-level2" className={inputClass}/><Field label="State, parish or region" name="region" maxLength={120} autoComplete="address-level1" className={inputClass}/><Field label="Postal code" name="postalCode" maxLength={32} autoComplete="postal-code" className={inputClass}/><CountrySelect name="country" label="Country or region" defaultValue={country} onChange={setCountry} id="registration-country"/></div></div>
          <div className="rounded-2xl border border-gray-200 p-3 sm:p-5"><h3 className="text-sm font-semibold text-gray-900">Secure your account</h3><div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"><Field label="Password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass}/><Field label="Confirm password" name="confirmPassword" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass}/></div><p className="mt-2 text-xs text-gray-500">Use at least 8 characters.</p></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><label className="block text-sm font-medium text-gray-800">How did you hear about SnapShop?<select name="heardAboutUs" value={referral} onChange={(event)=>setReferral(event.target.value)} required className={inputClass}><option value="">Choose an option</option>{referralOptions.map((option)=><option key={option} value={option}>{option}</option>)}</select></label>{referral==='Other'&&<Field label="Tell us where you heard about us" name="heardAboutOther" required maxLength={180} className={inputClass}/>}</div>
          {error&&<p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}{notice&&<p role="status" className="rounded-lg bg-green-50 px-3 py-2.5 text-sm leading-5 text-green-800">{notice}</p>}
          <Button type="submit" disabled={!ready || busy} className="w-full">{busy?'Creating your account…':'Create account'}</Button>
          <p className="text-center text-xs leading-5 text-gray-500">By creating an account, you agree to SnapShop’s <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.</p>
        </form>
      </section>
    </div>
  </main>;
}
