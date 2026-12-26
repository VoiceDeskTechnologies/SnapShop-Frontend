'use client';

import { useState } from 'react';
import { StorefrontCanvas, type CanvasProduct } from '@/components/storefront/storefront-canvas';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';
import type { StorefrontTheme } from '@/lib/hyperion';
import { getDemoTheme, getShowcaseProducts } from '@/lib/demo-themes';
import { createCatalogThemeSections, createFashionThemeSections } from '@/lib/storefront-sections';
import { prettyNpinkDemoProducts } from '@/lib/pretty-n-pink-demo';

function FashionSnapShopDemo() {
  const [layout, setLayout] = useState<'editorial-luxe' | 'bold-streetwear' | 'modern-boutique'>('bold-streetwear');
  const base = '/theme-demos/fashion-snapshop';
  const products: CanvasProduct[] = prettyNpinkDemoProducts.map((product) => ({ id: product.handle, title: product.title, price: formatMoney(product.priceCents, 'USD'), priceCents: product.priceCents, href: `${base}/products/${product.handle}`, image: product.image, imageAlt: product.imageAlt, tags: [product.category] }));
  const sections = createFashionThemeSections('Your look. Your rules.', 'Main character energy, from day plans to after dark.', layout);
  return <div className="min-h-screen bg-white">
    <div className="flex flex-wrap items-center justify-center gap-3 border-b border-gray-200 bg-white px-4 py-3 text-sm"><span className="font-semibold">Pretty N’ Pink layout</span>{(['editorial-luxe','bold-streetwear','modern-boutique'] as const).map((item) => <button key={item} type="button" aria-pressed={layout === item} onClick={() => setLayout(item)} className={`rounded-full border px-3 py-1.5 capitalize ${layout === item ? 'border-[#fa806b] bg-[#fff1ed] font-semibold text-[#8d3c2b]' : 'border-gray-200 text-gray-600'}`}>{item.replace('-', ' ')}</button>)}</div>
    <ShoppingBagProvider storeSlug="theme-preview-fashion-snapshop" products={products.map((product) => ({ id: product.id, title: product.title, priceCents: product.priceCents ?? null, href: product.href }))} currency="USD">
      <StorefrontCanvas sections={sections} storeName="Pretty N’ Pink" products={products} pages={[]} policies={[]} menuItems={[{ id: 'shop', label: 'Shop', href: `${base}/products?layout=${layout}` }, { id: 'collections', label: 'Collections', href: `${base}/collections?layout=${layout}` }]} base={base} theme="fashion-snapshop" themeLayout={layout} />
    </ShoppingBagProvider>
  </div>;
}

export function CatalogCanvasDemo({ theme }: { theme: StorefrontTheme }) {
  if (theme === 'fashion-snapshop') return <FashionSnapShopDemo />;
  const demo = getDemoTheme(theme);
  if (!demo) return null;
  const base = `/theme-demos/${theme}`;
  const showcase = getShowcaseProducts(demo.industry);
  const products: CanvasProduct[] = showcase.map((item) => ({
    id: item.id,
    title: item.name,
    price: formatMoney(item.priceCents, 'USD'),
    priceCents: item.priceCents,
    href: `${base}#products`,
    image: item.image,
    tags: [item.collection],
  }));
  const sections = createCatalogThemeSections(theme, demo.headline, demo.description).map((section) => section.type === 'hero'
    ? { ...section, settings: { ...section.settings, eyebrow: demo.eyebrow, imageUrl: '' } }
    : section);

  return <div className="min-h-screen bg-white">
    <p className="bg-gray-900 px-4 py-2 text-center text-xs text-white">Sample preview. Installed stores use your products, images and settings.</p>
    <ShoppingBagProvider storeSlug={`theme-preview-${theme}`} products={products.map((product) => ({ id: product.id, title: product.title, priceCents: product.priceCents ?? null, href: product.href }))} currency="USD">
      <StorefrontCanvas sections={sections} storeName={`Your ${demo.name} store`} products={products} pages={[]} policies={[]} base={base} theme={theme} />
    </ShoppingBagProvider>
  </div>;
}
