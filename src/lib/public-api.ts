import 'server-only';
import type { ApiResult } from './api';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export async function publicApi<T>(path: string): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, { cache: 'no-store' });
  } catch {
    return { ok: false, status: 503, error: 'api_unreachable' };
  }
  if (!response.ok) return { ok: false, status: response.status, error: `request_failed_${response.status}` };
  return { ok: true, data: await response.json() as T };
}
