import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EditorialStorefront } from './editorial-storefront';
import { ShoppingBagProvider } from './shopping-bag';

describe('editorial storefronts', () => {
  const store = {
    base: '/shop/my-store',
    name: 'My Store',
    headline: 'Welcome to my store',
    description: 'Our real products',
    pages: [{ handle: 'about', title: 'About us' }],
    policies: [{ handle: 'shipping-policy', title: 'Shipping policy' }],
    contact: null,
  };
  const bagProducts = [{ id: 'real-item', title: 'Real item', priceCents: 1200, href: '/shop/my-store/products/real-item' }];
  for (const theme of ['luxious', 'atelier-beauty'] as const) {
    it(`renders ${theme} with merchant data and no preview content`, () => {
      const html = renderToStaticMarkup(<ShoppingBagProvider storeSlug="my-store" products={bagProducts} currency="USD">
        <EditorialStorefront {...store} theme={theme} products={[{ ...bagProducts[0]!, price: '$12.00' }]} />
      </ShoppingBagProvider>);
      expect(html).toContain('Welcome to my store');
      expect(html).toContain('Real item');
      expect(html).toContain('Add Real item to shopping bag');
      expect(html).toContain('/shop/my-store/products/real-item');
      expect(html).toContain('/shop/my-store/policies/shipping-policy');
      expect(html).not.toMatch(/unsplash|VLTY|THE BEAUTY EDIT|Cloud Milk Cleanser/i);
    });

    it(`renders ${theme} empty states and merchant images without demo fallbacks`, () => {
      const empty = renderToStaticMarkup(<ShoppingBagProvider storeSlug="my-store" products={[]} currency="USD">
        <EditorialStorefront {...store} theme={theme} products={[]} />
      </ShoppingBagProvider>);
      expect(empty).toContain('No products available yet.');
      expect(empty).not.toContain('<img');
      const withImage = renderToStaticMarkup(<ShoppingBagProvider storeSlug="my-store" products={[]} currency="USD">
        <EditorialStorefront {...store} theme={theme} products={[]} heroImage="/merchant-banner.webp" heroImageAlt="Our banner" />
      </ShoppingBagProvider>);
      expect(withImage).toContain('src="/merchant-banner.webp"');
      expect(withImage).toContain('alt="Our banner"');
    });
  }
});
