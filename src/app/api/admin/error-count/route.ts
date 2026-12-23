import { NextResponse } from 'next/server';
import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = await api<{count:number}>('/platform/error-logs/unread-count');
  if (!result.ok) return NextResponse.json({count:0},{status:result.status===403?403:503});
  return NextResponse.json({count:result.data.count},{headers:{'cache-control':'no-store, max-age=0'}});
}
