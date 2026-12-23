import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HyperionHome } from './hyperion-home';
import { ShoppingBagProvider, ShoppingBagToggle } from './shopping-bag';
import { AnnouncementBar } from '../announcement-bar';
import { StoreNavigation } from '../store-navigation';

describe('Hyperion storefront homepages', () => {
  const store = {
    name: 'Example Store',
    headline: 'Welcome, shoppers',
    description: 'Our real catalogue.',
    products: [{ id: 'real-product', title: 'Real product', price: '$12.00', href: '/shop/example/products/real-product' }],
  };

  it('renders all three layouts with the supplied store and product data', () => {
    const first = renderToStaticMarkup(<HyperionHome {...store} layout="home-1" />);
    const second = renderToStaticMarkup(<HyperionHome {...store} layout="home-2" />);
    const third = renderToStaticMarkup(<HyperionHome {...store} layout="home-3" />);
    expect(first).toContain('Featured products.');
    expect(second).toContain('Explore the collection.');
    expect(third).toContain('Find your next favourite.');
    for (const html of [first, second, third]) {
      expect(html).toContain('Welcome, shoppers');
      expect(html).toContain('Real product');
      expect(html).toContain('/shop/example/products/real-product');
      expect(html).toContain('$12.00');
    }
  });

  it('keeps the product collection keyboard accessible for mobile scrolling', () => {
    const html = renderToStaticMarkup(<HyperionHome {...store} layout="home-1" />);
    expect(html).toMatch(/role="region" aria-label="Products, scroll horizontally to explore" tabindex="0"/);
    expect(html).toContain('/shop/example/products/real-product');
  });

  it('provides a collapsed mobile store menu without losing store links', () => {
    const html = renderToStaticMarkup(<StoreNavigation dark links={[
      { href: '#hyperion-products', label: 'Products' },
      { href: '/shop/example/pages/about', label: 'About' },
    ]} />);
    expect(html).toContain('aria-label="Open store navigation menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('href="#hyperion-products"');
    expect(html).toContain('href="/shop/example/pages/about"');
  });

  it('shows an honest empty state rather than sample products on a live store', () => {
    const html = renderToStaticMarkup(<HyperionHome {...store} products={[]} layout="home-3" />);
    expect(html).toContain('No products available yet.');
    expect(html).not.toContain('Real product');
    expect(html).not.toContain('Discover Real product');
    expect(html).not.toContain('hyperion-headphones.png');
  });

  it('renders a supplied banner image and its description as a separate foreground layer', () => {
    const html = renderToStaticMarkup(<HyperionHome {...store} layout="home-1" heroImage="/my-banner.webp" heroImageAlt="A pair of headphones" />);
    expect(html).toContain('src="/my-banner.webp"');
    expect(html).toContain('alt="A pair of headphones"');
  });

  it('offers quick add for a real product', () => {
    const products = [{ id: 'real-product', title: 'Real product', priceCents: 1200, href: '/shop/example/products/real-product' }];
    const html = renderToStaticMarkup(<ShoppingBagProvider storeSlug="example" products={products} currency="USD">
      <ShoppingBagToggle /><HyperionHome {...store} layout="home-1" />
    </ShoppingBagProvider>);
    expect(html).toContain('Add Real product to shopping bag');
    expect(html).toContain('Shopping bag, 0 items');
  });

  it('renders still or scrolling announcements without visitor controls', () => {
    const scrolling = renderToStaticMarkup(<AnnouncementBar text="New arrivals" motion="scroll" />);
    const still = renderToStaticMarkup(<AnnouncementBar text="New arrivals" motion="still" />);
    for (const html of [scrolling, still]) {
      expect(html).toContain('aria-label="Store announcement"');
      expect(html).toContain('New arrivals');
      expect(html).not.toContain('<button');
    }
    expect(still).toContain('<p');
    expect(scrolling).toContain('aria-hidden="true"');
    expect(renderToStaticMarkup(<AnnouncementBar text="" motion="scroll" />)).toBe('');
  });

  it('disables quick add when a product has no price', () => {
    const products = [{ id: 'real-product', title: 'Real product', priceCents: null, href: '/shop/example/products/real-product' }];
    const html = renderToStaticMarkup(<ShoppingBagProvider storeSlug="example" products={products} currency="USD">
      <HyperionHome {...store} layout="home-1" />
    </ShoppingBagProvider>);
    expect(html).toMatch(/aria-label="Add Real product to shopping bag" disabled=""/);
  });
});
