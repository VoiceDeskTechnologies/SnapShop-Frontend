export function storefrontVideoEmbed(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    const path = url.pathname.split('/').filter(Boolean);
    if (host === 'youtube.com' || host === 'youtu.be') {
      const id = host === 'youtu.be' ? path[0] : url.searchParams.get('v') ?? (['embed', 'shorts'].includes(path[0] ?? '') ? path[1] : undefined);
      return id && /^[\w-]{11}$/.test(id) ? 'https://www.youtube-nocookie.com/embed/' + id : null;
    }
    const id = host === 'vimeo.com' ? path[0] : host === 'player.vimeo.com' && path[0] === 'video' ? path[1] : null;
    return id && /^\d+$/.test(id) ? 'https://player.vimeo.com/video/' + id : null;
  } catch {
    return null;
  }
}
