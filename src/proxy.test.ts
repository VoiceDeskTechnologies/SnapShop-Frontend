import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from './proxy';

const auth = vi.hoisted(() => ({ getUser: vi.fn() }));
vi.mock('@supabase/ssr', () => ({ createServerClient: vi.fn(() => ({ auth })) }));

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key');
  auth.getUser.mockReset();
  auth.getUser.mockResolvedValue({ data: { user: null } });
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe('public landing and protected dashboard', () => {
  it('skips the custom store lookup on known app deployments', async () => {
    const lookup = vi.fn();
    vi.stubGlobal('fetch', lookup);
    vi.stubEnv('NEXT_PUBLIC_WEB_URL', 'https://merchant.example.com/');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'shop-admin.vercel.app');
    for (const host of ['merchant.example.com', 'shop-admin.vercel.app']) {
      await proxy(new NextRequest('https://' + host + '/'));
      await proxy(new NextRequest('https://' + host + '/login'));
    }
    expect(lookup).not.toHaveBeenCalled();
    expect(auth.getUser).toHaveBeenCalledTimes(2);
  });

  it.each(['/api/public/plans', '/theme-assets/craft-hero.webp', '/pricing'])(
    'serves public resources without a user lookup on %s', async path => {
      const response = await proxy(new NextRequest('http://localhost:3000' + path));
      expect(response.headers.get('x-middleware-next')).toBe('1');
      expect(auth.getUser).not.toHaveBeenCalled();
    });

  it.each(['cart', 'checkout/quote', 'newsletter', 'stripe/payment-intents', 'paypal/orders'])(
    'keeps guest storefront requests out of merchant sign-in for %s', async path => {
      const response = await proxy(new NextRequest('http://localhost:3000/api/storefront/sample/' + path, { method: 'POST' }));
      expect(response.headers.get('x-middleware-next')).toBe('1');
      expect(auth.getUser).not.toHaveBeenCalled();
    });

  it.each(['sample.snapshop.com', 'shop.example.org'])('routes only the mapped shop on %s', async host => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ slug: 'sample' })));
    const visit = (path: string) => proxy(new NextRequest('https://' + host + path));
    const clean = await visit('/products/item?color=blue');
    expect(clean.headers.get('x-middleware-rewrite')).toBe('https://' + host + '/shop/sample/products/item?color=blue');
    for (const path of ['/shop/sample/media/image', '/shop/sample/cart', '/api/storefront/sample/cart']) {
      expect((await visit(path)).headers.get('x-middleware-next')).toBe('1');
    }
    expect((await visit('/shop/another/cart')).status).toBe(404);
    expect((await visit('/api/storefront/another/cart')).status).toBe(404);
  });

  it('still gates merchant API paths', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/api/admin/error-count'));
    expect(new URL(response.headers.get('location')!).pathname).toBe('/login');
  });

  it('lets visitors view the landing page without contacting auth', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/'));
    expect(response.status).toBe(200);
    expect(auth.getUser).not.toHaveBeenCalled();
  });

  it('redirects unauthenticated dashboard visitors to login with a return path', async () => {
    const response = await proxy(new NextRequest('http://localhost:3000/dashboard?days=7'));
    const location = new URL(response.headers.get('location')!);
    expect(location.pathname).toBe('/login');
    expect(location.searchParams.get('next')).toBe('/dashboard?days=7');
  });

  it('sends signed-in users from login to the dashboard', async () => {
    auth.getUser.mockResolvedValue({ data: { user: { id: 'user' } } });
    const response = await proxy(new NextRequest('http://localhost:3000/login'));
    expect(new URL(response.headers.get('location')!).pathname).toBe('/dashboard');
  });

  it.each(['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY'])(
    'shows a neutral sign-in availability message when %s is missing',
    async (missing) => {
      vi.stubEnv(missing, '  ');
      for (const path of ['/login', '/dashboard', '/auth/callback']) {
        const response = await proxy(new NextRequest(`http://localhost:3000${path}`));
        expect(response.status).toBe(503);
        expect(await response.text()).toBe('Sign-in is temporarily unavailable. Please try again later.');
        expect(response.headers.get('cache-control')).toBe('no-store');
      }
      expect(auth.getUser).not.toHaveBeenCalled();
    },
  );

  it('keeps public storefronts and theme demos available without Supabase credentials', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    for (const path of ['/shop/example', '/theme-demos/origin', '/theme-assets/origin-hero.png']) {
      expect((await proxy(new NextRequest(`http://localhost:3000${path}`))).status).toBe(200);
    }
    expect(auth.getUser).not.toHaveBeenCalled();
  });

});
