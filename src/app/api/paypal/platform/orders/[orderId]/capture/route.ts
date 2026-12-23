import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function POST(_request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const [{ store }, { orderId }] = await Promise.all([getContext(), params]);
  const result = await api(`/stores/${encodeURIComponent(store.id)}/billing/paypal/orders/${encodeURIComponent(orderId)}/capture`, { method: 'POST', body: {} });
  return NextResponse.json(result.ok ? result.data : { error: result.error }, { status: result.ok ? 200 : result.status });
}
