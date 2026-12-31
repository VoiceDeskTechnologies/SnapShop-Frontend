import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';

export function StorefrontMissingPage({ base = '', storeName }: { base?: string; storeName?: string }) {
  return <main className="mx-auto flex min-h-[62dvh] max-w-3xl flex-col justify-center px-6 py-14">
    <div className="max-w-xl">
      <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-current/65">Page not found</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">This page is unavailable.</h1>
      <p className="mt-4 text-sm leading-6 text-current/70">The address may have changed. {base ? 'Browse the catalogue or search the store to find what you came for.' : 'Return to KwikPages or visit the Help Center.'}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={base || '/'} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-stone-900 px-4 text-sm font-semibold text-white">{storeName ? `Back to ${storeName}` : base ? 'Back to store' : 'KwikPages home'}<ArrowRight size={17}/></Link>
        <Link href={base ? base + '/products' : '/help'} className="inline-flex min-h-11 items-center rounded-lg border border-current/25 px-4 text-sm font-semibold">{base ? 'Browse products' : 'Help Center'}</Link>
      </div>
      {base && <form action={base + '/search'} role="search" className="mt-7 flex max-w-md gap-2">
        <input type="search" name="q" aria-label="Search products" placeholder="Search products" className="min-w-0 flex-1 rounded-lg border border-current/25 bg-transparent px-3 py-2.5 text-sm"/>
        <button type="submit" className="inline-flex items-center gap-2 rounded-lg border border-current/25 px-3 text-sm font-semibold"><Search size={16}/>Search</button>
      </form>}
    </div>
  </main>;
}
