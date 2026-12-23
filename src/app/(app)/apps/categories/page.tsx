import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AppIcon, AppList, type AppListing } from '@/components/apps/app-store-ui';
import { ErrorState, PageHeader } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

type Category={name:string;description:string;icon_key:string;app_count:number;sort_order:number};
type Result={categories:Category[]};

export default async function AppCategoriesPage({searchParams}:{searchParams:Promise<{category?:string}>}){
  const query=await searchParams;const ctx=await getContext();const result=await api<Result>(`/stores/${ctx.store.id}/apps/categories`);
  if(!result.ok)return <div className="mx-auto max-w-7xl"><PageHeader title="App categories"/><ErrorState message="Categories could not be loaded."/></div>;
  if(query.category){const listing=await api<{apps:AppListing[]}>(`/stores/${ctx.store.id}/apps?category=${encodeURIComponent(query.category)}`);
    return <div className="mx-auto max-w-7xl"><Link href="/apps/categories" className="mb-4 inline-flex items-center gap-2 text-xs text-[#746d75]"><ArrowLeft size={14}/>All categories</Link><PageHeader title={query.category} description="Explore apps available in this category."/>{listing.ok?<AppList apps={listing.data.apps}/>:<ErrorState message="Apps in this category could not be loaded."/>}</div>;
  }
  return <div className="mx-auto max-w-7xl"><PageHeader title="App categories" description="Browse apps by the kind of work you want to do." actions={<Link href="/apps" className="rounded-lg border border-[#eee9e5] bg-white px-4 py-2 text-xs font-semibold">Back to App Store</Link>}/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{result.data.categories.map((category)=><Link key={category.name} href={`/apps/categories?category=${encodeURIComponent(category.name)}`} className="group rounded-xl border border-[#eee9e5] bg-white p-5 transition hover:border-[#ffb79b] hover:shadow-sm"><div className="flex items-center justify-between"><AppIcon icon={category.icon_key}/><span className="rounded-full bg-[#f8f5f3] px-2.5 py-1 text-[10px] font-semibold text-[#746d75]">{category.app_count} apps</span></div><h2 className="mt-4 text-sm font-semibold">{category.name}</h2><p className="mt-1 min-h-10 text-xs leading-5 text-[#77717a]">{category.description}</p><span className="mt-4 inline-flex items-center gap-1 text-[10px] font-semibold text-[#a94f32]">Explore apps <ArrowRight size={12}/></span></Link>)}</div></div>;
}
