import type { PricingCatalogPlan } from '@/components/pricing/pricing-plans';
import { publicApi } from '@/lib/public-api';

export async function GET() {
  const result = await publicApi<{ plans: PricingCatalogPlan[] }>('/public/billing/plans');
  if (!result.ok || !Array.isArray(result.data.plans)) {
    return Response.json({ error: 'plans_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  return Response.json({ plans: result.data.plans }, {
    headers: { 'Cache-Control': 'public, max-age=30, s-maxage=60' },
  });
}
