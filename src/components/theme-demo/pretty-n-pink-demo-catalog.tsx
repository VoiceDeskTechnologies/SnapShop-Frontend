'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontCatalogGrid, type CatalogCardProduct } from '@/components/storefront/catalog-grid';
import { CartPageView, ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { prettyNpinkDemoCollections, prettyNpinkDemoProducts } from '@/lib/pretty-n-pink-demo';
import { DemoProductDetail } from '@/components/theme-demo/pretty-n-pink-product-detail';
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { createFashionThemeSections, type FashionLayoutPreset } from '@/lib/storefront-sections';
import { resolveDemoFashionLayout } from '@/lib/demo-fashion-layout';

const base = '/theme-demos/fashion-snapshop';
const currency = 'USD';
const catalogProducts: CatalogCardProduct[] = prettyNpinkDemoProducts.map((product) => ({
  handle: product.handle,
  title: product.title,
  description: `A Pretty N’ Pink favourite from our ${product.categoryTitle.toLowerCase()} edit.`,
  priceCents: product.priceCents,
  imageId: null,
  imageUrl: product.image,
  imageAlt: product.imageAlt,
}));
const bagProducts = prettyNpinkDemoProducts.map((product) => ({ id: product.handle, title: product.title, priceCents: product.priceCents, href: `${base}/products/${product.handle}` }));

export function PrettyNpinkDemoCatalog({ mode, handle, layout = 'bold-streetwear', query = '' }: { mode: 'products' | 'collections' | 'collection' | 'product' | 'cart' | 'search'; handle?: string; layout?: FashionLayoutPreset; query?: string }) {
  const selectedProduct = mode === 'product' ? prettyNpinkDemoProducts.find((product) => product.handle === handle) : undefined;
  const selectedCollection = mode === 'collection' ? prettyNpinkDemoCollections.find((collection) => collection.handle === handle) : undefined;
  if ((mode === 'product' && !selectedProduct) || (mode === 'collection' && !selectedCollection)) notFound();
  const collectionProducts = mode === 'collection' ? catalogProducts.filter((product) => prettyNpinkDemoProducts.find((item) => item.handle === product.handle)?.category === handle) : mode === 'search'
    ? catalogProducts.filter(product => `${product.title} ${product.description}`.toLowerCase().includes(query.trim().toLowerCase()))
    : catalogProducts;
  const sections = createFashionThemeSections('Your look. Your rules.', 'Main character energy, from day plans to after dark.', layout);
  const layoutQuery = `?layout=${layout}`;
  const menuItems = [{ id: 'shop', label: 'Shop', href: `${base}/products${layoutQuery}` }, { id: 'collections', label: 'Collections', href: `${base}/collections${layoutQuery}` }];

  return <ShoppingBagProvider storeSlug="theme-preview-fashion-snapshop" products={bagProducts} currency={currency} themeClass="ssc-theme-fashion-snapshop">
    <div className="ssc-demo-catalog min-h-screen bg-[#fffafa] text-[#181616]"><StorefrontCanvas sections={sections.filter((section) => section.type === 'announcement' || section.type === 'header')} storeName="Pretty N’ Pink" products={[]} pages={[]} policies={[]} menuItems={menuItems} base={base} theme="fashion-snapshop" themeLayout={layout} />
      {mode === 'cart' ? <CartPageView/> : <main className="ssc-demo-content">
      {mode === 'collections' ? <section className="ssc-demo-catalog-inner"><p className="ssc-demo-eyebrow">THE PRETTY N’ PINK EDIT</p><h1>Shop by collection</h1><p className="ssc-demo-intro">Find the look for every plan. New-season pieces for her and him.</p><div className="ssc-demo-collection-grid">{prettyNpinkDemoCollections.map((collection) => <Link className="ssc-demo-collection-card" key={collection.handle} href={`${base}/collections/${collection.handle}${layoutQuery}`}><div className="ssc-demo-collection-image"><Image src={collection.image} alt={collection.imageAlt} fill unoptimized sizes="(max-width: 700px) 90vw, 30vw" /></div><div className="ssc-demo-collection-copy"><span>{collection.count} {collection.count === 1 ? 'style' : 'styles'}</span><h2>{collection.title}</h2><span>Shop the edit →</span></div></Link>)}</div></section>
        : mode === 'search' ? <section className="ssc-demo-catalog-inner"><h1>Search the collection</h1><form action={base + '/search'} role="search" className="my-5 flex max-w-xl gap-2"><input type="hidden" name="layout" value={layout}/><input type="search" name="q" aria-label="Search products" defaultValue={query} placeholder="Search products" className="min-w-0 flex-1 rounded-lg border border-[#e5dcdf] px-3 py-2"/><button className="rounded-lg bg-stone-900 px-4 py-2 text-white">Search</button></form><p className="mb-4 text-sm">{collectionProducts.length} results</p><StorefrontCatalogGrid slug="fashion-snapshop" basePath={base} linkQuery={layoutQuery} currency={currency} products={collectionProducts}/></section>
        : mode === 'product' && selectedProduct ? <DemoProductDetail product={selectedProduct} base={base} layout={layout} />
          : <section className="ssc-demo-catalog-inner"><p className="ssc-demo-eyebrow">{mode === 'collection' ? `${selectedCollection?.title.toUpperCase()} · THE EDIT` : 'PRETTY N’ PINK · THE NEW DROP'}</p><h1>{mode === 'collection' ? selectedCollection?.title : 'All the looks'}</h1><p className="ssc-demo-intro">{mode === 'collection' ? `Shop ${selectedCollection?.title.toLowerCase()} made for your next main-character moment.` : 'Fresh fits, standout pieces, and the little extras you came for.'}</p><div className="ssc-demo-category-links">{prettyNpinkDemoCollections.map((collection) => <Link key={collection.handle} href={`${base}/collections/${collection.handle}${layoutQuery}`}>{collection.title}</Link>)}</div><StorefrontCatalogGrid slug="fashion-snapshop" basePath={base} linkQuery={layoutQuery} currency={currency} products={collectionProducts} /></section>}
      </main>}
      <StorefrontCanvas sections={sections.filter((section) => section.type === 'socials' || section.type === 'footer')} storeName="Pretty N’ Pink" products={[]} pages={[]} policies={[]} menuItems={menuItems} base={base} theme="fashion-snapshop" themeLayout={layout} />
    </div>
  </ShoppingBagProvider>;
}
