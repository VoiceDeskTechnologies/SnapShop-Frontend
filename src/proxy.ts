import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/login', '/register', '/forgot-password', '/auth', '/api/auth/email-status', '/api/auth/account-status', '/pricing', '/shop', '/theme-demos', '/theme-assets'];
const PUBLIC_CONTENT = ['/help', '/legal', '/unsubscribe'];

function matchesPath(path: string, prefixes: string[]) {
  return prefixes.some(prefix => path === prefix || path.startsWith(prefix + '/'));
}

function routeStorefront(request: NextRequest, slug: string) {
  const { pathname } = request.nextUrl;
  const prefix = '/shop/' + slug;
  if (pathname.startsWith('/shop/') || pathname.startsWith('/api/storefront/')) {
    if (pathname === prefix || pathname.startsWith(prefix + '/') || pathname.startsWith('/api/storefront/' + slug + '/')) {
      return NextResponse.next();
    }
    return new NextResponse(null, { status: 404 });
  }
  const url = request.nextUrl.clone();
  url.pathname = prefix + (pathname === '/' ? '' : pathname);
  return NextResponse.rewrite(url);
}

// Refreshes the Supabase session cookie and gates the merchant dashboard behind authentication.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === '/robots.txt' || path === '/sitemap.xml' || path === '/icon.png' || path.startsWith('/theme-assets/') || path.startsWith('/brand/')) return NextResponse.next();

  const apiBase = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
  const storefrontHost = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.snapshop\.com$/i.exec(request.nextUrl.hostname);
  if (storefrontHost) return routeStorefront(request, storefrontHost[1]!.toLowerCase());

  const hostname = request.nextUrl.hostname.toLowerCase();
  const webUrl = process.env.NEXT_PUBLIC_WEB_URL;
  const configuredHosts = [
    webUrl && URL.canParse(webUrl) ? new URL(webUrl).hostname : undefined,
    process.env.RENDER_EXTERNAL_HOSTNAME, process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ];
  const platformHost = configuredHosts.includes(hostname) || hostname === 'snapshop.app' || hostname === 'snapshop.com' || hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.snapshop.com') || hostname.endsWith('.snapshop.app');
  const publicStoreApi = request.nextUrl.pathname.startsWith('/api/storefront/');
  if (!platformHost && !request.nextUrl.pathname.startsWith('/_next/') && (publicStoreApi || !request.nextUrl.pathname.startsWith('/api/')) && /^[a-z0-9.-]+$/.test(hostname)) {
    try {
      const response = await fetch(`${apiBase}/public/domains/${encodeURIComponent(hostname)}`, { cache:'no-store', signal:AbortSignal.timeout(1500) });
      if (response.ok) {
        const result = await response.json() as { slug?:unknown };
        if (typeof result.slug === 'string' && /^[a-z0-9-]{3,63}$/.test(result.slug)) {
          return routeStorefront(request, result.slug);
        }
      }
    } catch { /* Unmapped custom hostnames continue through normal app routing. */ }
  }

  // The preview shell has no store data. The same-origin editor sends it after the frame loads.
  if (path === '/api/observability/errors' || path === '/theme-editor-preview' || publicStoreApi || path === '/api/public/plans' || path === '/pricing' || matchesPath(path, PUBLIC_CONTENT) ||
      path.startsWith('/theme-demos/') ||
      path === '/api/auth/account-status' || path === '/api/auth/email-status') return NextResponse.next();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Derive landing-page state from this request, never from an incoming client header.
  function landingResponse(signedIn: boolean, sessionResponse?: NextResponse) {
    const headers = new Headers(request.headers);
    headers.set('x-snapshop-landing-signed-in', signedIn ? '1' : '0');
    const landing = NextResponse.next({ request: { headers } });
    for (const cookie of sessionResponse?.cookies.getAll() ?? []) landing.cookies.set(cookie);
    return landing;
  }

  if (path === '/' && (!supabaseUrl?.trim() || !supabaseKey?.trim() ||
      !request.cookies.getAll().some(cookie => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name)))) {
    return landingResponse(false);
  }

  if (!supabaseUrl?.trim() || !supabaseKey?.trim()) {
    if (['/pricing', '/shop/', '/theme-demos/', '/theme-assets/'].some((path) => request.nextUrl.pathname.startsWith(path))) return NextResponse.next();
    return new NextResponse('Sign-in is temporarily unavailable. Please try again later.', {
      status: 503, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items) => {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (path === '/') return landingResponse(Boolean(user), response);

  const isPublic = matchesPath(path, PUBLIC_PATHS);
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    const next = request.nextUrl.pathname + request.nextUrl.search;
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('next', next);
    return NextResponse.redirect(url);
  }
  if (user && request.nextUrl.pathname === '/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    url.search = '';
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
