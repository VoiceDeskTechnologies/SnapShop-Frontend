const mediaTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm']);

export async function GET(request: Request, { params }: { params: Promise<{ slug: string; assetId: string }> }) {
  const { slug, assetId } = await params;
  if (!/^[a-z0-9-]{3,63}$/.test(slug) || !/^[a-f0-9-]{36}$/i.test(assetId)) {
    return new Response(null, { status: 404 });
  }
  const api = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000').replace(/\/$/, '');
  const range = request.headers.get('range');
  const upstream = await fetch(`${api}/public/stores/${slug}/media/${assetId}`, {
    cache: 'no-store', headers: range ? { range } : {}, signal: request.signal,
  });
  const headers = new Headers({ 'X-Content-Type-Options': 'nosniff' });
  for (const key of ['accept-ranges', 'content-range']) {
    const value = upstream.headers.get(key);
    if (value) headers.set(key, value);
  }
  if (!upstream.ok) return new Response(null, { status: upstream.status, headers });
  const contentType = upstream.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
  if (!mediaTypes.has(contentType) || !upstream.body) return new Response(null, { status: 502 });
  headers.set('Content-Type', contentType);
  headers.set('Cache-Control', upstream.headers.get('cache-control') ?? 'no-store');
  const length = upstream.headers.get('content-length');
  if (length && !upstream.headers.has('content-encoding')) headers.set('Content-Length', length);
  return new Response(upstream.body, { status: upstream.status, headers });
}
