import { NextResponse } from 'next/server';
import { z } from 'zod';

const review = z.object({
  email: z.string().trim().email().max(254),
  title: z.string().trim().min(3).max(100),
  body: z.string().trim().min(10).max(3000),
  rating: z.number().int().min(1).max(5),
}).strict();

export async function POST(request: Request, { params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  const length = Number(request.headers.get('content-length'));
  if (length <= 0 || length > 24000 || !Number.isFinite(length)) return NextResponse.json({ error: 'invalid_review' }, { status: 400 });
  const result = review.safeParse(await request.json().catch(() => null));
  if (!result.success) return NextResponse.json({ error: 'invalid_review' }, { status: 400 });
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(apiUrl + '/public/stores/' + encodeURIComponent(slug) + '/products/' + encodeURIComponent(handle) + '/reviews', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(result.data), cache: 'no-store',
  }).catch(() => null);
  if (!response) return NextResponse.json({ error: 'reviews_unavailable' }, { status: 503 });
  return NextResponse.json({ ok: response.ok }, { status: response.status });
}
