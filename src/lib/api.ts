import 'server-only';
import { cache } from 'react';
import { createSupabaseServer } from './supabase/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

const accessToken = cache(async () => {
  const supabase = await createSupabaseServer();
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token;
});

/** Calls the KwikPages REST API with the signed-in user's access token. Server-side only. */
export async function api<T>(path: string, init: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<ApiResult<T>> {
  const token = await accessToken();
  if (!token) return { ok: false, status: 401, error: 'unauthenticated' };
  try {
    const res = await fetch(`${API_URL}/v1${path}`, {
      method: init.method ?? 'GET',
      headers: { authorization: `Bearer ${token}`, ...(init.body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: 'no-store',
      signal: init.signal,
    });
    if (res.status === 204) return { ok: true, data: undefined as T };
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, status: res.status, error: (json as { error?: string }).error ?? 'request_failed' };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, status: 503, error: 'api_unreachable' };
  }
}
