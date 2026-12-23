import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; handle: string; assetId: string }> }) {
  const { slug, handle, assetId } = await params;
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(assetId)}`, { redirect: 'manual', cache: 'no-store' });
  if (response.status !== 307 && response.status !== 302) return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  const location = response.headers.get('location');
  if (!location || !location.startsWith('https://storage.googleapis.com/')) return NextResponse.json({ error: 'media_unavailable' }, { status: 502 });
  return NextResponse.redirect(location, response.status);
}
