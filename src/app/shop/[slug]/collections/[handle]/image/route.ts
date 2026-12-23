import { publicImage } from '@/lib/public-image';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  return publicImage(`/public/stores/${encodeURIComponent(slug)}/collections/${encodeURIComponent(handle)}/image`);
}
