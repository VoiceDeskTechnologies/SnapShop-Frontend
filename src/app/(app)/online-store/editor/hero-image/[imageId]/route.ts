import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ imageId: string }> }) {
  const { imageId } = await params;
  const { store } = await getContext();
  const result = await api<{ data: string }>(`/stores/${store.id}/storefront/hero-image/${encodeURIComponent(imageId)}`);
  if (!result.ok) return new Response('Image not found', { status: result.status === 404 ? 404 : 403 });
  return new Response(Buffer.from(result.data.data, 'base64'), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } });
}
