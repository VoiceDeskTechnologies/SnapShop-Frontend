export function getStorefrontUrl(slug: string, path = '') {
  const normalizedSlug = encodeURIComponent(slug);
  const normalizedPath = path ? `/${path.replace(/^\/+/, '')}` : '';
  const webOrigin = process.env.NEXT_PUBLIC_WEB_URL;
  if (webOrigin) {
    try {
      const url = new URL(webOrigin);
      if (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '::1') {
        return `${url.origin}/shop/${normalizedSlug}${normalizedPath}`;
      }
    } catch { /* Use the platform storefront domain when no valid local origin is set. */ }
  }
  return `https://${normalizedSlug}.snapshop.com${normalizedPath}`;
}
