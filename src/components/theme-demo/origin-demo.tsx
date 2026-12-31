'use client';

import Image from 'next/image';
import { ShoppingBagCountIcon } from '@/components/icons/icon-system';
import { ArrowLeft, ArrowRight, Minus, Plus, Search, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { formatMoney } from '@/lib/format';
import { changeDemoQuantity, ORIGIN_PRODUCTS, searchDemoProducts, type DemoProduct } from '@/lib/theme-demo';
import { MobileMenu } from '@/components/ui/mobile-menu';

type View = 'home' | 'collection' | 'product' | 'search' | 'cart' | 'story' | 'checkout';
type Category = 'all' | 'living' | 'table';

export function OriginDemo() {
  const [view, setView] = useState<View>('home');
  const [category, setCategory] = useState<Category>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const selected = ORIGIN_PRODUCTS.find((product) => product.id === selectedId);
  const cartItems = ORIGIN_PRODUCTS.filter((product) => (cart[product.id] ?? 0) > 0);
  const cartCount = cartItems.reduce((sum, product) => sum + (cart[product.id] ?? 0), 0);
  const cartTotal = cartItems.reduce((sum, product) => sum + product.priceCents * (cart[product.id] ?? 0), 0);
  const productList = category === 'all' ? ORIGIN_PRODUCTS : ORIGIN_PRODUCTS.filter((product) => product.category === category);

  useEffect(() => { window.scrollTo({ top: 0 }); }, [view, selectedId]);

  function showCollection(next: Category) {
    setCategory(next);
    setView('collection');
    setSearchOpen(false);
  }
  function showProduct(product: DemoProduct) {
    if (view !== 'collection' || (category !== 'all' && category !== product.category)) setCategory('all');
    setSelectedId(product.id);
    setQuantity(1);
    setView('product');
  }
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query);
    setView('search');
    setSearchOpen(false);
  }
  function adjust(productId: string, delta: number) {
    setCart((current) => changeDemoQuantity(current, productId, delta));
  }
  function productCard(product: DemoProduct) {
    return <article key={product.id}>
      <button type="button" onClick={() => showProduct(product)} className="group w-full text-left">
        <div className="overflow-hidden bg-[#ede9e1]">
          <Image src={product.image} alt="" width={627} height={627} sizes="(max-width: 767px) 72vw, 25vw" className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        </div>
        <div className="mt-4 flex flex-col gap-1 text-sm sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-3">
          <h3 className="font-medium group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
          <span className="text-stone-700">{formatMoney(product.priceCents, 'USD')}</span>
        </div>
        <p className="mt-1 text-xs capitalize text-stone-600">{product.category} collection</p>
      </button>
    </article>;
  }
  function grid(products: DemoProduct[]) {
    return <>
      {products.length > 1 && <p className="mobile-swipe-hint">Swipe to explore products</p>}
      <div className="mobile-product-rail grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6" role="region" aria-label="Products, scroll horizontally to explore" tabIndex={0}>{products.map(productCard)}</div>
    </>;
  }
  function navigation(mobile = false) {
    return <nav aria-label={mobile ? 'Demo store navigation on mobile' : 'Demo store navigation'}
      className={mobile ? 'flex flex-col text-sm [&_button]:min-h-11 [&_button]:text-left' : 'hidden items-center gap-8 text-sm md:flex'}>
      <button type="button" onClick={() => showCollection('all')} className="hover:underline">Shop all</button>
      <button type="button" onClick={() => showCollection('living')} className="hover:underline">Living</button>
      <button type="button" onClick={() => showCollection('table')} className="hover:underline">Table</button>
      <button type="button" onClick={() => setView('story')} className="hover:underline">Our story</button>
    </nav>;
  }

  return <div className="min-h-screen bg-[#faf9f5] text-[#292b25]">
    <div className="bg-[#303a2e] px-4 py-2 text-center text-xs tracking-wide text-white">
      Demo storefront · Sample products only · No real purchases
    </div>
    <header className="relative border-b border-[#e5e3db] bg-[#faf9f5]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 md:px-10">
        <MobileMenu label="store navigation" anchorToHeader panelClassName="absolute left-3 top-full z-50 mt-2 max-h-[65dvh] w-60 max-w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-xl border border-stone-200 bg-[#faf9f5] p-3 text-[#292b25] shadow-xl">
          {navigation(true)}
        </MobileMenu>
        <button type="button" onClick={() => setView('home')} className="text-xl font-semibold tracking-[0.2em]">ORIGIN</button>
        {navigation()}
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Search demo store" onClick={() => setSearchOpen((open) => !open)}><Search className="size-5" /></button>
          <button type="button" aria-label={`Open demo cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} onClick={() => setView('cart')} className="flex items-center gap-1 text-sm">
            <ShoppingBagCountIcon count={cartCount} />
          </button>
        </div>
      </div>
      {searchOpen && <form onSubmit={search} role="search" className="mx-auto flex max-w-7xl gap-2 px-5 pb-4 md:px-10">
        <input role="searchbox" aria-label="Search sample products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sample products" className="min-w-0 flex-1 border border-stone-300 bg-white px-3 py-2 text-sm" />
        <button type="submit" className="bg-[#303a2e] px-4 py-2 text-sm text-white">Search</button>
      </form>}
    </header>

    <main>
    {view === 'home' && <>
      <section className="grid bg-[#eae5da] md:min-h-[590px] md:grid-cols-[0.9fr_1.1fr]">
        <div className="flex items-center px-6 py-14 sm:px-10 md:py-20 lg:pl-[max(2.5rem,calc((100vw-1200px)/2))]">
          <div className="max-w-lg">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#4c5a48]">Thoughtfully made for everyday</p>
            <h1 className="mt-6 font-serif text-[clamp(2.8rem,5.2vw,5.1rem)] leading-[1.04] tracking-tight">Make space for the <em className="font-normal">simple things.</em></h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-stone-700">Objects with purpose, made to bring a little more ease to your everyday.</p>
            <button type="button" onClick={() => showCollection('all')} className="mt-8 inline-flex items-center gap-6 bg-[#303a2e] px-6 py-4 text-sm text-white transition-colors hover:bg-[#455440] motion-reduce:transition-none">
              Explore the collection <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
        <div className="relative min-h-[290px] overflow-hidden sm:min-h-[400px]">
          <Image src="/theme-assets/origin-hero.webp" alt="A vase, carafe and woven throw arranged on a wooden table" fill sizes="(max-width: 767px) 100vw, 55vw" loading="eager" fetchPriority="high" className="object-cover object-right" />
          <p className="absolute bottom-5 right-5 bg-[#faf9f5]/90 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[#303a2e]">Considered for living / 01</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs uppercase tracking-[0.18em] text-stone-600">The considered collection</p><h2 className="mt-3 font-serif text-4xl tracking-tight md:text-5xl">Everyday favourites</h2><p className="mt-3 text-sm leading-6 text-stone-600">Good things for the spaces and moments you love.</p></div>
          <button type="button" onClick={() => showCollection('all')} className="inline-flex items-center gap-3 border-b border-[#303a2e] pb-2 text-sm">Shop all products <ArrowRight className="size-4" /></button>
        </div>
        {grid(ORIGIN_PRODUCTS)}
      </section>
      <section className="bg-[#eae6dc]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:gap-16 md:px-10 md:py-20">
          <div className="grid grid-cols-[1fr_0.7fr] items-end gap-3 sm:gap-5">
            <Image src="/theme-assets/origin-vase-photo.webp" alt="A sculptural stoneware vase" width={627} height={627} sizes="(max-width: 767px) 55vw, 30vw" className="w-full object-cover" />
            <div><p className="mb-4 text-[10px] uppercase tracking-[0.18em] text-stone-600">Objects with intention</p><Image src="/theme-assets/origin-linen-photo.webp" alt="A folded linen throw" width={627} height={627} sizes="(max-width: 767px) 35vw, 20vw" className="w-full object-cover" /></div>
          </div>
          <div className="max-w-md md:pl-4"><p className="text-xs uppercase tracking-[0.18em] text-stone-600">A slower kind of home</p>
            <h2 className="mt-5 font-serif text-4xl leading-[1.08] tracking-tight md:text-5xl">A little less,<br /><em className="font-normal">but better.</em></h2>
            <p className="mt-6 text-sm leading-7 text-stone-700">We believe the things you live with should feel useful, beautiful and made to last.</p>
            <button type="button" onClick={() => setView('story')} className="mt-7 inline-flex items-center gap-3 border-b border-[#303a2e] pb-2 text-sm">Discover our story <ArrowRight className="size-4" /></button>
          </div>
        </div>
      </section>
    </>}

    {view === 'collection' && <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
      <p className="text-xs uppercase tracking-[0.18em] text-stone-500">The collection</p>
      <h1 className="mt-3 font-serif text-4xl">{category === 'all' ? 'Shop all' : category === 'living' ? 'Living' : 'Table'}</h1>
      <p className="mt-3 text-sm text-stone-600">Thoughtful objects for everyday rituals.</p>
      <div className="my-8 flex gap-5 border-b border-stone-200 pb-4 text-sm">
        {(['all', 'living', 'table'] as const).map((item) => <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}
          className={category === item ? 'font-semibold underline underline-offset-4' : 'text-stone-600'}>
          {item === 'all' ? 'All' : item === 'living' ? 'Living' : 'Table'}
        </button>)}
      </div>
      {grid(productList)}
    </section>}

    {view === 'product' && selected && <section className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <button type="button" onClick={() => { setView('collection'); setSearchOpen(false); }} className="mb-6 inline-flex items-center gap-2 text-sm text-stone-600 hover:underline"><ArrowLeft className="size-4" /> Back to shop</button>
      <div className="grid gap-8 md:grid-cols-2 md:gap-14">
        <Image src={selected.image} alt={selected.name} width={627} height={627} sizes="(max-width: 767px) 100vw, 50vw" className="w-full bg-[#ede9e1]" />
        <div className="pt-2 md:pt-8">
          <p className="text-xs uppercase tracking-[0.18em] text-stone-600">Origin essentials / {selected.category}</p>
          <h1 className="mt-4 font-serif text-4xl tracking-tight md:text-5xl">{selected.name}</h1>
          <p className="mt-4 text-lg">{formatMoney(selected.priceCents, 'USD')}</p>
          <p className="mt-6 text-sm leading-6 text-stone-600">{selected.description}</p>
          <p className="mt-7 text-sm font-medium">Quantity</p>
          <div className="mt-2 inline-flex items-center border border-stone-300">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="p-3"><Minus className="size-4" /></button>
            <span className="min-w-8 text-center text-sm">{quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(99, value + 1))} className="p-3"><Plus className="size-4" /></button>
          </div>
          <button type="button" onClick={() => { adjust(selected.id, quantity); setView('cart'); }} className="mt-5 block w-full bg-[#303a2e] px-6 py-4 text-sm text-white hover:bg-[#455440]">Add to demo cart</button>
          <p className="mt-3 text-xs text-stone-500">Sample product. No real purchase will be made.</p>
          <details className="mt-8 border-t border-stone-300 py-4 text-sm"><summary className="cursor-pointer font-medium">Materials &amp; details</summary><p className="mt-3 leading-6 text-stone-600">{selected.material} Product details are sample content.</p></details>
          <details className="border-t border-stone-300 py-4 text-sm"><summary className="cursor-pointer font-medium">Delivery information</summary><p className="mt-3 leading-6 text-stone-600">This is demonstration content; no products are shipped.</p></details>
        </div>
      </div>
      <div className="mt-20 border-t border-stone-200 pt-12">
        <p className="text-xs uppercase tracking-[0.18em] text-stone-600">More to explore</p>
        <h2 className="mb-8 mt-3 font-serif text-3xl">Consider these, too.</h2>
        {grid(ORIGIN_PRODUCTS.filter((product) => product.id !== selected.id))}
      </div>
    </section>}

    {view === 'search' && <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
      <h1 className="font-serif text-4xl">Search results</h1>
      <p className="mb-8 mt-3 break-words text-sm text-stone-600">Results for “{submittedQuery}”</p>
      {searchDemoProducts(ORIGIN_PRODUCTS, submittedQuery).length > 0 ? grid(searchDemoProducts(ORIGIN_PRODUCTS, submittedQuery))
        : <p className="text-sm text-stone-600">No sample products match your search.</p>}
    </section>}

    {view === 'cart' && <section className="mx-auto max-w-4xl px-5 py-12 md:px-10">
      <h1 className="font-serif text-4xl">Your demo cart</h1>
      <p className="mt-3 text-sm text-stone-600">Cart contents are temporary and do not create real orders.</p>
      {cartItems.length === 0 ? <div className="py-12"><p>Your demo cart is empty.</p><button type="button" onClick={() => showCollection('all')} className="mt-4 text-sm underline">Explore products</button></div>
        : <><ul className="mt-8 divide-y divide-stone-200 border-y border-stone-200">{cartItems.map((product) => <li key={product.id} className="flex gap-4 py-5">
          <Image src={product.image} alt="" width={90} height={100} className="h-24 w-20 object-cover" />
          <div className="min-w-0 flex-1"><h2 className="font-medium">{product.name}</h2><p className="mt-1 text-sm text-stone-600">{formatMoney(product.priceCents, 'USD')}</p>
            <div className="mt-3 flex items-center gap-3 text-sm">
              <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => adjust(product.id, -1)}><Minus className="size-4" /></button>
              <span>{cart[product.id]}</span>
              <button type="button" aria-label={`Add one ${product.name}`} onClick={() => adjust(product.id, 1)}><Plus className="size-4" /></button>
              <button type="button" aria-label={`Remove ${product.name} from cart`} onClick={() => adjust(product.id, -(cart[product.id] ?? 0))} className="ml-2 text-stone-500"><X className="size-4" /></button>
            </div>
          </div>
          <p className="text-sm">{formatMoney(product.priceCents * (cart[product.id] ?? 0), 'USD')}</p>
        </li>)}</ul>
          <div className="ml-auto mt-8 max-w-sm"><div className="flex justify-between font-medium"><span>Subtotal</span><span>{formatMoney(cartTotal, 'USD')}</span></div>
            <button type="button" onClick={() => setView('checkout')} className="mt-5 w-full bg-[#303a2e] px-6 py-4 text-sm text-white">Explore demo checkout</button>
          </div></>}
    </section>}

    {view === 'checkout' && <section className="mx-auto max-w-3xl px-5 py-16 md:px-10">
      <h1 className="font-serif text-4xl">Demo checkout</h1>
      <p className="mt-5 text-sm leading-6 text-stone-600">This preview cannot collect payment, place an order or ship products. Checkout integration is not implemented.</p>
      <button type="button" onClick={() => setView('cart')} className="mt-6 text-sm underline">Return to demo cart</button>
    </section>}

    {view === 'story' && <section className="mx-auto max-w-4xl px-5 py-16 md:px-10">
      <p className="text-xs uppercase tracking-[0.18em] text-stone-500">Our story</p>
      <h1 className="mt-4 font-serif text-4xl md:text-5xl">Made for the moments in between.</h1>
      <p className="mt-6 max-w-2xl text-sm leading-7 text-stone-600">Origin is a sample brand built around simple forms and useful objects. This story and all products are demonstration content.</p>
      <button type="button" onClick={() => showCollection('all')} className="mt-8 text-sm underline underline-offset-4">Explore the collection</button>
    </section>}
    </main>

    <footer className="mt-12 bg-[#303a2e] px-5 py-12 text-[#f4f2e9] md:px-10">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
        <div><p className="text-lg font-semibold tracking-[0.2em]">ORIGIN</p><p className="mt-4 max-w-xs text-sm leading-6 text-stone-300">Thoughtful objects for the everyday.</p></div>
        <div><h2 className="text-sm font-semibold">Explore</h2><div className="mt-4 flex flex-col items-start gap-3 text-sm text-stone-300">
          <button type="button" onClick={() => showCollection('all')} className="hover:underline">Shop all</button>
          <button type="button" onClick={() => setView('story')} className="hover:underline">Our story</button>
        </div></div>
        <div><h2 className="text-sm font-semibold">Stay in the loop</h2><p className="mt-3 text-xs leading-5 text-stone-300">Demo form only. No email address is saved or sent.</p>
          <form onSubmit={(event) => { event.preventDefault(); setNewsletterDone(true); }} className="mt-4 flex gap-2">
            <input aria-label="Demo email address" type="email" required placeholder="Email address" className="min-w-0 flex-1 border border-stone-400 bg-transparent px-3 py-2 text-sm text-white placeholder:text-stone-300" />
            <button type="submit" className="border border-stone-400 px-3 py-2 text-sm">Join</button>
          </form>
          {newsletterDone && <p role="status" className="mt-3 text-xs text-stone-200">Demo only: no email was saved or sent.</p>}
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-7xl border-t border-stone-500 pt-6 text-xs text-stone-300">Origin is a sample storefront for the KwikPages theme preview.</p>
    </footer>
  </div>;
}
