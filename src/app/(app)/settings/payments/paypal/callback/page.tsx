import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { Card, PageHeader } from '@/components/ui/ui';

export default async function PayPalCallbackPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, { store }] = await Promise.all([searchParams, getContext()]);
  const trackingId = typeof query.merchantId === 'string' ? query.merchantId : '';
  const merchantId = typeof query.merchantIdInPayPal === 'string' ? query.merchantIdInPayPal : '';
  if (!trackingId || !merchantId || query.permissionsGranted !== 'true' || query.consentStatus !== 'true') redirect('/settings/payments?paypalError=permission_not_granted');
  const result = await api<{ connected: boolean }>(`/stores/${encodeURIComponent(store.id)}/paypal/complete`, { method: 'POST', body: { trackingId, merchantId } });
  if (!result.ok || !result.data.connected) redirect(`/settings/payments?paypalError=${encodeURIComponent(result.ok ? 'account_not_ready' : result.error)}`);
  redirect('/settings/payments?paypalSaved=1');
}
