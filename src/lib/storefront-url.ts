export function getStorefrontUrl(slug: string, path = '') {
  const normalizedSlug = encodeURIComponent(slug);
  const normalizedPath = path ? `/${path.replace(/^\/+/, '')}` : '';
  const storefrontPath = `/shop/${normalizedSlug}${normalizedPath}`;
  const configured = process.env.NEXT_PUBLIC_WEB_URL;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL ?? process.env.RENDER_EXTERNAL_HOSTNAME;
  for (const candidate of [configured, host && `https://${host}`]) {
    if (!candidate || !URL.canParse(candidate)) continue;
    const url = new URL(candidate);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin + storefrontPath;
  }
  return storefrontPath;
}
