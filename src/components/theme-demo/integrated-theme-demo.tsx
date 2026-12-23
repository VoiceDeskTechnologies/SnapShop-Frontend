'use client';

import { StorefrontCanvas, type CanvasProduct } from '@/components/storefront/storefront-canvas';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';
import { getShowcaseProducts } from '@/lib/demo-themes';
import { createIntegratedThemeSections } from '@/lib/storefront-sections';

export function IntegratedThemeDemo({ theme }: { theme: 'techline' | 'paperform' | 'haven' | 'freshmarket' }) {
  const base = `/theme-demos/${theme}`;
  const industry = theme === 'techline' ? 'technology' : theme === 'paperform' ? 'digital' : theme === 'haven' ? 'interior' : 'food';
  const showcase = getShowcaseProducts(industry);
  const products: CanvasProduct[] = showcase.map((item) => ({
    id: item.id,
    title: item.name,
    price: formatMoney(item.priceCents, 'USD'),
    priceCents: item.priceCents,
    href: `${base}#products`,
    image: item.image,
    tags: [item.collection],
  }));
  const headlines = {
    techline: ['TECHNOLOGY, WITHOUT THE NOISE', 'Technology, without the noise.', 'Considered devices and everyday essentials, selected for how you live and work.'],
    paperform: ['A LIBRARY FOR YOUR NEXT CHAPTER', 'Make space for better ideas.', 'Thoughtful templates, practical guides and useful resources, ready when you are.'],
    haven: ['THE ART OF LIVING WELL', 'A more considered way to live.', 'Thoughtful pieces for the spaces that make a life.'],
    freshmarket: ['A LITTLE MORE FLAVOR, A LOT MORE JOY', 'Bring something good to the table.', 'Feel-good pantry staples, bold flavors and favorites worth sharing.'],
  } as const;
  const [eyebrow, heading, description] = headlines[theme];
  const sections = createIntegratedThemeSections(theme, heading, description).map((section) => {
    if (section.type === 'hero') return { ...section, settings: { ...section.settings, eyebrow, imageUrl: theme === 'techline' ? '/theme-assets/techline-hero.webp' : theme === 'haven' ? '/theme-assets/haven-hero.webp' : theme === 'freshmarket' ? '/theme-assets/freshmarket-hero.webp' : '', height: theme === 'freshmarket' ? 620 : 590 } };
    if (section.type === 'image-text') return { ...section, settings: { ...section.settings, imageUrl: theme === 'haven' ? '/theme-assets/haven-hero.webp' : '/theme-assets/freshmarket-hero.webp', heading: theme === 'haven' ? 'Good design lives with you.' : 'The story behind the flavor', text: theme === 'haven' ? 'Discover materials, forms and everyday essentials selected with intention.' : 'Explore the people, places and ideas behind every bite.' } };
    return section;
  });
  return <div className="min-h-screen bg-white">
    <p className="bg-[#17191c] px-4 py-2 text-center text-xs text-white">Theme preview uses sample content. Installed stores use merchant products, images and settings.</p>
    <ShoppingBagProvider storeSlug={`theme-preview-${theme}`} products={products.map((product) => ({ id: product.id, title: product.title, priceCents: product.priceCents ?? null, href: product.href }))} currency="USD">
      <StorefrontCanvas sections={sections} storeName={theme === 'techline' ? 'Your technology store' : theme === 'paperform' ? 'Your studio' : theme === 'haven' ? 'Your home store' : 'Your food store'} products={products} pages={[]} policies={[]} base={base} theme={theme} />
    </ShoppingBagProvider>
  </div>;
}
