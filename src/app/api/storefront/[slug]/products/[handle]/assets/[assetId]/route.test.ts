import { afterEach, expect, it, vi } from 'vitest';
import { GET } from './route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([
  ['https://project.example.test/storage/v1/object/sign/assets/supabase/video.mp4?token=signed', 307],
  ['https://storage.googleapis.com/legacy/video.mp4?signature=legacy', 307],
  ['https://foreign.example.test/storage/v1/object/sign/assets/video.mp4?token=signed', 502],
  ['https://project.example.test/storage/v1/object/public/assets/video.mp4', 502],
])('checks storage redirect %s', async (location, status) => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.example.test');
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 307, headers: { location } })));
  const response = await GET(new Request('https://shop.example.test'), {
    params: Promise.resolve({ slug: 'example', handle: 'test-product', assetId: 'asset-id' }),
  });
  expect(response.status).toBe(status);
  expect(response.headers.get('location')).toBe(status === 307 ? location : null);
});
