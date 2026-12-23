'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { themeRegistry } from '@/lib/theme-registry';
import { ActionForm } from '@/components/action-form';
import { saveStorefrontDesign } from '@/app/actions';

const cover = '/theme-assets/pretty-n-pink/photo-1539109136881-3be0616acf4b.jpg';

export function ThemeStoreBrowser() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [style, setStyle] = useState('All layouts');
  const [price, setPrice] = useState('All prices');
  const themes = themeRegistry;
  const categories = ['All categories', ...Array.from(new Set(themes.map((theme) => theme.category)))];
  const styles = ['All layouts', 'Editorial Luxe', 'Bold Streetwear', 'Modern Boutique'];
  const visible = useMemo(() => themes.filter((theme) => {
    const matchesCategory = category === 'All categories' || theme.category === category;
    const matchesStyle = style === 'All layouts' || theme.description.toLowerCase().includes(style.toLowerCase());
    const matchesPrice = price === 'All prices' || (price === 'Free' ? theme.priceUsd === 0 : theme.priceUsd > 0);
    const haystack = `${theme.name} ${theme.description} ${theme.features.join(' ')} ${theme.category}`.toLowerCase();
    return matchesCategory && matchesStyle && matchesPrice && haystack.includes(query.trim().toLowerCase());
  }), [themes, category, style, price, query]);

  return <div className="mx-auto max-w-7xl">
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div><p className="text-xs font-semibold uppercase tracking-[.18em] text-brand-700">SnapShop theme store</p><h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">Find your storefront look</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">Explore the live theme, inspect its sections, and install it into your store draft to customize.</p></div>
      <span className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600">{themes.length} {themes.length === 1 ? 'theme' : 'themes'} · shared editor</span>
    </header>
    <div className="mt-7 grid gap-3 rounded-2xl border border-gray-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_200px_200px_160px] sm:p-4">
      <label className="relative"><span className="sr-only">Search themes</span><Search size={17} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search themes, styles, and features" className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 text-sm outline-none transition focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100"/></label>
      <label className="relative"><span className="sr-only">Filter by category</span><SlidersHorizontal size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100">{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label><span className="sr-only">Filter by layout</span><select value={style} onChange={(event) => setStyle(event.target.value)} className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100">{styles.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label><span className="sr-only">Filter by price</span><select value={price} onChange={(event) => setPrice(event.target.value)} className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm outline-none focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100">{['All prices', 'Free', 'Paid'].map((item) => <option key={item}>{item}</option>)}</select></label>
    </div>
    {visible.length ? <section aria-label="Theme results" className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{visible.map((theme) => <article key={theme.id} className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_4px_18px_rgba(20,20,20,.04)] transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-lg">
      <Link href={`/themes/${theme.id}`} aria-label={`View ${theme.name} theme details`} className="relative block aspect-[1.45] overflow-hidden bg-[#f5e8e4]"><Image src={cover} alt={`${theme.name} fashion storefront`} fill sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-cover object-[center_32%] transition duration-500 group-hover:scale-[1.03]"/><span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-gray-800">{theme.tier === 'free' ? 'Free' : 'Premium'}</span></Link>
      <div className="p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="truncate text-lg font-semibold">{theme.name}</h2><p className="mt-1 text-xs text-gray-500">{theme.category} · v{theme.version}</p></div><span className="shrink-0 rounded-lg bg-[#fff3ee] px-2 py-1 text-[10px] font-semibold text-[#a44931]">{theme.priceUsd === 0 ? 'Free' : `$${theme.priceUsd}`}</span></div>
        <p className="mt-3 line-clamp-3 min-h-[60px] text-sm leading-5 text-gray-600">{theme.description}</p><div className="mt-3 flex flex-wrap gap-1.5">{theme.features.slice(0, 3).map((feature) => <span key={feature} className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-medium text-gray-600">{feature}</span>)}</div>
        <div className="mt-5 flex flex-wrap gap-2"><Link href={`/themes/${theme.id}`} className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-200 px-3 text-xs font-semibold text-gray-800 transition hover:bg-gray-50">Explore theme <ArrowUpRight size={14}/></Link><div className="flex min-w-[130px] flex-1"><ActionForm action={saveStorefrontDesign} submitLabel="Install theme" resetOnSuccess={false}><input type="hidden" name="design" value={`${theme.id}:bold-streetwear`}/></ActionForm></div></div>
      </div>
    </article>)}</section> : <div className="mt-5 rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center"><p className="font-semibold text-gray-800">No themes match that search</p><p className="mt-1 text-sm text-gray-500">Try another theme name, category, or feature.</p><button type="button" onClick={() => { setQuery(''); setCategory('All categories'); }} className="mt-4 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold hover:bg-gray-50">Clear filters</button></div>}
    <p className="mt-5 text-center text-xs text-gray-500">Each theme runs on the shared storefront engine and editor.</p>
  </div>;
}
