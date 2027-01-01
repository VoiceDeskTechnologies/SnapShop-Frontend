import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/lib/api';

export const maxDuration = 25;

function scope(request: NextRequest) {
  const store = request.nextUrl.searchParams.get('store');
  if (store === 'admin') return '/platform/support';
  return store && /^[a-f0-9-]{36}$/i.test(store) ? '/stores/' + store + '/support' : null;
}

export async function GET(request: NextRequest) {
  const base = scope(request);
  if (!base) return NextResponse.json({ error: 'invalid_scope' }, { status: 400 });
  const params = new URLSearchParams(request.nextUrl.searchParams);
  params.delete('store');
  const result = await api(base + '/live?' + params.toString(), { signal: request.signal });
  return NextResponse.json(result.ok ? result.data : { error: result.error }, { status: result.ok ? 200 : result.status });
}

export async function POST(request: NextRequest) {
  const base = scope(request);
  if (!base) return NextResponse.json({ error: 'invalid_scope' }, { status: 400 });
  const body: unknown = await request.json().catch(() => null);
  const result = await api(base + '/read', { method: 'POST', body });
  return result.ok ? new NextResponse(null, { status: 204 })
    : NextResponse.json({ error: result.error }, { status: result.status });
}
