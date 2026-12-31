import { notFound } from 'next/navigation';
import { EmptyState, PageHeader } from '@/components/ui/ui';
import { NAV, SETTINGS_NAV } from '@/components/shell/nav';

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const item = [...NAV, SETTINGS_NAV].find((n) => n.slug === module && !n.implemented);
  if (!item) return notFound();
  return (
    <>
      <PageHeader title={item.label} />
      <EmptyState
        title={`${item.label} is not built yet`}
        description={`${item.description ?? ''} This module is on the roadmap and tracked in PROJECT_STATUS.md; it will be built on the same store, customer, order and permission systems as the rest of KwikPages.`}
      />
    </>
  );
}
