import { NextResponse } from 'next/server';
import { z } from 'zod';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
export async function POST(request: Request) {
  const parsed = z.object({ email: z.string().trim().email().max(254) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400, headers: { 'cache-control': 'no-store' } });
  try {
    const response = await fetch(`${API_URL}/public/auth/email-status?email=${encodeURIComponent(parsed.data.email)}`, { cache: 'no-store' });
    const result = await response.json().catch(() => null);
    if (!response.ok || typeof result?.exists !== 'boolean') return NextResponse.json({ error: 'We could not check that address just now. Please try again.' }, { status: 503, headers: { 'cache-control': 'no-store' } });
    return NextResponse.json(result, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'We could not check that address just now. Please try again.' }, { status: 503, headers: { 'cache-control': 'no-store' } });
  }
}
