import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { sendFrontendError } from '@/lib/observability-server';

export const runtime = 'nodejs';
const hits = new Map<string, { count:number; expires:number }>();

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  const authority = request.headers.get('host') ?? request.nextUrl.host;
  const protocol = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.slice(0, -1);
  if (!origin || (protocol !== 'https' && protocol !== 'http') || origin !== protocol + '://' + authority) return NextResponse.json({error:'origin_rejected'},{status:403});
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now(); const current = hits.get(ip);
  if (current && current.expires > now && current.count >= 20) return NextResponse.json({error:'rate_limited'},{status:429});
  if (!current || current.expires <= now) hits.set(ip,{count:1,expires:now+60_000}); else current.count++;
  if (hits.size > 5000) for (const [key,value] of hits) if (value.expires <= now) hits.delete(key);
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > 16_000) return NextResponse.json({error:'event_too_large'},{status:413});
  let payload: unknown;
  try { payload = await request.json(); } catch { return NextResponse.json({error:'invalid_json'},{status:400}); }
  if (!payload || typeof payload !== 'object') return NextResponse.json({error:'invalid_event'},{status:400});
  const raw = payload as Record<string, unknown>;
  if (typeof raw.message !== 'string' || typeof raw.route !== 'string' || raw.message.length > 1000 || raw.route.length > 300 || typeof raw.stack === 'string' && raw.stack.length > 12000) return NextResponse.json({error:'invalid_event'},{status:400});
  const pathname = raw.route.split('?')[0]!.slice(0,300);
  const storefront = pathname.match(/^\/shop\/([a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9]))(?:\/|$)/);
  const accepted = await sendFrontendError({
    eventId:randomUUID(), message:raw.message, ...(typeof raw.stack==='string'?{stack:raw.stack}:{}), route:pathname,
    method:'CLIENT', ...(storefront?{storeSlug:storefront[1]}:{}), errorCode:typeof raw.errorCode==='string'?raw.errorCode.slice(0,120):'BROWSER_RUNTIME_ERROR',
  });
  return accepted
    ? NextResponse.json({ accepted: true }, { status: 202 })
    : NextResponse.json({ error: 'observability_ingest_unavailable' }, { status: 503 });
}
