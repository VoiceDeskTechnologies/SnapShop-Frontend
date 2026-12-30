import { PlanWorkspace } from '@/components/billing/plan-workspace';

export default function BillingPlanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <PlanWorkspace searchParams={searchParams}/>;
}
