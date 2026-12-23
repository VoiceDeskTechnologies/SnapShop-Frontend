import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'invalid_subscription' }, { status: 400 }); }
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/newsletter`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store',
  }).catch(() => null);
  if (!response) return NextResponse.json({ error: 'newsletter_unavailable' }, { status: 503 });
  return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
}
