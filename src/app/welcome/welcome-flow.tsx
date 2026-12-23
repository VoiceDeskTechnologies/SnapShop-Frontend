'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Compass, Heart, LayoutTemplate, Palette, Package, Sparkles, Store, Users, WandSparkles } from 'lucide-react';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { createSupabaseBrowser } from '@/lib/supabase/client';

const questions = [
  { eyebrow: 'YOUR IDEA', title: 'What are you bringing to life?', description: 'Tell us what you’re building. We’ll use this to make your first workspace feel relevant.', options: [
    ['Products I make', 'Handmade, crafted, or designed by me'], ['A curated collection', 'Products and finds I bring together'], ['A growing brand', 'A product line with room to scale'], ['A local business', 'A shop, studio, or service in my community'], ['Still exploring', 'I’m shaping the idea as I go'],
  ] },
  { eyebrow: 'YOUR FIRST MOVE', title: 'What would feel good to tackle first?', description: 'Pick up to two. We’ll put the most useful tools within reach.', options: [
    ['Design my storefront', 'Find a look and make it mine'], ['Add products', 'Build a polished first collection'], ['Set up checkout', 'Get ready to accept orders'], ['Tell my story', 'Share what makes my business special'], ['Grow my audience', 'Bring more people to my store'],
  ] },
  { eyebrow: 'YOUR STYLE', title: 'What should your store feel like?', description: 'Choose the mood you’re drawn to. You can change every detail later.', options: [
    ['Warm & welcoming', 'Natural colors, easy confidence'], ['Bright & playful', 'Color, personality, and a little surprise'], ['Clean & considered', 'Simple layouts with room to breathe'], ['Bold & expressive', 'Strong type, striking choices'], ['Not sure yet', 'Show me a few directions'],
  ] },
] as const;

const icons = [Store, Compass, Palette] as const;
const marks = [Package, LayoutTemplate, WandSparkles, Heart, Users] as const;

export function WelcomeFlow({ name, storeName }: { name: string; storeName: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[][]>([[], [], []]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const question = questions[step]!;
  const Icon = icons[step]!;
  const toggle = (value: string) => setAnswers((current) => current.map((items, index) => {
    if (index !== step) return items;
    const exists = items.includes(value);
    if (step === 1) return exists ? items.filter((item) => item !== value) : items.length >= 2 ? [...items.slice(1), value] : [...items, value];
    return exists ? [] : [value];
  }));

  async function next() {
    setError('');
    if (!answers[step]?.length) { setError('Choose the option that feels closest to your idea.'); return; }
    if (step < questions.length - 1) { setStep((value) => value + 1); return; }
    setBusy(true);
    const supabase = createSupabaseBrowser();
    const { data: { user }, error: updateError } = await supabase.auth.getUser();
    if (!user || updateError) { setBusy(false); setError('Your session needs a refresh. Log in again and we’ll pick up here.'); return; }
    const { error: saveError } = await supabase.auth.updateUser({ data: { ...user.user_metadata, onboarding_complete: true, onboarding_interests: { business: answers[0], priorities: answers[1], aesthetic: answers[2] } } });
    setBusy(false);
    if (saveError) { setError('Your choices could not be saved yet. Please try once more.'); return; }
    router.push(`/onboarding?storeName=${encodeURIComponent(storeName)}`); router.refresh();
  }

  async function skip() {
    setBusy(true); setError('');
    const supabase = createSupabaseBrowser();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setBusy(false); setError('Your session needs a refresh. Log in again and we’ll pick up here.'); return; }
    const { error: saveError } = await supabase.auth.updateUser({ data: { ...user.user_metadata, onboarding_complete: true, onboarding_interests: { business: [], priorities: [], aesthetic: [] } } });
    setBusy(false);
    if (saveError) { setError('We could not save this just yet. Please try once more.'); return; }
    router.push(`/onboarding?storeName=${encodeURIComponent(storeName)}`); router.refresh();
  }

  return <main className="min-h-screen overflow-hidden bg-[#f6f1ec] text-gray-950">
    <div className="pointer-events-none fixed -right-24 -top-24 size-[430px] rounded-full bg-[#ffd9c7]/60 blur-[100px]"/><div className="pointer-events-none fixed -bottom-40 -left-20 size-[380px] rounded-full bg-[#e4dfce]/70 blur-[100px]"/>
    <header className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8"><SnapShopLogo markClassName="grid size-9 place-items-center rounded-xl bg-brand-500 text-brand-foreground" wordmarkClassName="font-extrabold tracking-tight text-gray-900" dotClassName="text-brand-700"/><span className="rounded-full border border-[#e8ddd5] bg-white/75 px-3 py-1.5 text-xs font-semibold text-[#76594b]">Your 14 days start now</span></header>
    <div className="relative mx-auto grid min-h-[calc(100vh-76px)] max-w-7xl items-center gap-12 px-5 py-8 lg:grid-cols-[.85fr_1.15fr] lg:px-8">
      <aside className="hidden lg:block"><span className="inline-flex items-center gap-2 rounded-full border border-[#eadcd2] bg-white/75 px-3 py-2 text-xs font-semibold uppercase tracking-[.12em] text-[#976247]"><Sparkles className="size-3.5"/>A thoughtful start</span><h1 className="mt-6 max-w-lg text-[clamp(42px,5vw,64px)] font-semibold leading-[1.02] tracking-[-.06em]">Let&apos;s make this feel like <em className="font-serif font-normal text-[#a45134]">your place.</em></h1><p className="mt-5 max-w-md text-base leading-7 text-[#716862]">A few quick choices help us bring the right ideas closer. No pressure to have everything figured out.</p>
        <div className="relative mt-10 h-64 max-w-md overflow-hidden rounded-[26px] border border-white bg-[#eae6da] shadow-[0_24px_65px_rgba(52,39,28,.10)]"><div className="absolute -right-4 top-5 size-48 rounded-full bg-[#f8c7ad]/70"/><div className="absolute bottom-0 left-7 right-7 h-36 rounded-t-[100px] bg-[#f5eee4]"/><div className="absolute bottom-10 left-1/2 grid size-28 -translate-x-1/2 place-items-center rounded-[32px] bg-gradient-to-br from-[#d68363] to-[#b65439] text-white shadow-xl"><Icon className="size-12" strokeWidth={1.3}/></div><div className="absolute bottom-5 left-5 rounded-xl border border-white/80 bg-white/85 px-4 py-3 shadow-lg"><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#a45134]">{question.eyebrow}</p><p className="mt-1 text-sm font-semibold">{question.options[step % question.options.length]?.[0] ?? 'A new beginning'}</p></div><span className="absolute right-6 top-7 grid size-10 place-items-center rounded-full bg-white text-[#a45134] shadow-md"><Sparkles className="size-4"/></span></div>
        <div className="mt-5 flex items-center gap-2 text-xs text-[#8d8179]"><span className="grid size-6 place-items-center rounded-full bg-white text-[#a45134]"><Check className="size-3.5"/></span>Fourteen days to explore. No payment details to start.</div>
      </aside>
      <section className="mx-auto w-full max-w-2xl rounded-[30px] border border-white bg-[#fffdfb]/90 p-5 shadow-[0_30px_100px_rgba(56,39,28,.11)] backdrop-blur sm:p-9">
        <div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid size-10 place-items-center rounded-2xl bg-[#fff0e8] text-[#a45134]"><Icon className="size-5"/></span><span className="text-xs font-bold uppercase tracking-[.15em] text-[#a45134]">{question.eyebrow}</span></div><span className="text-xs font-semibold text-gray-400">0{step+1} <span className="mx-1 text-gray-300">/</span> 03</span></div>
        <div className="mt-7 flex gap-1.5" aria-hidden>{questions.map((_, index)=><span key={index} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${index<=step?'bg-[#ef936e]':'bg-[#eee8e3]'}`}/>)}</div>
        <div key={step} className="mt-7 animate-[welcome-in_.35s_ease-out_both]"><h2 className="text-2xl font-semibold tracking-tight sm:text-[32px]">{question.title}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">{question.description}{step===1&&<span className="ml-1 text-gray-400">Choose up to two.</span>}</p></div>
        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">{question.options.map(([label, description], index)=>{const selected=answers[step]?.includes(label);const OptionIcon=marks[index]!;return <button key={label} type="button" onClick={()=>toggle(label)} aria-pressed={selected} className={`group flex min-h-[82px] items-center gap-3 rounded-2xl border p-3.5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${selected?'border-[#e78e6b] bg-[#fff2eb] shadow-[0_8px_22px_rgba(193,102,67,.10)]':'border-[#eee8e3] bg-white hover:border-[#f1c2ad]'}`}><span className={`grid size-10 shrink-0 place-items-center rounded-xl transition ${selected?'bg-[#ffa07a] text-[#462619]':'bg-[#f7f3ef] text-[#8c7b70] group-hover:bg-[#fff0e8] group-hover:text-[#a45134]'}`}><OptionIcon className="size-4.5"/></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-900">{label}</span><span className="mt-1 block text-xs leading-4 text-gray-500">{description}</span></span><span className={`grid size-5 shrink-0 place-items-center rounded-full border transition ${selected?'border-[#d77a59] bg-[#d77a59] text-white':'border-gray-300 bg-white text-transparent'}`}><Check className="size-3"/></span></button>})}</div>
        {error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
        <div className="mt-7 flex items-center justify-between border-t border-[#f0eae5] pt-5"><button type="button" onClick={()=>setStep((value)=>Math.max(0,value-1))} disabled={step===0||busy} className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-gray-500 hover:bg-gray-100 disabled:invisible"><ArrowLeft className="size-4"/>Back</button><div className="flex items-center gap-3"><button type="button" onClick={()=>void skip()} disabled={busy} className="hidden rounded-lg px-3 py-2 text-sm font-medium text-gray-400 hover:text-gray-700 disabled:opacity-50 sm:block">I&apos;ll do this later</button><button type="button" onClick={()=>void next()} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#FFA07A] px-5 py-3 text-sm font-semibold text-[#3b251d] shadow-sm transition hover:bg-[#f28d68] disabled:opacity-60">{busy?'Saving your setup…':step===2?'Let’s build your store':'Next'}{!busy&&<ArrowRight className="size-4"/>}</button></div></div>
      </section>
    </div>
  </main>;
}
