'use client';

import Image from 'next/image';
import { ShoppingBagCountIcon } from '@/components/icons/icon-system';
import { ArrowLeft, ArrowRight, Minus, Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { getDemoHeroImage, getDemoStyle, getShowcaseProducts, hasEnhancedDemo, type DemoTheme, type ShowcaseProduct } from '@/lib/demo-themes';
import { formatMoney } from '@/lib/format';
import { hyperionLayouts, type HyperionLayout } from '@/lib/hyperion';
import { HyperionHome } from './hyperion-home';
import { AnnouncementBar } from '@/components/announcement-bar';
import { MobileMenu } from '@/components/ui/mobile-menu';
import hyperionStyles from './hyperion-home.module.css';

type View = 'home' | 'collection' | 'product' | 'search' | 'cart' | 'story' | 'compare' | 'checkout';
interface CartLine { productId: string; option: string; quantity: number }
type ThemeStyle = CSSProperties & Record<'--demo-accent' | '--demo-bg' | '--demo-ink', string>;

export function ShowcaseDemo({ theme: originalTheme }: { theme: DemoTheme }) {
  const [preset, setPreset] = useState<'original' | 'alternate'>('original');
  const [hyperionLayout, setHyperionLayout] = useState<HyperionLayout>('home-1');
  const styledTheme = getDemoStyle(originalTheme, preset);
  const isHyperion = originalTheme.slug === 'hyperion';
  const theme = isHyperion ? { ...styledTheme, accent: '#c83d31', background: '#0c0e11', ink: '#f6f7f8' } : styledTheme;
  const enhanced = hasEnhancedDemo(theme.slug);
  const products = useMemo(() => {
    const items = getShowcaseProducts(theme.industry);
    if (!isHyperion) return items;
    const images = ['hyperion-headphones.png', 'hyperion-headset.png', 'hyperion-earbuds.png', 'hyperion-speaker.png'];
    return items.map((item, index) => {
      const image = images[index];
      if (!image) throw new Error('Missing Hyperion sample product image');
      return { ...item, image: `/theme-assets/${image}` };
    });
  }, [theme.industry, isHyperion]);
  const collections = useMemo(() => Array.from(new Set(products.map((product) => product.collection))), [products]);
  const [view, setView] = useState<View>('home');
  const [collection, setCollection] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view, selectedId]);
  const selected = products.find((product) => product.id === selectedId);
  const gallery = selected ? [selected, ...products.filter((product) => product.id !== selected.id)].slice(0, 3) : [];
  const featured = products[0];
  if (!featured) throw new Error(`No sample products configured for ${theme.name}`);
  function getCartProduct(productId: string): ShowcaseProduct {
    const product = products.find((item) => item.id === productId);
    if (!product) throw new Error('Demo cart contains an unknown sample product');
    return product;
  }
  function getGalleryImage(): string {
    const product = gallery[enhanced ? galleryIndex : 0];
    if (!product) throw new Error('Demo gallery contains an unknown sample image');
    return product.image;
  }
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + getCartProduct(item.productId).priceCents * item.quantity, 0);
  const visibleProducts = collection === 'All' ? products : products.filter((product) => product.collection === collection);
  const searchResults = products.filter((product) => `${product.name} ${product.description} ${product.collection}`.toLocaleLowerCase().includes(submittedQuery.trim().toLocaleLowerCase()));
  const style: ThemeStyle = { '--demo-accent': theme.accent, '--demo-bg': theme.background, '--demo-ink': theme.ink };
  const heroImage = getDemoHeroImage(theme, featured.image);

  function showCollection(next: string) {
    setCollection(next);
    setView('collection');
    setSearchOpen(false);
  }
  function showProduct(product: ShowcaseProduct) {
    setSelectedId(product.id);
    setSelectedOption(product.options[0]);
    setGalleryIndex(0);
    setQuantity(1);
    setView('product');
  }
  function addToCart(product: ShowcaseProduct, option: string, count: number) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id && item.option === option);
      if (existing) return current.map((item) => item === existing ? { ...item, quantity: Math.min(99, item.quantity + count) } : item);
      return [...current, { productId: product.id, option, quantity: count }];
    });
    setView('cart');
  }
  function adjust(productId: string, option: string, delta: number) {
    setCart((current) => current.map((item) => item.productId === productId && item.option === option
      ? { ...item, quantity: Math.max(0, Math.min(99, item.quantity + delta)) } : item).filter((item) => item.quantity > 0));
  }
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query);
    setView('search');
    setSearchOpen(false);
  }
  const brand = <button type="button" onClick={() => setView('home')} className={`min-w-0 max-w-full truncate text-lg font-semibold uppercase tracking-[0.18em] ${theme.header === 'centered' || theme.header === 'editorial' ? 'font-serif' : ''}`}>{theme.name}</button>;
  const navigation = (mobile = false) => <nav aria-label={mobile ? 'Demo store navigation on mobile' : 'Demo store navigation'}
    className={mobile ? 'flex flex-col text-sm [&_button]:min-h-11 [&_button]:text-left' : 'flex items-center gap-5 text-sm'}>
    <button type="button" onClick={() => showCollection('All')} className="whitespace-nowrap hover:underline">Shop all</button>
    {collections.map((item) => <button key={item} type="button" onClick={() => showCollection(item)} className="whitespace-nowrap hover:underline">{item}</button>)}
    {enhanced && <button type="button" onClick={() => setView('compare')} className="whitespace-nowrap hover:underline">Compare</button>}
    <button type="button" onClick={() => setView('story')} className="whitespace-nowrap hover:underline">Our story</button>
  </nav>;
  const mobileNavigation = <MobileMenu label="store navigation" anchorToHeader panelClassName="absolute left-3 top-full z-50 mt-2 max-h-[65dvh] w-60 max-w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-xl border border-current/20 bg-[var(--demo-bg)] p-3 text-[var(--demo-ink)] shadow-xl">
    {navigation(true)}
  </MobileMenu>;
  const tools = <div className="flex shrink-0 items-center gap-2 md:gap-4">
    <button type="button" aria-label="Search demo store" onClick={() => setSearchOpen((open) => !open)} className="grid size-11 place-items-center"><Search className="size-5" /></button>
    <button type="button" aria-label={`Open demo cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} onClick={() => setView('cart')} className="flex min-h-11 items-center gap-1 text-sm"><ShoppingBagCountIcon count={cartCount} /></button>
  </div>;
  const heroText = <div>
    <p className="text-xs font-medium uppercase tracking-[0.2em]">{theme.eyebrow}</p>
    <h1 className={`mt-4 max-w-3xl leading-[1.03] tracking-tight ${theme.header === 'editorial' || theme.header === 'centered' ? 'font-serif' : 'font-semibold'} text-4xl sm:text-5xl lg:text-6xl`}>{theme.headline}</h1>
    <p className="mt-5 max-w-md text-sm leading-6 opacity-80">{theme.description}</p>
    <button type="button" onClick={() => showCollection('All')} className="mt-7 inline-flex items-center gap-4 border border-current px-5 py-3 text-sm font-medium transition hover:opacity-70">
      Explore the collection <ArrowRight className="size-4" />
    </button>
  </div>;
  const heroPhoto = <div role="img" aria-label={`${theme.name} sample collection`} className="min-h-64 bg-cover bg-center sm:min-h-80" style={{ backgroundImage: `url("${heroImage}")` }} />;

  function hero() {
    switch (theme.hero) {
      case 'cover':
        return <section className="flex min-h-[480px] items-center bg-cover bg-center text-white md:min-h-[560px]" style={{ backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.68), rgba(0,0,0,.12)), url("${heroImage}")` }}>
          <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-12">{heroText}</div>
        </section>;
      case 'poster':
        return <section className="mx-auto max-w-7xl px-6 pb-8 pt-14 md:px-12 md:pt-20">
          <div className="mb-9 max-w-4xl">{heroText}</div>
          <div className="h-64 bg-cover bg-center sm:h-96" style={{ backgroundImage: `url("${heroImage}")` }} role="img" aria-label={`${theme.name} sample collection`} />
        </section>;
      case 'frame':
        return <section className="mx-auto max-w-7xl px-5 py-8 md:px-10 md:py-12">
          <div className="grid overflow-hidden border border-current/20 md:grid-cols-[1fr_1.15fr]">
            <div className="flex items-center px-7 py-12 md:px-14">{heroText}</div>{heroPhoto}
          </div>
        </section>;
      case 'feature':
        return <section className="grid md:grid-cols-[1.15fr_1fr]">
          <div className="order-2 min-h-72 bg-cover bg-center md:order-1 md:min-h-[520px]" style={{ backgroundImage: `url("${heroImage}")` }} role="img" aria-label={`${theme.name} sample collection`} />
          <div className="order-1 flex items-center px-6 py-14 md:order-2 md:px-16">{heroText}</div>
        </section>;
      case 'offset':
        return <section className="mx-auto grid max-w-7xl gap-6 px-5 py-8 md:grid-cols-[1.1fr_1fr] md:items-center md:px-10 md:py-14">
          <div className="min-h-72 bg-cover bg-center md:min-h-[500px]" style={{ backgroundImage: `url("${heroImage}")` }} role="img" aria-label={`${theme.name} sample collection`} />
          <div className="border-l-4 px-4 py-8 md:px-10" style={{ borderColor: theme.accent }}>{heroText}</div>
        </section>;
      case 'split':
        return <section className="grid md:grid-cols-2">
          <div className="flex items-center px-6 py-16 md:px-14 md:py-24">{heroText}</div>
          <div className="min-h-72 bg-cover bg-center md:min-h-[500px]" style={{ backgroundImage: `url("${heroImage}")` }} role="img" aria-label={`${theme.name} sample collection`} />
        </section>;
    }
  }
  function card(product: ShowcaseProduct) {
    const shape = theme.cards === 'compact' ? 'aspect-square' : theme.cards === 'editorial' ? 'aspect-[3/4]' : 'aspect-[4/5]';
    return <article key={product.id}>
      <button type="button" onClick={() => showProduct(product)} className={`group w-full text-left ${isHyperion ? hyperionStyles.demoProductLink : ''}`}>
        <div className={`relative overflow-hidden bg-black/5 ${shape}`}>
          <Image src={product.image} alt="" fill sizes="(max-width: 767px) 72vw, 25vw" className={isHyperion ? hyperionStyles.demoProductImage : 'object-cover transition duration-300 group-hover:scale-[1.03]'} />
        </div>
        <div className={`mt-3 text-sm ${theme.cards === 'compact' ? 'flex flex-col gap-1' : 'flex flex-wrap justify-between gap-2'}`}>
          <h3 className="font-medium">{product.name}</h3><span className="opacity-70">{formatMoney(product.priceCents, 'USD')}</span>
        </div>
      </button>
      {enhanced && <button type="button" onClick={() => addToCart(product, product.options[0], 1)} className="mt-2 text-xs underline underline-offset-4">Quick add · {product.options[0]}</button>}
    </article>;
  }
  function grid(items: ShowcaseProduct[]) {
    return <>
      {items.length > 1 && <p className="mobile-swipe-hint">Swipe to explore products</p>}
      <div className="mobile-product-rail grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6" role="region" aria-label="Products, scroll horizontally to explore" tabIndex={0}>{items.map(card)}</div>
    </>;
  }
  const featureSection = () => {
    if (theme.section === 'collections') {
      return <section className="mx-auto max-w-7xl px-5 py-14 md:px-10">
        <p className="text-xs uppercase tracking-[0.18em] opacity-60">Explore by collection</p>
        <h2 className="mt-3 font-serif text-3xl">{theme.storyTitle}</h2>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">{collections.map((item, index) => {
          const sample = products.find((product) => product.collection === item);
          if (!sample) return null;
          return <button key={item} type="button" onClick={() => showCollection(item)} className="group relative min-h-56 overflow-hidden text-left text-white">
            <Image src={sample.image} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 bg-black/35" /><span className="absolute bottom-5 left-5 text-xl font-medium">{item} <span aria-hidden>↗</span></span>
            <span className="sr-only">Browse collection {index + 1}</span>
          </button>;
        })}</div>
      </section>;
    };
    return <section className="mx-auto max-w-7xl px-5 py-14 md:px-10">
      <div className={`grid gap-8 border-y border-current/15 py-10 md:grid-cols-2 md:items-center ${theme.section === 'spotlight' ? 'md:grid-cols-[.8fr_1.2fr]' : ''}`}>
        <div><p className="text-xs uppercase tracking-[0.18em] opacity-60">{theme.section === 'lookbook' ? 'The lookbook' : theme.section === 'comparison' ? 'Compare the collection' : theme.section === 'benefits' ? 'Thoughtful details' : theme.section === 'spotlight' ? 'Featured edit' : 'Our story'}</p>
          <h2 className="mt-3 font-serif text-3xl md:text-4xl">{theme.storyTitle}</h2>
          <p className="mt-4 max-w-lg text-sm leading-6 opacity-75">{theme.story}</p>
          {theme.section === 'benefits' && <ul className="mt-5 flex flex-wrap gap-2 text-xs">
            {['Thoughtful design', 'Everyday use', 'Sample details'].map((item) => <li key={item} className="border border-current/25 px-3 py-2">{item}</li>)}
          </ul>}
          <button type="button" onClick={() => theme.section === 'comparison' ? setView('compare') : theme.section === 'spotlight' ? showProduct(featured) : setView('story')} className="mt-6 text-sm underline underline-offset-4">
            {theme.section === 'comparison' ? 'Compare sample products' : theme.section === 'spotlight' ? 'View featured product' : theme.section === 'lookbook' ? 'Explore the lookbook' : 'Read the story'}
          </button>
        </div>
        <div className="relative min-h-64 overflow-hidden bg-black/5">
          <Image src={heroImage} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>
    </section>;
  }
  const productSection = <section className="mx-auto max-w-7xl px-5 py-14 md:px-10">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs uppercase tracking-[0.18em] opacity-60">The {theme.name} edit</p><h2 className="mt-2 font-serif text-3xl md:text-4xl">Featured collection</h2></div>
      <button type="button" onClick={() => showCollection('All')} className="text-sm underline underline-offset-4">Shop all products</button>
    </div>
    {grid(products)}
  </section>;

  return <main className="min-h-screen bg-[var(--demo-bg)] text-[var(--demo-ink)]" style={style}>
    <div className="bg-[var(--demo-accent)] px-4 py-2 text-center text-xs tracking-wide text-white">Demo storefront · Sample products only · No real purchases</div>
    {isHyperion ? <div className="flex flex-wrap items-center justify-center gap-3 border-b border-current/15 px-4 py-2 text-xs">
      <span className="opacity-70">Try homepage designs:</span>
      {hyperionLayouts.map((layout) => <button key={layout.value} type="button" aria-pressed={hyperionLayout === layout.value}
        onClick={() => { setHyperionLayout(layout.value); setView('home'); }}
        className={hyperionLayout === layout.value ? 'font-semibold underline underline-offset-4' : 'opacity-70'}>{layout.label}</button>)}
    </div> : enhanced && <div className="flex flex-wrap items-center justify-center gap-3 border-b border-current/15 px-4 py-2 text-xs">
      <span className="opacity-70">Try demo layouts:</span>
      <button type="button" aria-pressed={preset === 'original'} onClick={() => setPreset('original')} className={preset === 'original' ? 'font-semibold underline underline-offset-4' : 'opacity-70'}>Original</button>
      <button type="button" aria-pressed={preset === 'alternate'} onClick={() => setPreset('alternate')} className={preset === 'alternate' ? 'font-semibold underline underline-offset-4' : 'opacity-70'}>Alternate layout</button>
    </div>}
    {isHyperion && <AnnouncementBar text="Discover the Hyperion collection" motion="scroll" />}
    <header className={`relative border-b border-current/15 ${theme.header === 'editorial' ? 'uppercase tracking-wide' : ''}`}>
      {theme.header === 'centered' ? <>
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-5 py-5 md:grid-cols-3 md:px-10"><div>{mobileNavigation}</div><div className="min-w-0 text-center">{brand}</div><div className="justify-self-end">{tools}</div></div>
        <div className="mx-auto hidden max-w-7xl justify-center pb-4 md:flex">{navigation()}</div>
      </> : <div className={`mx-auto flex max-w-7xl items-center gap-2 px-5 md:gap-6 md:px-10 ${theme.header === 'utility' ? 'py-3' : 'py-5'}`}>
        {mobileNavigation}{brand}<div className={`hidden flex-1 md:block ${theme.header === 'editorial' ? 'pl-10' : ''}`}>{navigation()}</div><div className="ml-auto">{tools}</div>
      </div>}
      {searchOpen && <form onSubmit={submitSearch} role="search" className="mx-auto flex max-w-7xl gap-2 px-5 pb-4 md:px-10">
        <input role="searchbox" aria-label="Search sample products" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sample products" className="min-w-0 flex-1 border border-current/30 bg-transparent px-3 py-2 text-sm" />
        <button type="submit" className="bg-[var(--demo-accent)] px-4 py-2 text-sm text-white">Search</button>
      </form>}
    </header>

    {view === 'home' && isHyperion && <HyperionHome layout={hyperionLayout} name={theme.name} headline={theme.headline} description={theme.description}
      heroImage="/theme-assets/hyperion-headphones.png" heroImageAlt="Black wireless headphones"
      products={products.map((product) => ({
        id: product.id, title: product.name, price: formatMoney(product.priceCents, 'USD'), href: '#hyperion-products',
        image: product.image,
      }))}
      onProductSelect={(id) => {
        const product = products.find((item) => item.id === id);
        if (!product) throw new Error('Unknown Hyperion sample product');
        showProduct(product);
      }}
      onQuickAdd={(id) => {
        const product = products.find((item) => item.id === id);
        if (!product) throw new Error('Unknown Hyperion sample product');
        addToCart(product, product.options[0], 1);
      }} />}
    {view === 'home' && !isHyperion && <>{hero()}{theme.cards === 'editorial' ? featureSection() : productSection}{theme.cards === 'editorial' ? productSection : featureSection()}
      {enhanced && <section className="mx-auto max-w-7xl px-5 pb-14 md:px-10"><div className="border-t border-current/15 pt-10">
        <p className="text-xs uppercase tracking-[0.18em] opacity-60">More to discover</p><h2 className="mt-3 font-serif text-3xl">The curated edit</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 opacity-70">Explore more sample pieces from the {theme.name} collection.</p>
        <div className="mt-7">{grid(products.slice(0, 2))}</div>
      </div></section>}
    </>}
    {view === 'collection' && <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
      <p className="text-xs uppercase tracking-[0.18em] opacity-60">The collection</p><h1 className="mt-3 font-serif text-4xl">{collection === 'All' ? 'Shop all' : collection}</h1>
      <p className="mt-3 text-sm opacity-70">{theme.description}</p>
      <div className="my-8 flex flex-wrap gap-5 border-b border-current/15 pb-4 text-sm">
        {['All', ...collections].map((item) => <button key={item} type="button" onClick={() => setCollection(item)} aria-pressed={collection === item} className={collection === item ? 'font-semibold underline underline-offset-4' : 'opacity-70'}>{item}</button>)}
      </div>{grid(visibleProducts)}
    </section>}
    {view === 'product' && selected && <section className="mx-auto max-w-6xl px-5 py-10 md:px-10">
      <button type="button" onClick={() => showCollection('All')} className="mb-6 inline-flex items-center gap-2 text-sm opacity-70 hover:underline"><ArrowLeft className="size-4" /> Back to shop</button>
      <div className="grid gap-8 md:grid-cols-2 md:gap-14">
        <div>
          <div className="relative aspect-[4/5] bg-black/5"><Image src={getGalleryImage()} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className={isHyperion ? 'object-contain p-6' : 'object-cover'} /></div>
          {enhanced && <div className="mt-3 flex gap-2" role="group" aria-label="Sample collection gallery">
            {gallery.map((product, index) =>
              <button key={product.id} type="button" aria-label={`View sample image: ${product.name}`} aria-pressed={galleryIndex === index} onClick={() => setGalleryIndex(index)}
                className={`relative h-16 w-16 overflow-hidden border-2 ${galleryIndex === index ? 'border-[var(--demo-accent)]' : 'border-transparent'}`}>
                <Image src={product.image} alt="" fill sizes="64px" className={isHyperion ? 'object-contain p-1' : 'object-cover'} />
              </button>)}
          </div>}
        </div>
        <div className="pt-2 md:pt-8"><p className="text-xs uppercase tracking-[0.18em] opacity-60">{theme.name} · Sample product</p>
          <h1 className="mt-4 font-serif text-4xl">{selected.name}</h1><p className="mt-4 text-lg">{formatMoney(selected.priceCents, 'USD')}</p>
          <p className="mt-6 text-sm leading-6 opacity-75">{selected.description}</p>
          <fieldset className="mt-7"><legend className="text-sm font-medium">{selected.optionLabel}</legend><div className="mt-2 flex flex-wrap gap-2">
            {selected.options.map((option) => <button key={option} type="button" aria-pressed={selectedOption === option} onClick={() => setSelectedOption(option)}
              className={`border px-3 py-2 text-sm ${selectedOption === option ? 'border-[var(--demo-accent)] font-semibold' : 'border-current/25'}`}>{option}</button>)}
          </div></fieldset>
          <p className="mt-6 text-sm font-medium">Quantity</p>
          <div className="mt-2 inline-flex items-center border border-current/25">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="p-3"><Minus className="size-4" /></button>
            <span className="min-w-8 text-center text-sm">{quantity}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(99, value + 1))} className="p-3"><Plus className="size-4" /></button>
          </div>
          <button type="button" onClick={() => addToCart(selected, selectedOption, quantity)} className="mt-5 block w-full bg-[var(--demo-accent)] px-6 py-4 text-sm text-white">Add to demo cart</button>
          <p className="mt-3 text-xs opacity-70">Sample product. No real purchase will be made.</p>
          <details className="mt-8 border-t border-current/20 py-4 text-sm"><summary className="cursor-pointer font-medium">Product details</summary><p className="mt-3 leading-6 opacity-70">{selected.description}</p></details>
          <details className="border-t border-current/20 py-4 text-sm"><summary className="cursor-pointer font-medium">Delivery information</summary><p className="mt-3 leading-6 opacity-70">This is demonstration content; no products are shipped.</p></details>
        </div>
      </div>
      {enhanced && <div className="mt-14 border-t border-current/15 pt-10"><h2 className="font-serif text-3xl">You may also like</h2>
        <div className="mt-6">{grid(products.filter((product) => product.id !== selected.id).slice(0, 2))}</div>
      </div>}
    </section>}
    {view === 'search' && <section className="mx-auto max-w-7xl px-5 py-12 md:px-10"><h1 className="font-serif text-4xl">Search results</h1>
      <p className="mb-8 mt-3 break-words text-sm opacity-70">Results for “{submittedQuery}”</p>{searchResults.length ? grid(searchResults) : <p className="text-sm opacity-70">No sample products match your search.</p>}
    </section>}
    {view === 'cart' && <section className="mx-auto max-w-4xl px-5 py-12 md:px-10"><h1 className="font-serif text-4xl">Your demo cart</h1>
      <p className="mt-3 text-sm opacity-70">Cart contents are temporary and do not create real orders.</p>
      {cart.length === 0 ? <div className="py-12"><p>Your demo cart is empty.</p><button type="button" onClick={() => showCollection('All')} className="mt-4 text-sm underline">Explore products</button></div>
        : <><ul className="mt-8 divide-y divide-current/15 border-y border-current/15">{cart.map((item) => {
          const product = getCartProduct(item.productId);
          return <li key={`${item.productId}-${item.option}`} className="flex gap-4 py-5">
            <div className="relative h-24 w-20 shrink-0"><Image src={product.image} alt="" fill sizes="80px" className={isHyperion ? 'object-contain p-1' : 'object-cover'} /></div>
            <div className="min-w-0 flex-1"><h2 className="font-medium">{product.name}</h2><p className="mt-1 text-sm opacity-70">{product.optionLabel}: {item.option} · {formatMoney(product.priceCents, 'USD')}</p>
              <div className="mt-3 flex items-center gap-3 text-sm">
                <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => adjust(product.id, item.option, -1)}><Minus className="size-4" /></button>
                <span>{item.quantity}</span><button type="button" aria-label={`Add one ${product.name}`} onClick={() => adjust(product.id, item.option, 1)}><Plus className="size-4" /></button>
                <button type="button" aria-label={`Remove ${product.name} from cart`} onClick={() => adjust(product.id, item.option, -item.quantity)} className="ml-2 opacity-70"><X className="size-4" /></button>
              </div>
            </div><p className="text-sm">{formatMoney(product.priceCents * item.quantity, 'USD')}</p>
          </li>;
        })}</ul><div className="ml-auto mt-8 max-w-sm"><div className="flex justify-between font-medium"><span>Subtotal</span><span>{formatMoney(cartTotal, 'USD')}</span></div>
          <button type="button" onClick={() => setView('checkout')} className="mt-5 w-full bg-[var(--demo-accent)] px-6 py-4 text-sm text-white">Explore demo checkout</button>
        </div></>}
    </section>}
    {view === 'checkout' && <section className="mx-auto max-w-3xl px-5 py-16 md:px-10"><h1 className="font-serif text-4xl">Demo checkout</h1>
      <p className="mt-5 text-sm leading-6 opacity-70">This preview cannot collect payment, place an order or ship products. Checkout integration is not implemented.</p>
      <button type="button" onClick={() => setView('cart')} className="mt-6 text-sm underline">Return to demo cart</button>
    </section>}
    {view === 'story' && <section className="mx-auto max-w-6xl px-5 py-16 md:px-10">
      <p className="text-xs uppercase tracking-[0.18em] opacity-60">{theme.section === 'lookbook' ? 'The lookbook' : 'Our story'}</p>
      <h1 className="mt-4 max-w-3xl font-serif text-4xl md:text-5xl">{theme.storyTitle}</h1><p className="mt-6 max-w-2xl text-sm leading-7 opacity-70">{theme.story} This storefront and its products are demonstration content.</p>
      <div className="mt-10">{grid(products.slice(0, 2))}</div><button type="button" onClick={() => showCollection('All')} className="mt-8 text-sm underline underline-offset-4">Explore the collection</button>
    </section>}
    {view === 'compare' && <section className="mx-auto max-w-5xl px-5 py-16 md:px-10">
      <h1 className="font-serif text-4xl">Compare sample products</h1><p className="mt-4 text-sm opacity-70">Compare prices and sample descriptions. No product claims are verified.</p>
      <p className="mobile-swipe-hint mt-8">Swipe to see more product details</p>
      <div className="mt-8 overflow-x-auto" role="region" aria-label="Product comparison, scroll horizontally to see more" tabIndex={0}><table className="w-full min-w-[400px] border-collapse text-left text-sm"><thead><tr><th className="border-b border-current/20 p-3">Product</th><th className="border-b border-current/20 p-3">Price</th><th className="border-b border-current/20 p-3">Details</th></tr></thead>
        <tbody>{products.map((product) => <tr key={product.id}><td className="border-b border-current/15 p-3"><button type="button" onClick={() => showProduct(product)} className="underline">{product.name}</button></td><td className="border-b border-current/15 p-3">{formatMoney(product.priceCents, 'USD')}</td><td className="border-b border-current/15 p-3">{product.description}</td></tr>)}</tbody>
      </table></div>
    </section>}
    <footer className="mt-12 bg-[var(--demo-accent)] px-5 py-12 text-white md:px-10">
      <div className={`mx-auto grid max-w-7xl gap-10 ${theme.header === 'centered' ? 'text-center md:grid-cols-3' : 'md:grid-cols-3'}`}>
        <div><p className="text-lg font-semibold uppercase tracking-[0.18em]">{theme.name}</p><p className="mt-4 text-sm leading-6 opacity-80">{theme.description}</p></div>
        <div><h2 className="text-sm font-semibold">Explore</h2><div className={`mt-4 flex flex-col gap-3 text-sm opacity-80 ${theme.header === 'centered' ? 'items-center' : 'items-start'}`}>
          <button type="button" onClick={() => showCollection('All')} className="hover:underline">Shop all</button><button type="button" onClick={() => setView('story')} className="hover:underline">Our story</button>
        </div></div>
        <div><h2 className="text-sm font-semibold">Stay in the loop</h2><p className="mt-3 text-xs leading-5 opacity-80">Demo form only. No email address is saved or sent.</p>
          <form onSubmit={(event) => { event.preventDefault(); setNewsletterDone(true); }} className="mt-4 flex gap-2">
            <input aria-label="Demo email address" type="email" required placeholder="Email address" className="min-w-0 flex-1 border border-white/60 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/70" />
            <button type="submit" className="border border-white/60 px-3 py-2 text-sm">Join</button>
          </form>{newsletterDone && <p role="status" className="mt-3 text-xs">Demo only: no email was saved or sent.</p>}
        </div>
      </div><p className="mx-auto mt-12 max-w-7xl border-t border-white/30 pt-6 text-xs opacity-75">{theme.name} is a sample storefront for the KwikPages theme preview.</p>
    </footer>
  </main>;
}
