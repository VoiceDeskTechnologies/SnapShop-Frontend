import { publicImage } from '@/lib/public-image';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; imageId: string }> }) {
  const { slug, imageId } = await params;
  return publicImage(`/public/stores/${encodeURIComponent(slug)}/hero-image/${encodeURIComponent(imageId)}`);
}
