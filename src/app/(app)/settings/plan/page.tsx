import { PlanWorkspace } from '@/components/billing/plan-workspace';

export default function PlanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <PlanWorkspace settings searchParams={searchParams}/>;
}
