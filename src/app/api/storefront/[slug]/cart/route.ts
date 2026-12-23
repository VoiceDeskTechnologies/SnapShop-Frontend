import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const cookieName = 'snapshop_cart_session';

async function proxy(request: Request, slug: string, method: 'GET' | 'PUT') {
  const cookieStore = await cookies();
  const existing = cookieStore.get(cookieName)?.value;
  const sessionId = existing && /^[0-9a-f-]{36}$/i.test(existing) ? existing : randomUUID();
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/cart`, {
    method,
    headers: { 'x-snapshop-cart-session': sessionId, ...(method === 'PUT' ? { 'content-type': 'application/json' } : {}) },
    ...(method === 'PUT' ? { body: await request.text() } : {}),
    cache: 'no-store',
  });
  const result = NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  result.cookies.set(cookieName, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/storefront',
    maxAge: 60 * 60 * 24 * 180,
  });
  return result;
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return proxy(request, slug, 'GET');
}

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return proxy(request, slug, 'PUT');
}
