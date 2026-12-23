import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function GET() {
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/billing/paypal/config`);
  return NextResponse.json(result.ok ? result.data : { error: result.error }, { status: result.ok ? 200 : result.status });
}
