import { notFound, redirect } from 'next/navigation';
import { AppWorkspace, AppSlugIsSupported, type AppInstallation, type AppRecord, type OptimizerImage, type SeoProduct, type AppProductOption, type AppOrderOption, type AppIntegration } from '@/components/apps/app-workspace';
import type { AppListing } from '@/components/apps/app-store-ui';
import { ErrorState } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

type Result={app:AppListing;installation:AppInstallation|null;records:AppRecord[];recentEvents:{event_type:string;created_at:string}[];imageQueue:OptimizerImage[];seoProducts:SeoProduct[];productOptions:AppProductOption[];orderOptions:AppOrderOption[];integration:AppIntegration};
export default async function AppSettingsPage({params}:{params:Promise<{appSlug:string}>}){
  const {appSlug}=await params;if(!AppSlugIsSupported(appSlug))notFound();const ctx=await getContext();
  const result=await api<Result>(`/stores/${ctx.store.id}/apps/${encodeURIComponent(appSlug)}`);
  if(!result.ok){if(result.status===404)notFound();return <ErrorState message="The application workspace could not be loaded."/>;}
  if(!result.data.installation)redirect(`/apps/${appSlug}`);
  return <AppWorkspace app={result.data.app} installation={result.data.installation} records={result.data.records} images={result.data.imageQueue} seoProducts={result.data.seoProducts} productOptions={result.data.productOptions} orderOptions={result.data.orderOptions} integration={result.data.integration}/>;
}
