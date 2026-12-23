import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createSupabaseServer } from '@/lib/supabase/server';
import { STORE_COOKIE } from '@/lib/session';

export async function GET(_: Request, { params }: { params: Promise<{ productId: string; imageId: string }> }) {
  const { productId, imageId } = await params;
  const supabase = await createSupabaseServer();
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) return new NextResponse(null, { status: 401 });
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const storeResponse = await fetch(`${apiUrl}/v1/me`, { headers: { authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (!storeResponse.ok) return new NextResponse(null, { status: 401 });
  const storeData = await storeResponse.json() as { stores?: { id: string }[] };
  const selectedStoreId = (await cookies()).get(STORE_COOKIE)?.value;
  const storeId = storeData.stores?.find((store) => store.id === selectedStoreId)?.id ?? storeData.stores?.[0]?.id;
  if (!storeId) return new NextResponse(null, { status: 404 });
  const response = await fetch(`${apiUrl}/v1/stores/${encodeURIComponent(storeId)}/products/${encodeURIComponent(productId)}/images/${encodeURIComponent(imageId)}`, { headers: { authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (!response.ok) return new NextResponse(null, { status: response.status });
  return new NextResponse(await response.arrayBuffer(), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff' } });
}
