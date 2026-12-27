'use client';

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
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

  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (dialog.current) dialog.current.scrollTop = 0;
  }, [step, notice]);
  useEffect(() => {
    if (!showModal) return;
    const modal = dialog.current;
    modal?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      modal?.close();
      document.body.style.overflow = previous;
    };
  }, [showModal]);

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
    <div className="mt-7 w-full max-w-[490px]">
      <form onSubmit={checkEmail} className="flex min-w-0 items-center gap-1 rounded-full border border-[#d9d2cc] bg-white p-1.5 pl-4 shadow-[0_6px_22px_#6338140d] focus-within:border-[#b14624] focus-within:ring-4 focus-within:ring-orange-100 sm:pl-6">
        <label className="sr-only" htmlFor="start-building-email">Email address</label>
        <input id="start-building-email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address" className="w-0 min-w-0 flex-1 bg-transparent py-2 text-base text-stone-900 placeholder:text-stone-500 focus-visible:shadow-none focus-visible:outline-none"/>
        <button type="submit" disabled={busy} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#24201f] px-3 text-sm font-semibold text-white transition hover:bg-[#8f3e23] disabled:opacity-60 sm:min-h-12 sm:px-6">
          {busy ? 'Checking...' : 'Start free'}<ArrowRight className="size-4"/>
        </button>
      </form>
      {error && !showModal && <p role="alert" className="mt-2 text-sm text-red-800">{error}</p>}
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600"><span className="inline-flex items-center gap-1"><Check size={14}/>14-day free trial</span><span className="inline-flex items-center gap-1"><Check size={14}/>No credit card required</span></p>
    </div>

    {showModal && <dialog ref={dialog} aria-labelledby="welcome-title" onCancel={close} className="fixed inset-0 m-auto w-[min(36rem,94vw)] max-h-[94dvh] overflow-y-auto overscroll-contain [overflow-wrap:anywhere] max-sm:[&_input]:text-base max-sm:[&_select]:text-base [&_label]:min-w-0 rounded-[28px] bg-transparent text-left backdrop:bg-[#211a17]/55 backdrop:backdrop-blur-sm" onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <section className="relative my-auto w-full max-w-xl overflow-hidden rounded-[28px] border border-white/80 bg-[#fffdfb] shadow-[0_35px_120px_rgba(26,17,13,.28)]">
        <div className="relative overflow-hidden bg-[#261e1a] px-6 pb-6 pt-6 text-white sm:px-8"><span className="pointer-events-none absolute -right-10 -top-20 size-60 rounded-full bg-[#ff9c78]/20 blur-3xl"/><div className="relative flex items-center justify-between"><span className="inline-flex items-center gap-2 text-sm font-semibold"><span className="grid size-8 place-items-center rounded-[10px] bg-[#ffa07a] text-[#492417]"><Sparkles className="size-4"/></span>SnapShop</span><button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"><X className="size-4"/></button></div>
          {step !== 'email' && step !== 'login' && <div className="relative mt-6 flex items-center gap-2" aria-label={`Step ${stepNumber} of 4`}>{[1,2,3,4].map((number)=><span key={number} className={`h-1 flex-1 rounded-full transition ${number <= stepNumber ? 'bg-[#ffa07a]' : 'bg-white/20'}`}/>)}</div>}
          <div key={step} className="relative mt-6 animate-[welcome-in_.35s_ease-out_both]"><h2 id="welcome-title" className="text-2xl font-semibold tracking-tight sm:text-[28px]">{step === 'login' ? 'Welcome back.' : step === 'name' ? 'First, what should we call you?' : step === 'business' ? 'What are you building?' : step === 'address' ? 'Where is your business based?' : step === 'password' ? 'Make your account yours.' : 'Let’s get you started.'}</h2><p className="mt-2 max-w-lg text-sm leading-5 text-white/65">{step === 'login' ? `We found a SnapShop account for ${email}. Log in to keep going.` : step === 'name' ? 'A little introduction makes this feel like your space.' : step === 'business' ? 'This can be your store name. You can refine it later.' : step === 'address' ? 'We use this to set your store region and local defaults.' : step === 'password' ? 'Your free 14-day trial starts when you create your account.' : 'A few quick details and we’ll shape a workspace around you.'}</p></div>
        </div>
        <div className="p-4 sm:p-8">
          {step === 'login' ? <form onSubmit={logIn} className="space-y-4"><label className="block text-sm font-medium text-gray-700">Email<input type="email" value={email} readOnly className={`${inputClass} bg-gray-50 text-gray-500`}/></label><label className="block text-sm font-medium text-gray-700">Password<input type="password" required autoComplete="current-password" value={loginPassword} onChange={(event)=>setLoginPassword(event.target.value)} className={inputClass} placeholder="Your password"/></label><button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FFA07A] px-3 py-3 sm:px-5 text-sm font-semibold text-[#3b251d] disabled:opacity-60">{busy ? 'Signing in…' : 'Log in and continue'}<ArrowUpRight className="size-4"/></button><Link href="/login" className="block text-center text-xs font-semibold text-[#a94a2e] hover:underline">More sign-in options</Link><button type="button" onClick={()=>{setStep('email');setError('');}} className="w-full py-2 text-sm text-gray-500 hover:text-gray-900">Use another email</button></form>
          : notice ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check className="size-5"/></span><p role="status" className="mt-3 text-sm leading-6 text-emerald-900">{notice}</p><button type="button" onClick={close} className="mt-4 text-sm font-semibold text-emerald-800 underline">Back to SnapShop</button></div>
          : <form onSubmit={goNext} className="space-y-4">
            {step === 'name' && renderField('Your name','fullName',{autoComplete:'name',placeholder:'e.g. Jordan Blake',required:true})}
            {step === 'business' && renderField('Business or store name','businessName',{autoComplete:'organization',placeholder:'e.g. Goodthings Studio',required:true})}
            {step === 'address' && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{renderField('Street address','line1',{autoComplete:'address-line1',placeholder:'Address',required:true})}{renderField('Apartment or suite','line2',{autoComplete:'address-line2',placeholder:'Optional'})}{renderField('City or town','city',{autoComplete:'address-level2',placeholder:'City',required:true})}{renderField('Parish, state or region','region',{autoComplete:'address-level1',placeholder:'Region'})}{renderField('Postal code','postalCode',{autoComplete:'postal-code',placeholder:'Optional'})}<CountrySelect name="signupCountry" label="Country or region" defaultValue={details.country} onChange={(value)=>update('country',value)} id="signup-country"/></div>}
            {step === 'password' && <><label className="block text-sm font-medium text-gray-700">Email address<input type="email" value={email} readOnly className={`${inputClass} bg-gray-50 text-gray-500`}/></label>{renderField('Password','password',{type:'password',autoComplete:'new-password',minLength:8,placeholder:'At least 8 characters',required:true})}{renderField('Confirm password','confirmPassword',{type:'password',autoComplete:'new-password',minLength:8,placeholder:'Enter it once more',required:true})}<p className="rounded-xl bg-[#fff4ed] p-3 text-xs leading-5 text-[#714b3e]">Explore every part of your workspace for 14 days. Choose a plan only when you’re ready to continue.</p></>}
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2"><button type="button" onClick={()=>{setError('');setStep(step === 'business' ? 'name' : step === 'address' ? 'business' : step === 'password' ? 'address' : 'email');}} className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-100"><ChevronLeft className="size-4"/>Back</button><button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#FFA07A] px-3 py-3 sm:px-5 text-sm font-semibold text-[#3b251d] shadow-sm hover:bg-[#f28d68] disabled:opacity-60">{busy ? 'Creating your account…' : step === 'password' ? 'Create my account' : 'Continue'}{!busy&&<ChevronRight className="size-4"/>}</button></div>
          </form>}
          {step !== 'login' && !notice && <p className="mt-5 text-center text-[11px] leading-5 text-gray-400">By continuing, you agree to SnapShop&apos;s <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.</p>}
        </div>
      </section>
    </dialog>}
  </>;
}
