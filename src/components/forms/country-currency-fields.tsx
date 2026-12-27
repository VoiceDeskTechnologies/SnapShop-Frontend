'use client';

import { useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import { countryOptions, currencyOptions } from '@/lib/country-currency-data';

const fieldClass = 'mt-1.5 block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';

export function CountryFlag({ code, className = '' }: { code?: string | null; className?: string }) {
  if (!code || !/^[A-Za-z]{2}$/.test(code)) return null;
  const country = countryOptions.find((item) => item.code === code.toUpperCase());
  return <ReactCountryFlag key={code} onError={event => { event.currentTarget.hidden = true; }} countryCode={code.toUpperCase()} svg title={country?.name ?? code.toUpperCase()} aria-label={country?.name ?? code.toUpperCase()} className={className} style={{ width: '1.35em', height: '1em', verticalAlign: '-0.12em', borderRadius: 2 }} />;
}

export function CountrySelect({ name, label = 'Country or region', defaultValue = '', onChange, required = true, id, className }: {
  name: string; label?: string; defaultValue?: string; onChange?: (code: string) => void; required?: boolean; id?: string; className?: string;
}) {
  const [value, setValue] = useState(defaultValue.toUpperCase());
  const selected = countryOptions.find((country) => country.code === value);
  return <label htmlFor={id ?? name} className={`block text-sm font-medium text-gray-800 ${className ?? ''}`}>
    {label}
    <span className="mt-1.5 flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 focus-within:border-[#FFA07A] focus-within:ring-2 focus-within:ring-[#FFA07A]/20">
      <CountryFlag code={value} className="shrink-0" />
      <select id={id ?? name} name={name} value={value} onChange={(event) => { setValue(event.target.value); onChange?.(event.target.value); }} required={required} className="min-w-0 flex-1 bg-transparent py-2 text-sm text-gray-900 outline-none">
        <option value="">Select a country or region</option>
        {countryOptions.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
      </select>
    </span>
    {selected && <span className="mt-1 block text-xs font-normal text-gray-500">{selected.name}</span>}
  </label>;
}

export function CurrencySelect({ name, label = 'Store currency', defaultValue = 'USD', required = true, id, className, onChange }: {
  name: string; label?: string; defaultValue?: string; required?: boolean; id?: string; className?: string; onChange?: (code: string) => void;
}) {
  const [value, setValue] = useState(defaultValue.toUpperCase());
  const selected = currencyOptions.find((currency) => currency.code === value);
  return <label htmlFor={id ?? name} className={`block text-sm font-medium text-gray-800 ${className ?? ''}`}>
    {label}
    <select id={id ?? name} name={name} value={value} onChange={(event) => { setValue(event.target.value); onChange?.(event.target.value); }} required={required} className={fieldClass}>
      {currencyOptions.map((currency) => <option key={currency.code} value={currency.code}>{currency.code} — {currency.name} ({currency.symbol})</option>)}
    </select>
    {selected && <span className="mt-1 block text-xs font-normal text-gray-500">Store prices and checkout totals display in {selected.code}.</span>}
  </label>;
}
