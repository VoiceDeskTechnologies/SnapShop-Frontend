import { Menu as MenuIcon } from 'lucide-react';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { MenuBuilder, type MenuRecord } from '@/components/settings/menu-builder';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export default async function StoreNavigationPage() {
  const { store } = await getContext();
  const result = await api<{ items: MenuRecord[] }>(`/stores/${store.id}/navigation-menus`);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;
  return <div className="space-y-5"><PageHeader title="Navigation & Menus" description="Create and organize the links customers use to browse your storefront." />
    <Card className="!bg-[#fff8f4]"><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-xl bg-white text-brand-700 shadow-sm"><MenuIcon className="size-5"/></span><div><h2 className="font-semibold">Store menus</h2><p className="mt-1 text-sm leading-5 text-gray-600">Changes are saved to your store menu records. Your theme must render the selected menu location to display it on the storefront.</p></div></div></Card>
    <MenuBuilder menus={result.data.items}/>
  </div>;
}
