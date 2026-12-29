export function getPlatformOrigin() {
  const configured = process.env.NEXT_PUBLIC_WEB_URL;
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL ?? process.env.RENDER_EXTERNAL_HOSTNAME;
  for (const candidate of [configured, host && `https://${host}`]) {
    if (!candidate || !URL.canParse(candidate)) continue;
    const url = new URL(candidate);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.origin;
  }
}

export function getStorefrontUrl(slug: string, path = '') {
  const normalizedPath = path ? '/' + path.replace(/^\/+/, '') : '';
  return (getPlatformOrigin() ?? '') + '/shop/' + encodeURIComponent(slug) + normalizedPath;
}
