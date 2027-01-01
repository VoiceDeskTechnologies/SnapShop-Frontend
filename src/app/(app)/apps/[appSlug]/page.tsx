import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Download, ExternalLink, ShieldCheck, Star } from 'lucide-react';
import { installPlatformApp, uninstallPlatformApp } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { AppIcon, type AppListing } from '@/components/apps/app-store-ui';
import { Card, ErrorState } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { editorAppsHref } from '@/lib/editor-apps';

type AppDetails={app:AppListing;installation:{id:string;status:string}|null;records:{id:string;record_type:string;title:string;status:string;data:Record<string,unknown>;created_at:string}[];recentEvents:{event_type:string;created_at:string}[]};
const supportBySlug:Record<string,string>={
  'snap-reviews':'Moderate customer reviews and manage review requests from one workspace.',
  wishlist:'Review saved product interest as customer wishlist activity is collected.',
  'product-bundles':'Build and manage product bundle offers using your product catalog.',
  'upsell-cross-sell':'Create product recommendations and offers, then review attributed activity.',
  'back-in-stock':'Track product restock subscribers and notification activity.',
  'snap-email-marketing':'Draft campaigns and segments; verified email sending requires provider setup.',
  'whatsapp-notifications':'Prepare opt-in templates; sending requires an approved WhatsApp Business connection.',
  'snap-order-tracking':'Manage shipment and tracking references for store orders.',
  'loyalty-rewards':'Configure reward rules and review customer loyalty activity.',
  'snap-seo':'Audit catalog metadata and create redirect records.',
  'snap-image-optimizer':'Review image optimization jobs and their processing results.',
  'returns-exchanges':'Review return requests and record approval or exchange decisions.',
};

export default async function AppDetailsPage({params}:{params:Promise<{appSlug:string}>}){
  const {appSlug}=await params;const ctx=await getContext();const result=await api<AppDetails>(`/stores/${ctx.store.id}/apps/${encodeURIComponent(appSlug)}`);
  if(!result.ok){if(result.status===404)notFound();return <ErrorState message="Application details could not be loaded."/>;}
  const {app, installation}=result.data;const requirements=app.requirements??{};const integration=typeof requirements.integration==='string'?requirements.integration:null;
  return <div className="mx-auto max-w-6xl">
    <Link href="/apps" className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-[#746d75] hover:text-[#9f492e]"><ArrowLeft size={14}/>Back to App Store</Link>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <main className="space-y-5">
        <section className="rounded-2xl border border-[#eee9e5] bg-white p-5 md:p-7"><div className="flex flex-wrap items-start gap-4"><AppIcon icon={app.icon_key} size={27}/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight">{app.name}</h1>{app.is_first_party&&<span className="rounded-full bg-[#fff0e9] px-2 py-1 text-[10px] font-semibold text-[#a94f32]">By KwikPages</span>}</div><p className="mt-1 text-sm text-[#746d75]">{app.short_description||app.description}</p><p className="mt-2 text-xs text-[#827a82]">{app.category} · Version {app.version??'Unspecified'} · By {app.developer}</p></div></div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#f1edeb] pt-4 text-xs text-[#665f67]">{app.average_rating!==null&&<span className="inline-flex items-center gap-1"><Star size={14} className="fill-[#e5a23e] text-[#e5a23e]"/>{app.average_rating.toFixed(1)} · {app.review_count.toLocaleString()} reviews</span>}{app.install_count>0&&<span className="inline-flex items-center gap-1"><Download size={14}/>{app.install_count.toLocaleString()} installs</span>}<span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">{app.pricing_type==='free'?'Free to install':`$${(app.monthly_price_cents/100).toFixed(2)} / month`}</span></div>
        </section>
        <Card><div className="flex flex-wrap gap-4 border-b border-[#f1edeb] pb-3 text-xs"><a href="#overview" className="font-semibold text-[#a94f32]">Overview</a><a href="#features" className="text-[#716a72]">Features</a><a href="#permissions" className="text-[#716a72]">Permissions</a><a href="#support" className="text-[#716a72]">Support</a></div><section id="overview" className="pt-5"><h2 className="text-base font-semibold">About {app.name}</h2><p className="mt-2 whitespace-pre-line text-sm leading-7 text-[#615b63]">{app.description}</p><p className="mt-3 text-xs leading-5 text-[#77717a]">{supportBySlug[app.slug]??'Manage this application from the KwikPages merchant workspace.'}</p></section>
          <section id="features" className="mt-7"><h2 className="text-sm font-semibold">What you can do</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{(app.features??[]).map((feature)=><li key={feature} className="flex items-start gap-2 rounded-lg bg-[#fcfaf8] p-3 text-xs leading-5 text-[#625b63]"><Check size={14} className="mt-0.5 shrink-0 text-emerald-600"/>{feature}</li>)}</ul></section>
          <section id="permissions" className="mt-7 rounded-xl border border-[#eee9e5] p-4"><h2 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={15} className="text-[#b55a3b]"/>Requested permissions</h2><p className="mt-1 text-xs text-[#77717a]">These permissions let the app access the listed parts of this store.</p>{app.permissions?.length?<ul className="mt-3 grid gap-2 sm:grid-cols-2">{app.permissions.map((permission)=><li key={permission} className="rounded-lg bg-[#f8f6f4] px-3 py-2 text-xs"><span className="font-medium">{permission.split(':')[0]}</span><span className="text-[#827a82]"> · {permission.split(':')[1]}</span></li>)}</ul>:<p className="mt-3 text-xs text-[#77717a]">No additional permissions requested.</p>}</section>
          <section id="support" className="mt-7 border-t border-[#f1edeb] pt-5"><h2 className="text-sm font-semibold">Developer and support</h2><div className="mt-3 flex flex-wrap justify-between gap-3 text-xs text-[#706971]"><span>{app.developer} · {app.version??'Version not provided'}</span><Link href="/help-support" className="inline-flex items-center gap-1 font-medium text-[#a94f32]">Contact KwikPages support <ExternalLink size={12}/></Link></div></section>
        </Card>
      </main>
      <aside className="space-y-4"><Card className="h-fit">
          <h2 className="text-sm font-semibold">{installation ? 'Manage installation' : 'Install this app'}</h2>
          {installation ? <div className="mt-3 space-y-3">
            <p className="text-xs text-[#6f6870]"><span className="capitalize">{installation.status.replaceAll('_',' ')}</span> in {ctx.store.name}</p>
            <Link href={`/apps/${app.slug}/settings`} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#ffa07a] px-4 py-2.5 text-sm font-semibold text-[#30241f]">Open app <ArrowRight size={15}/></Link>
            <Link href={editorAppsHref(app.slug)} className="flex min-h-11 items-center justify-center rounded-lg border border-[#e5dfdc] px-4 py-2 text-sm font-medium hover:bg-[#faf7f5]">View in website editor</Link>
            <ActionForm action={uninstallPlatformApp} submitLabel="Uninstall app" submitVariant="danger" confirmMessage={`Uninstall ${app.name} from ${ctx.store.name}? Its storefront features will stop appearing.`}>
              <input type="hidden" name="installationId" value={installation.id}/>
              <input type="hidden" name="slug" value={app.slug}/>
            </ActionForm>
          </div> : <>
            <p className="my-3 text-xs leading-5 text-[#77717a]">Approve the permissions to install this app in {ctx.store.name}. After installation, the website editor will open so you can review setup.</p>
            <ActionForm action={installPlatformApp} submitLabel={app.pricing_type==='free'?'Install App':'View pricing'}>
              <input type="hidden" name="slug" value={app.slug}/>
              <input type="hidden" name="permissions" value={JSON.stringify(app.permissions??[])}/>
              <label className="flex items-start gap-2 text-xs leading-5 text-[#625b63]"><input required type="checkbox" name="permissionApproval" className="mt-1 accent-[#ed8965]"/><span>I approve the listed permissions for this store.</span></label>
            </ActionForm>
          </>}
          <div className="mt-4 space-y-2 border-t border-[#f1edeb] pt-4 text-xs text-[#6f6870]"><p className="flex items-center gap-2"><Check size={13} className="text-emerald-600"/>Installed only in this store</p><p className="flex items-center gap-2"><Check size={13} className="text-emerald-600"/>You can pause or uninstall any time</p>{integration&&<p className="rounded-lg bg-amber-50 p-2 text-[10px] leading-4 text-amber-900">Requires a connected {integration.replaceAll('_',' ')} provider to send.</p>}</div>
        </Card></aside>
    </div>
  </div>;
}
