import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function POST(request: Request) {
  const { store } = await getContext();
  const body = await request.json();
  const result = await api<{ url:string }>(`/stores/${encodeURIComponent(store.id)}/billing/stripe/checkout`, { method:'POST',body });
  return NextResponse.json(result.ok ? result.data : { error:result.error }, { status:result.ok ? 200 : result.status });
}
