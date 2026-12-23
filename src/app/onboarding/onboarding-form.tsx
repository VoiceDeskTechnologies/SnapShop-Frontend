'use client';

import { useActionState, useState } from 'react';
import { Button, Field } from '@/components/ui/ui';
import { CountrySelect, CurrencySelect } from '@/components/forms/country-currency-fields';
import { createStore, type FormState } from '@/app/actions';
import { defaultCurrencyForCountry } from '@/lib/country-currency-data';

export default function OnboardingForm({ defaultCountry, defaultStoreName }: { defaultCountry: string; defaultStoreName: string }) {
  const [country, setCountry] = useState(defaultCountry.toUpperCase());
  const [currency, setCurrency] = useState<string>(defaultCurrencyForCountry(defaultCountry));
  const [state, action, pending] = useActionState<FormState, FormData>(createStore, {});
  return <main className="flex min-h-screen items-center justify-center bg-[#f7f6f4] p-4"><form action={action} className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-6 shadow-[0_12px_36px_rgba(30,25,20,.07)] sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-[.16em] text-[#a94a2e]">Store setup</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-950">Create your first store</h1><p className="mt-2 text-sm leading-5 text-gray-500">Choose where you do business and how customers will see prices. You can add more stores later.</p>
    <div className="mt-6 space-y-5"><Field label="Store name" name="name" required maxLength={120} autoComplete="organization" defaultValue={defaultStoreName} placeholder="DreamBigger Store"/><input type="hidden" name="country" value={country}/><div className="grid gap-4 sm:grid-cols-2"><CountrySelect name="countryPicker" label="Store country or region" defaultValue={country} onChange={(code)=>{setCountry(code);setCurrency(defaultCurrencyForCountry(code));}} id="store-country"/><CurrencySelect name="currency" label="Main store currency" defaultValue={currency} onChange={setCurrency}/></div><p className="rounded-lg bg-[#fff6f1] px-3 py-2.5 text-xs leading-5 text-[#714b3e]">This currency will be used for product prices and checkout. A currency switcher app can offer shoppers other display currencies.</p>{state.error&&<p role="alert" className="text-sm text-red-700">{state.error}</p>}<Button type="submit" disabled={pending||!country} className="w-full">{pending?'Creating your store…':'Create store'}</Button></div>
  </form></main>;
}
