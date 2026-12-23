'use client';

import { useState } from 'react';

const PRESETS = [7, 30, 90, 365] as const;

export function DateRangeFilter({ pathname, days, from, to, preserve = {} }: { pathname: string; days: number; from?: string; to?: string; preserve?: Record<string, string> }) {
  const custom = Boolean(from && to);
  const [selection, setSelection] = useState(custom ? 'custom' : String(days));
  const [start, setStart] = useState(from ?? '');
  const [end, setEnd] = useState(to ?? '');
  return <div className="flex flex-wrap items-center justify-end gap-2">
    <label className="sr-only" htmlFor={`${pathname}-date-range`}>Date range</label>
    <select id={`${pathname}-date-range`} value={selection} onChange={(event) => {
      const value = event.target.value;
      setSelection(value);
      if (value !== 'custom') { const params = new URLSearchParams({ ...preserve, days: value }); window.location.assign(`${pathname}?${params}`); }
    }} className="min-w-44 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100">
      {PRESETS.map((range) => <option key={range} value={range}>Last {range} days</option>)}
      <option value="custom">Custom range</option>
    </select>
    {selection === 'custom' && <form action={pathname} className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 shadow-sm">{Object.entries(preserve).map(([key, value]) => <input key={key} type="hidden" name={key} value={value}/>)}
      <label className="sr-only" htmlFor={`${pathname}-from`}>Start date</label>
      <input id={`${pathname}-from`} type="date" name="from" required value={start} max={end || undefined} onChange={(event) => setStart(event.target.value)} className="rounded-md border border-gray-300 px-2.5 py-1.5 text-sm" />
      <span aria-hidden="true" className="text-gray-400">to</span>
      <label className="sr-only" htmlFor={`${pathname}-to`}>End date</label>
      <input id={`${pathname}-to`} type="date" name="to" required value={end} min={start || undefined} onChange={(event) => setEnd(event.target.value)} className="rounded-md border border-gray-300 px-2.5 py-1.5 text-sm" />
      <button type="submit" className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700">Apply</button>
    </form>}
  </div>;
}
