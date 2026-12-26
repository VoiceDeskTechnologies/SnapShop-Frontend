import { afterEach, expect, it, vi } from 'vitest';
import { GET } from './route';

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const params = Promise.resolve({ slug: 'sample', assetId: 'ad4d8cb1-64cd-41de-b6b2-eb3ad6b97b65' });

it('streams partial video responses with the requested bytes and no merchant credentials', async () => {
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'https://api.example.org/');
  const fetchMedia = vi.fn(async () => new Response('ab', {
    status: 206, headers: { 'content-type': 'video/mp4', 'content-range': 'bytes 0-1/100', 'content-length': '2', 'accept-ranges': 'bytes' },
  }));
  vi.stubGlobal('fetch', fetchMedia);
  const result = await GET(new Request('https://shop.example.org', { headers: { range: 'bytes=0-1', cookie: 'private' } }), { params });
  expect(fetchMedia).toHaveBeenCalledWith('https://api.example.org/public/stores/sample/media/' + (await params).assetId,
    expect.objectContaining({ headers: { range: 'bytes=0-1' } }));
  expect(result.status).toBe(206);
  expect(result.headers.get('content-range')).toBe('bytes 0-1/100');
  expect(result.headers.get('x-content-type-options')).toBe('nosniff');
  expect(await result.text()).toBe('ab');
});

it('propagates missing media and rejects non-media responses', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response('unexpected', { headers: { 'content-type': 'text/html' } })));
  const request = new Request('https://shop.example.org');
  expect((await GET(request, { params })).status).toBe(404);
  expect((await GET(request, { params })).status).toBe(502);
});
