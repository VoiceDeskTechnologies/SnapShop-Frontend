import 'server-only';

export async function publicImage(path: string): Promise<Response> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl.replace(/\/$/, '')}${path}`, { cache: 'no-store' });
  if (!response.ok) return new Response('Unable to load storefront image', { status: response.status });
  if (response.headers.get('content-type')?.split(';')[0] !== 'image/webp' || !response.body) {
    throw new Error('Invalid storefront image response');
  }
  return new Response(response.body, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': response.headers.get('cache-control') ?? 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
