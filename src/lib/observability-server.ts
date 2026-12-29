import 'server-only';

type FrontendEvent = { eventId: string; message: string; stack?: string; route: string; method: string; storeSlug?: string; errorCode?: string };

export async function sendFrontendError(event: FrontendEvent) {
  const secret = process.env.OBSERVABILITY_INGEST_SECRET;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!secret || secret.length < 32 || !apiUrl) return false;

  const timestamp = String(Date.now());
  const canonical = JSON.stringify(event);
  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(timestamp + '.' + canonical));
    const signature = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const response = await fetch(apiUrl.replace(/\/+$/, '') + '/public/observability/errors', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-snapshop-timestamp': timestamp, 'x-snapshop-signature': signature },
      body: canonical, cache: 'no-store', signal: AbortSignal.timeout(3000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
