import { LocationsManager } from '@/components/settings/locations-manager';
import { PageHeader } from '@/components/ui/ui';

export default async function LocationsPage({ searchParams }: { searchParams: Promise<{ location?: string }> }) {
  const { location } = await searchParams;
  return <>{!location && <PageHeader title="Locations" description="Manage your store and warehouse addresses."/>}<LocationsManager locationId={location}/></>;
}
