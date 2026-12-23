'use client';

const recent = new Map<string, number>();

export function reportClientError(value: unknown, route = typeof window === 'undefined' ? '/' : window.location.pathname) {
  const error = value instanceof Error ? value : new Error(typeof value === 'string' ? value : 'Unhandled browser error');
  const key = `${error.name}:${error.message}:${error.stack?.slice(0,180) ?? ''}`;
  const now = Date.now();
  if ((recent.get(key) ?? 0) > now - 30_000) return;
  recent.set(key, now);
  if (recent.size > 100) recent.clear();
  const pathname = route.split('?')[0] || '/';
  const storefront = pathname.match(/^\/shop\/([a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9]))(?:\/|$)/);
  const payload = {
    eventId: crypto.randomUUID(), message: error.message.slice(0,1000), ...(error.stack?{stack:error.stack.slice(0,12000)}:{}),
    route: pathname.slice(0,300), method:'CLIENT', ...(storefront?{storeSlug:storefront[1]}:{}), errorCode:error.name.slice(0,120),
  };
  void fetch('/api/observability/errors', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(payload), keepalive:true }).catch(()=>{});
}
