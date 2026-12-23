import 'server-only';
import { createHmac } from 'node:crypto';

type FrontendEvent = { eventId: string; message: string; stack?: string; route: string; method: string; storeSlug?: string; errorCode?: string };

export async function sendFrontendError(event: FrontendEvent) {
  const secret = process.env.OBSERVABILITY_INGEST_SECRET;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!secret || secret.length < 32 || !apiUrl) return;
  const timestamp = String(Date.now());
  const canonical = JSON.stringify(event);
  const signature = createHmac('sha256', secret).update(`${timestamp}.${canonical}`).digest('hex');
  try {
    await fetch(`${apiUrl}/v1/public/observability/errors`, {
      method: 'POST', headers: { 'content-type':'application/json', 'x-snapshop-timestamp':timestamp, 'x-snapshop-signature':signature },
      body: canonical, cache:'no-store', signal:AbortSignal.timeout(3000),
    });
  } catch { /* Observability must never turn a page failure into another failure. */ }
}
