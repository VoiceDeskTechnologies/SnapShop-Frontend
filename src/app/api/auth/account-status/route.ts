import { NextResponse } from 'next/server';
import { z } from 'zod';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
export async function POST(request: Request) {
  const parsed = z.object({ accessToken: z.string().min(20).max(5000) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_session' }, { status: 401, headers: { 'cache-control': 'no-store' } });
  try {
    const response = await fetch(`${API_URL}/v1/me`, { headers: { authorization: `Bearer ${parsed.data.accessToken}` }, cache: 'no-store' });
    if (!response.ok) return NextResponse.json({ error: 'invalid_session' }, { status: response.status, headers: { 'cache-control': 'no-store' } });
    const result = await response.json() as { stores?: unknown[] };
    return NextResponse.json({ hasStores: Array.isArray(result.stores) && result.stores.length > 0 }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'api_unreachable' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
