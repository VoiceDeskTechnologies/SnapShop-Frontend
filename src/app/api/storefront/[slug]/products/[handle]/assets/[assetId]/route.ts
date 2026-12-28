import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function isStorageRedirect(location: URL) {
  if (location.username || location.password) return false;
  if (location.origin === 'https://storage.googleapis.com') return true;
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const project = supabase && URL.canParse(supabase) ? new URL(supabase) : null;
  return project && location.origin === project.origin
    && location.pathname.startsWith('/storage/v1/object/sign/')
    && Boolean(location.searchParams.get('token'));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; handle: string; assetId: string }> }) {
  const { slug, handle, assetId } = await params;
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(assetId)}`, { redirect: 'manual', cache: 'no-store' });
  if (response.status !== 307 && response.status !== 302) return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
  const target = response.headers.get('location');
  const location = target && URL.canParse(target) ? new URL(target) : null;
  if (!location || !isStorageRedirect(location)) return NextResponse.json({ error: 'media_unavailable' }, { status: 502 });
  return NextResponse.redirect(location, { status: response.status, headers: { 'Cache-Control': 'private, no-store' } });
}
