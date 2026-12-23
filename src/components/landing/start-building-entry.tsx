'use client';

import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { createSupabaseBrowser } from '@/lib/supabase/client';
import { CountrySelect } from '@/components/forms/country-currency-fields';

type Step = 'email' | 'login' | 'name' | 'business' | 'address' | 'password';
type Details = { fullName: string; businessName: string; line1: string; line2: string; city: string; region: string; postalCode: string; country: string; password: string; confirmPassword: string };
const blank: Details = { fullName: '', businessName: '', line1: '', line2: '', city: '', region: '', postalCode: '', country: '', password: '', confirmPassword: '' };
const inputClass = 'mt-1.5 block w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#f18b68] focus:ring-4 focus:ring-[#ffa07a]/15';

export function StartBuildingEntry() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<Step>('email');
  const [details, setDetails] = useState(blank);
  const [loginPassword, setLoginPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [showModal, setShowModal] = useState(false);

  function update<K extends keyof Details>(key: K, value: Details[K]) { setDetails((current) => ({ ...current, [key]: value })); }
  function close() { setShowModal(false); setStep('email'); setError(''); setNotice(''); }

  async function checkEmail(event: FormEvent) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    try {
      const response = await fetch('/api/auth/email-status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email.trim() }) });
      const result = await response.json() as { exists?: boolean; error?: string };
      if (!response.ok || typeof result.exists !== 'boolean') { setError(result.error ?? 'We could not check that address. Try again.'); setBusy(false); return; }
      setStep(result.exists ? 'login' : 'name'); setShowModal(true);
    } catch { setError('We could not check that address. Try again.'); }
    setBusy(false);
  }

  async function goNext(event: FormEvent) {
    event.preventDefault(); setError('');
    if (step === 'name') { if (details.fullName.trim().length < 2) return setError('Add your name to continue.'); setStep('business'); return; }
    if (step === 'business') { if (details.businessName.trim().length < 2) return setError('Give your business a name to continue.'); setStep('address'); return; }
    if (step === 'address') { if (!details.country || !details.line1.trim() || !details.city.trim()) return setError('Add your country, street address, and city to continue.'); setStep('password'); return; }
    if (step === 'password') await createAccount();
  }

  async function createAccount() {
    if (details.password.length < 8) { setError('Choose a password with at least 8 characters.'); return; }
    if (details.password !== details.confirmPassword) { setError('Those passwords do not match yet.'); return; }
    setBusy(true);
    const supabase = createSupabaseBrowser();
    const address = { line1: details.line1.trim(), line2: details.line2.trim(), city: details.city.trim(), region: details.region.trim(), postal_code: details.postalCode.trim(), country_code: details.country };
    const { data, error: signUpError } = await supabase.auth.signUp({ email: email.trim(), password: details.password, options: { data: { full_name: details.fullName.trim(), business_name: details.businessName.trim(), store_name: details.businessName.trim(), address, country_code: details.country, onboarding_complete: false } } });
    setBusy(false);
    if (signUpError) { setError(signUpError.message); return; }
    if (data.session) { router.push(`/welcome?storeName=${encodeURIComponent(details.businessName.trim())}`); router.refresh(); return; }
    setNotice('Your account is reserved. Check your inbox to confirm your email, then sign in to finish your store setup. Your 14-day trial starts now.');
  }

  async function logIn(event: FormEvent) {
    event.preventDefault(); setError(''); setBusy(true);
    const supabase = createSupabaseBrowser();
    const { data, error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password: loginPassword });
    if (loginError) { setBusy(false); setError(loginError.message); return; }
    const account = await fetch('/api/auth/account-status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accessToken: data.session.access_token }) }).then((response) => response.ok ? response.json() as Promise<{ hasStores: boolean }> : null).catch(() => null);
    const hasStores = account?.hasStores ?? false;
    const next = hasStores ? '/dashboard' : data.user.user_metadata.onboarding_complete ? '/onboarding' : '/welcome';
    router.replace(next); router.refresh();
  }

  const stepNumber = step === 'name' ? 1 : step === 'business' ? 2 : step === 'address' ? 3 : 4;
  const renderField = (label: string, key: keyof Details, props: InputHTMLAttributes<HTMLInputElement> = {}) => <label className="block text-sm font-medium text-gray-700">{label}<input value={details[key] as string} onChange={(event) => update(key, event.target.value)} className={inputClass} {...props}/></label>;

  return <>
    <div className="mt-8 flex w-full flex-wrap items-center gap-5">
    <div className="w-full max-w-[470px] rounded-[18px] border border-[#342b27] bg-[#171513] p-4 text-white shadow-[0_18px_45px_rgba(27,20,16,.19)] sm:p-5">
      <p className="text-lg font-semibold tracking-tight sm:text-xl">Make room for your next idea.</p>
      <p className="mt-1 text-sm text-white/65">Build your store free for 14 days. No card to get started.</p>
      <form onSubmit={checkEmail} className="mt-4 flex items-center gap-2 rounded-full border border-white/20 bg-white/10 p-1.5 pl-4 shadow-inner focus-within:border-[#ffa07a] focus-within:ring-4 focus-within:ring-[#ffa07a]/15">
        <label className="sr-only" htmlFor="start-building-email">Email address</label>
        <input id="start-building-email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-white/50"/>
        <button type="submit" disabled={busy} aria-label="Continue with email" className="grid size-11 shrink-0 place-items-center rounded-full bg-[#fff] text-[#201b18] transition hover:bg-[#ffa07a] disabled:opacity-60"><ArrowRight className="size-5"/></button>
      </form>
      {error && !showModal && <p role="alert" className="mt-2 text-xs text-[#ffc4af]">{error}</p>}
      <p className="mt-2 text-[11px] leading-4 text-white/45">Your email is only used to start your SnapShop account.</p>
    </div>
    <a href="#snapbot" className="inline-flex items-center gap-2 text-sm font-bold text-[#393241] hover:text-[#9f4b32]">Meet SnapBot <ArrowUpRight className="size-4"/></a>
    </div>

    {showModal && <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-[#211a17]/55 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="welcome-title" className="relative my-auto w-full max-w-xl overflow-hidden rounded-[28px] border border-white/80 bg-[#fffdfb] shadow-[0_35px_120px_rgba(26,17,13,.28)]">
        <div className="relative overflow-hidden bg-[#261e1a] px-6 pb-6 pt-6 text-white sm:px-8"><span className="pointer-events-none absolute -right-10 -top-20 size-60 rounded-full bg-[#ff9c78]/20 blur-3xl"/><div className="relative flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm font-semibold"><span className="grid size-8 place-items-center rounded-[10px] bg-[#ffa07a] text-[#492417]"><Sparkles className="size-4"/></span>SnapShop</span><button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"><X className="size-4"/></button></div>
          {step !== 'email' && step !== 'login' && <div className="relative mt-6 flex items-center gap-2" aria-label={`Step ${stepNumber} of 4`}>{[1,2,3,4].map((number)=><span key={number} className={`h-1 flex-1 rounded-full transition ${number <= stepNumber ? 'bg-[#ffa07a]' : 'bg-white/20'}`}/>)}</div>}
          <div key={step} className="relative mt-6 animate-[welcome-in_.35s_ease-out_both]"><h2 id="welcome-title" className="text-2xl font-semibold tracking-tight sm:text-[28px]">{step === 'login' ? 'Welcome back.' : step === 'name' ? 'First, what should we call you?' : step === 'business' ? 'What are you building?' : step === 'address' ? 'Where is your business based?' : step === 'password' ? 'Make your account yours.' : 'Let’s get you started.'}</h2><p className="mt-2 max-w-lg text-sm leading-5 text-white/65">{step === 'login' ? `We found a SnapShop account for ${email}. Log in to keep going.` : step === 'name' ? 'A little introduction makes this feel like your space.' : step === 'business' ? 'This can be your store name. You can refine it later.' : step === 'address' ? 'We use this to set your store region and local defaults.' : step === 'password' ? 'Your free 14-day trial starts when you create your account.' : 'A few quick details and we’ll shape a workspace around you.'}</p></div>
        </div>
        <div className="p-6 sm:p-8">
          {step === 'login' ? <form onSubmit={logIn} className="space-y-4"><label className="block text-sm font-medium text-gray-700">Email<input type="email" value={email} readOnly className={`${inputClass} bg-gray-50 text-gray-500`}/></label><label className="block text-sm font-medium text-gray-700">Password<input type="password" required autoComplete="current-password" value={loginPassword} onChange={(event)=>setLoginPassword(event.target.value)} className={inputClass} placeholder="Your password"/></label><button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFA07A] px-5 py-3 text-sm font-semibold text-[#3b251d] disabled:opacity-60">{busy ? 'Signing in…' : 'Log in and continue'}<ArrowUpRight className="size-4"/></button><Link href="/login" className="block text-center text-xs font-semibold text-[#a94a2e] hover:underline">More sign-in options</Link><button type="button" onClick={()=>{setStep('email');setError('');}} className="w-full py-2 text-sm text-gray-500 hover:text-gray-900">Use another email</button></form>
          : notice ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check className="size-5"/></span><p role="status" className="mt-3 text-sm leading-6 text-emerald-900">{notice}</p><button type="button" onClick={close} className="mt-4 text-sm font-semibold text-emerald-800 underline">Back to SnapShop</button></div>
          : <form onSubmit={goNext} className="space-y-4">
            {step === 'name' && renderField('Your name','fullName',{autoComplete:'name',placeholder:'e.g. Jordan Blake',required:true})}
            {step === 'business' && renderField('Business or store name','businessName',{autoComplete:'organization',placeholder:'e.g. Goodthings Studio',required:true})}
            {step === 'address' && <div className="grid gap-4 sm:grid-cols-2">{renderField('Street address','line1',{autoComplete:'address-line1',placeholder:'Address',required:true})}{renderField('Apartment or suite','line2',{autoComplete:'address-line2',placeholder:'Optional'})}{renderField('City or town','city',{autoComplete:'address-level2',placeholder:'City',required:true})}{renderField('Parish, state or region','region',{autoComplete:'address-level1',placeholder:'Region'})}{renderField('Postal code','postalCode',{autoComplete:'postal-code',placeholder:'Optional'})}<CountrySelect name="signupCountry" label="Country or region" defaultValue={details.country} onChange={(value)=>update('country',value)} id="signup-country"/></div>}
            {step === 'password' && <><label className="block text-sm font-medium text-gray-700">Email address<input type="email" value={email} readOnly className={`${inputClass} bg-gray-50 text-gray-500`}/></label>{renderField('Password','password',{type:'password',autoComplete:'new-password',minLength:8,placeholder:'At least 8 characters',required:true})}{renderField('Confirm password','confirmPassword',{type:'password',autoComplete:'new-password',minLength:8,placeholder:'Enter it once more',required:true})}<p className="rounded-xl bg-[#fff4ed] p-3 text-xs leading-5 text-[#714b3e]">Explore every part of your workspace for 14 days. Choose a plan only when you’re ready to continue.</p></>}
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="flex items-center justify-between gap-3 pt-2"><button type="button" onClick={()=>{setError('');setStep(step === 'business' ? 'name' : step === 'address' ? 'business' : step === 'password' ? 'address' : 'email');}} className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-100"><ChevronLeft className="size-4"/>Back</button><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#FFA07A] px-5 py-3 text-sm font-semibold text-[#3b251d] shadow-sm hover:bg-[#f28d68] disabled:opacity-60">{busy ? 'Creating your account…' : step === 'password' ? 'Create my account' : 'Continue'}{!busy&&<ChevronRight className="size-4"/>}</button></div>
          </form>}
          {step !== 'login' && !notice && <p className="mt-5 text-center text-[11px] leading-5 text-gray-400">By continuing, you agree to SnapShop&apos;s <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.</p>}
        </div>
      </section>
    </div>}
  </>;
}
