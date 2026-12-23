import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function PATCH(request: Request) {
  const { store } = await getContext();
  const body = await request.json();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/billing/stripe/subscription`, { method:'PATCH',body });
  return NextResponse.json(result.ok ? result.data : { error:result.error }, { status:result.ok ? 200 : result.status });
}
