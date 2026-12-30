'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { countries, getEmojiFlag } from 'countries-list';
import { ChevronDown, Search } from 'lucide-react';

type StateRule = { rate?: string; counties?: string[] };
type Rule = { rate?: string; states?: Record<string, StateRule> };
type Rules = Record<string, Rule>;
type StateRate = { state: string; rate: number; note: string | null; effectiveDate: string | null; retrievedAt: string | null };
type CountyRate = { name: string; rate: number; stacking: 'additive' | 'all_in'; type: string };
const states: [string, string][] = [
  ['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming'],['DC','District of Columbia'],
];
const list = Object.entries(countries).map(([code, country]) => ({ code, name: country.name, flag: getEmojiFlag(code as keyof typeof countries) })).sort((a,b) => a.name.localeCompare(b.name));
const validRate = (value: string) => /^\d{1,2}(?:\.\d{1,3})?$/.test(value) ? value : '';

export function TaxRegionPicker({ initialRules, fallbackRate }: { initialRules: string; fallbackRate: string }) {
  const [rules, setRules] = useState<Rules>(() => { try { const initial = JSON.parse(initialRules || '{}') as Rules; if (initial.US && !initial.US.states) initial.US.states = Object.fromEntries(states.map(([state]) => [state, {}])); for (const stateRule of Object.values(initial.US?.states ?? {})) { const oldCounties: unknown = stateRule.counties; if (typeof oldCounties === 'string') stateRule.counties = oldCounties.split(/\r?\n/).map((line: string) => line.split('=')[0]?.trim()).filter((name: string | undefined): name is string => Boolean(name)); } return initial; } catch { return {}; } });
  const persistedRules = useRef<HTMLInputElement>(null);
  useEffect(() => { persistedRules.current?.dispatchEvent(new Event('input', { bubbles: true })); }, [rules]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [openState, setOpenState] = useState<string | null>(null);
  const [countryRates, setCountryRates] = useState<Record<string, { rate: number; lastReviewed: string | null }>>({});
  const [stateRates, setStateRates] = useState<StateRate[]>([]);
  const [countyCache, setCountyCache] = useState<Record<string, CountyRate[]>>({});
  const [countyQuery, setCountyQuery] = useState('');
  const [loadingState, setLoadingState] = useState<string | null>(null);
  useEffect(() => {
    fetch('/api/tax-rates/global').then((response) => response.ok ? response.json() : null).then((payload) => {
      if (Array.isArray(payload?.countries)) setCountryRates(Object.fromEntries(payload.countries.map((item: { countryCode: string; rate: number; lastReviewed: string | null }) => [item.countryCode, { rate: item.rate, lastReviewed: item.lastReviewed }])));
    }).catch(() => undefined);
    fetch('/api/tax-rates/us').then((response) => response.ok ? response.json() : null).then((payload) => {
      if (Array.isArray(payload?.states)) setStateRates(payload.states as StateRate[]);
    }).catch(() => undefined);
  }, []);
  const selected = useMemo(() => Object.keys(rules).filter((code) => list.some((country) => country.code === code)), [rules]);
  const visible = list.filter((country) => country.name.toLowerCase().includes(query.toLowerCase()) || country.code.toLowerCase().includes(query.toLowerCase()));
  const setCountry = (code: string, checked: boolean) => setRules((current) => {
    const next = { ...current };
    if (checked) next[code] ??= { rate: '', ...(code === 'US' ? { states: Object.fromEntries(states.map(([state]) => [state, { counties: undefined }])) } : {}) };
    else delete next[code];
    return next;
  });
  const updateCountry = (code: string, value: Partial<Rule>) => setRules((current) => ({ ...current, [code]: { ...(current[code] ?? { rate: validRate(fallbackRate) }), ...value } }));
  const setState = (state: string, checked: boolean) => {
    const next = { ...(rules.US?.states ?? {}) };
    if (checked) next[state] ??= {};
    else delete next[state];
    updateCountry('US', { states: next });
  };
  const loadCountyRates = async (state: string) => {
    if (countyCache[state]) return;
    setLoadingState(state);
    try {
      const response = await fetch(`/api/tax-rates/us/${state}`);
      if (response.ok) { const payload = await response.json(); setCountyCache((current) => ({ ...current, [state]: payload.counties ?? [] })); }
    } finally { setLoadingState(null); }
  };
  const toggleStateOpen = (state: string) => {
    const next = openState === state ? null : state;
    setOpenState(next);
    setCountyQuery('');
    if (next) void loadCountyRates(state);
  };
  const toggleCounty = (state: string, county: string, checked: boolean) => {
    const all = countyCache[state] ?? [];
    const current = rules.US?.states?.[state]?.counties;
    const chosen = new Set(current ?? all.map((item) => item.name));
    if (checked) chosen.add(county); else chosen.delete(county);
    const statesNext = { ...(rules.US?.states ?? {}), [state]: { ...(rules.US?.states?.[state] ?? {}), counties: [...chosen] } };
    updateCountry('US', { states: statesNext });
  };
  const codes = selected.join(',');
  return <div className="space-y-3">
    <input ref={persistedRules} type="hidden" name="tax_jurisdictions" value={JSON.stringify(rules)} />
    <input type="hidden" name="tax_country_codes" value={codes} />
    <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-gray-900">Countries and regions</p><p className="text-xs text-gray-500">{selected.length ? `${selected.length} selected` : 'Choose where you collect tax'}</p></div><span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">{selected.length}</span></div>
    <label className="relative block"><span className="sr-only">Search countries</span><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"/><input role="searchbox" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search countries" className="h-10 w-full rounded-lg border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-[#FFA07A]"/></label>
    <div className="max-h-[23rem] overflow-y-auto rounded-xl border border-gray-200">
      {visible.map((country) => { const rule = rules[country.code]; const isOpen = open === country.code; const rate = countryRates[country.code]; return <div key={country.code} className="border-b border-gray-100 last:border-0">
        <div className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50">
          <input aria-label={`Collect tax in ${country.name}`} type="checkbox" checked={!!rule} onChange={(event) => setCountry(country.code,event.target.checked)} className="size-4 rounded accent-[#e87854]"/>
          <span className="text-lg leading-none" aria-hidden="true">{country.flag}</span><span className="min-w-0 flex-1 text-sm font-medium text-gray-800">{country.name}</span>
          {rule && <><span title={rate?.lastReviewed ? `Rate last reviewed ${rate.lastReviewed}` : undefined} className="whitespace-nowrap rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">{country.code === 'US' ? 'State rates' : rate === undefined ? 'Rate unavailable' : `${rate.rate}% public rate`}</span><button type="button" aria-label={`${isOpen ? 'Hide' : 'Edit'} ${country.name} regions`} onClick={() => setOpen(isOpen ? null : country.code)} className="rounded-md p-1.5 text-gray-500 hover:bg-gray-100"><ChevronDown className={`size-4 transition-transform ${isOpen?'rotate-180':''}`}/></button></>}
        </div>
        {rule && isOpen && <div className="space-y-3 bg-gray-50 px-4 py-3 sm:px-10">
          {country.code === 'US' ? <><p className="text-xs leading-5 text-gray-600">Public state rates are selected automatically. Open a state to include its public county rate where available.</p>{states.map(([code,name]) => { const stateRule=rule.states?.[code]; const rateRow=stateRates.find((item)=>item.state===code); const openThisState=openState===code; const counties=countyCache[code]??[]; const shownCounties=counties.filter((item)=>item.name.toLowerCase().includes(countyQuery.toLowerCase())); return <div key={code} className="border-b border-gray-200 pb-2 last:border-0"><div className="flex items-center gap-2"><label className="flex min-w-0 flex-1 items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={!!stateRule} onChange={(event)=>setState(code,event.target.checked)} className="size-4 accent-[#e87854]"/><span className="truncate">{name}</span></label><span className="whitespace-nowrap text-xs font-medium text-gray-600">{rateRow ? `${(rateRow.rate*100).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}% state` : 'Loading rate…'}</span>{stateRule && <button type="button" aria-label={`${openThisState?'Hide':'Choose'} ${name} counties`} onClick={()=>toggleStateOpen(code)} className="rounded-md p-1 text-gray-500 hover:bg-gray-200"><ChevronDown className={`size-4 ${openThisState?'rotate-180':''}`}/></button>}</div>
            {stateRule && openThisState && <div className="mt-2 space-y-2 pl-6">{loadingState===code && <p className="text-xs text-gray-500">Loading public county rates…</p>}{!loadingState && counties.length>0 && <><label className="relative block"><Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-gray-400"/><input role="searchbox" value={countyQuery} onChange={(event)=>setCountyQuery(event.target.value)} placeholder="Search counties" className="h-8 w-full rounded-md border border-gray-200 bg-white pl-8 pr-2 text-xs"/></label><div className="max-h-36 overflow-y-auto rounded-md border border-gray-200 bg-white">{shownCounties.map((county)=>{const isChecked=stateRule.counties===undefined||stateRule.counties.includes(county.name);return <label key={`${county.name}:${county.type}`} className="flex cursor-pointer items-center gap-2 border-b border-gray-100 px-2.5 py-1.5 last:border-0 hover:bg-gray-50"><input type="checkbox" checked={isChecked} onChange={(event)=>toggleCounty(code,county.name,event.target.checked)} className="size-3.5 accent-[#e87854]"/><span className="min-w-0 flex-1 truncate text-xs text-gray-700">{county.name}</span><span className="text-[11px] text-gray-500">+{(county.rate*100).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')}%</span></label>;})}{!shownCounties.length&&<p className="p-2 text-xs text-gray-500">No counties match.</p>}</div></>}{!loadingState&&!counties.length&&<p className="text-xs text-gray-500">No county-level public rates for this state.</p>}</div>}
          </div>;})}</> : <p className="text-xs leading-5 text-gray-600">Uses the published standard country rate. Product exemptions, reduced rates, registration requirements, and special local rules are not resolved by this fallback.</p>}
        </div>}
      </div>;})}
      {!visible.length && <p className="p-4 text-sm text-gray-500">No countries match “{query}”.</p>}
    </div>
    <p className="text-xs leading-5 text-gray-500">Public snapshots: <a href="https://taxatlas.io/data" target="_blank" rel="noreferrer" className="font-medium text-gray-700 underline">TaxAtlas country rates</a> (Dec 1, 2026) and <a href="https://github.com/Ringzero787/taxlocus-data" target="_blank" rel="noreferrer" className="font-medium text-gray-700 underline">TaxLocus US rates</a> (Dec 12, 2026). Rates are included under CC BY 4.0 with source attribution. US county rates do not include every city or special district.</p>
  </div>;
}
