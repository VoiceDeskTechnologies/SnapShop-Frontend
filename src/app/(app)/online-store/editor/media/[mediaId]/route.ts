import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ mediaId: string }> }) {
  const { mediaId } = await params; const { store } = await getContext();
  const result = await api<{ url: string; contentType: string }>(`/stores/${store.id}/storefront/media/${encodeURIComponent(mediaId)}`);
  if (!result.ok) return new NextResponse(null, { status: result.status });
  return NextResponse.redirect(result.data.url, { headers: { 'Cache-Control': 'private, max-age=300' } });
}
