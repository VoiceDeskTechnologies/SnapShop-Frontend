import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/lib/api';

function supportPath(path: unknown): path is string {
  return typeof path === 'string' && /^\/stores\/[0-9a-f-]{36}\/support\/tickets(?:\/[0-9a-f-]{36}(?:\/messages|\/attachments(?:\/[0-9a-f-]{36}\/download|\/[0-9a-f-]{36}\/complete|\/upload-url))?)?$/.test(path);
}

export async function POST(request: NextRequest) {
  const payload = await request.json().catch(() => null) as { path?: unknown; body?: unknown } | null;
  if (!payload || !supportPath(payload.path)) return NextResponse.json({ error: 'invalid_support_request' }, { status: 400 });
  const result = await api(payload.path, { method: 'POST', body: payload.body });
  return NextResponse.json(result.ok ? result.data : { error: result.error }, { status: result.ok ? 200 : result.status });
}

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path');
  if (!supportPath(path) || !path.endsWith('/download')) return NextResponse.json({ error: 'invalid_support_request' }, { status: 400 });
  const result = await api<{ url: string }>(path);
  return NextResponse.json(result.ok ? result.data : { error: result.error }, { status: result.ok ? 200 : result.status });
}
