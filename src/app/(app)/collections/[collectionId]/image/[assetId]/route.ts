import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ collectionId: string; assetId: string }> }) {
  const { collectionId, assetId } = await params; const { store } = await getContext();
  const result = await api<{ url: string }>(`/stores/${store.id}/collections/${encodeURIComponent(collectionId)}/image/${encodeURIComponent(assetId)}`);
  return result.ok ? NextResponse.redirect(result.data.url, { headers: { 'Cache-Control': 'private, max-age=300' } }) : new NextResponse(null, { status: result.status });
}
