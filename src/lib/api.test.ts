import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('./supabase/server', () => ({ createSupabaseServer: vi.fn(async () => ({ auth: { getSession: async () => ({ data: { session: { access_token: 'test-token' } } }) } })) }));

import { api } from './api';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('API request encoding', () => {
  it('does not declare an empty POST as JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await api('/publish', { method: 'POST' })).toEqual({ ok: true, data: { ok: true } });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/v1/publish'), expect.objectContaining({
      method: 'POST', headers: { authorization: 'Bearer test-token' }, body: undefined,
    }));
  });

  it('declares and serializes JSON when a body is provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await api('/policies', { method: 'POST', body: { title: 'Returns' } });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/v1/policies'), expect.objectContaining({
      headers: { authorization: 'Bearer test-token', 'content-type': 'application/json' },
      body: '{"title":"Returns"}',
    }));
  });
});
