import type { Instrumentation } from 'next';

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  try {
    const { sendFrontendError } = await import('@/lib/observability-server');
    const message = error instanceof Error ? error.message : String(error);
    const stack = error instanceof Error ? error.stack : undefined;
    const digest = typeof error === 'object' && error !== null && 'digest' in error ? String(error.digest) : undefined;
    const path = request.path.split('?')[0] || '/';
    const storefront = path.match(/^\/shop\/([a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9]))(?:\/|$)/);
    const event = {
      eventId: crypto.randomUUID(), message: message.slice(0,1000), ...(stack?{stack:stack.slice(0,12000)}:{}),
      route: context.routePath || path, method: request.method || 'GET', ...(storefront?{storeSlug:storefront[1]}:{}),
      ...(digest?{errorCode:digest.slice(0,120)}:{errorCode:'NEXT_SERVER_ERROR'}),
    };
    await sendFrontendError(event);
  } catch { /* Error reporting must never interfere with Next.js error handling. */ }
};
