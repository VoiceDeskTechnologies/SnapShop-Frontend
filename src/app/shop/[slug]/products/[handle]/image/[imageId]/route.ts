import { publicImage } from '@/lib/public-image';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; handle: string; imageId: string }> }) {
  const { slug, handle, imageId } = await params;
  return publicImage(`/public/stores/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/image/${encodeURIComponent(imageId)}`);
}
