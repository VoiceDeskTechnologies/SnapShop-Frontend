import Link from 'next/link';
import { ArrowUpRight, BadgePercent, Mail, Send, Users } from 'lucide-react';
import { MarketingWorkspace, type MarketingCampaign } from '@/components/marketing/marketing-workspace';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { getStorefrontUrl } from '@/lib/storefront-url';

type Storefront = { published: Record<string,unknown>|null; draft: Record<string,unknown> };
type CustomerSummary = { totals?: { customers:number; subscribed:number } };
type EmailApp = { installation: { status:string }|null; integration: { status:string; public_settings:Record<string,unknown> }|null };
type CampaignData = { items: MarketingCampaign[] };

export const metadata = { title: 'Marketing' };

export default async function MarketingPage() {
  const { store } = await getContext();
  const [campaigns, storefront, customerData, emailApp] = await Promise.all([
    api<CampaignData>(`/stores/${store.id}/campaigns`),
    api<Storefront>(`/stores/${store.id}/storefront`),
    api<CustomerSummary>(`/stores/${store.id}/customers?limit=1&offset=0`),
    api<EmailApp>(`/stores/${store.id}/apps/snap-email-marketing`),
  ]);
  if (!campaigns.ok) return <><PageHeader title="Marketing" description="Build on-brand email campaigns for your customers."/><ErrorState message={describeApiError(campaigns.status,campaigns.error)}/></>;
  const published=storefront.ok&&storefront.data.published&&typeof storefront.data.published==='object'?storefront.data.published:{};
  const logoId=typeof published.logoImageId==='string'?published.logoImageId:null;
  const base=getStorefrontUrl(store.slug);
  const logoUrl=logoId?`${base}/logo-image/${encodeURIComponent(logoId)}`:null;
  const sections=Array.isArray(published.sections)?published.sections as {type?:string;enabled?:boolean;settings?:Record<string,unknown>}[]:[];
  const socialSection=sections.find((section)=>section.type==='socials'&&section.enabled!==false);
  const socials=String(socialSection?.settings?.items??'').split('\n').flatMap((line)=>{const [platform,url]=line.split('|').map((part)=>part.trim());return platform&&url&&/^https:\/\//i.test(url)?[{platform:platform.toLowerCase(),url}]:[];});
  const allCampaigns=campaigns.data.items;
  const drafts=allCampaigns.filter((campaign)=>campaign.status==='draft').length;
  const sent=allCampaigns.filter((campaign)=>campaign.status==='sent').length;
  const connected=emailApp.ok&&Boolean(emailApp.data.installation&&emailApp.data.integration?.status==='connected');
  const subscriberCount=customerData.ok?customerData.data.totals?.subscribed??0:0;
  return <>
    <PageHeader title="Marketing" description="Create polished emails that carry your store's brand and reach customers who opted in." actions={<Link href="/marketing/discounts" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"><BadgePercent size={16}/>Discounts</Link>}/>
    <div className="mb-5 grid gap-3 sm:grid-cols-3"><Card className="flex items-center justify-between p-4"><div><p className="text-sm text-gray-500">Email subscribers</p><p className="mt-1 text-2xl font-semibold">{subscriberCount.toLocaleString()}</p></div><Users className="text-[#E97649]" size={20}/></Card><Card className="flex items-center justify-between p-4"><div><p className="text-sm text-gray-500">Draft campaigns</p><p className="mt-1 text-2xl font-semibold">{drafts}</p></div><Mail className="text-[#E97649]" size={20}/></Card><Card className="flex items-center justify-between p-4"><div><p className="text-sm text-gray-500">Sent campaigns</p><p className="mt-1 text-2xl font-semibold">{sent}</p></div><Send className="text-[#E97649]" size={20}/></Card></div>
    <Card className={`mb-5 flex flex-wrap items-center justify-between gap-4 ${connected?'border-emerald-200 bg-emerald-50/40':'border-amber-200 bg-amber-50/40'}`}><div><div className="flex items-center gap-2"><span className={`size-2 rounded-full ${connected?'bg-emerald-500':'bg-amber-500'}`}/><h2 className="text-sm font-semibold">{connected?'Email delivery connected':'Connect an email delivery provider'}</h2></div><p className="mt-1 text-xs leading-5 text-gray-600">{connected?`Sending as ${String(emailApp.data.integration?.public_settings.fromName??'')} · Only opted-in customers are included.`:'Connect Resend in Snap Email Marketing to send campaigns. Drafts and branded previews are ready now.'}</p></div><Link href="/apps/snap-email-marketing/settings" className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700">{connected?'Manage connection':'Set up email'}<ArrowUpRight size={14}/></Link></Card>
    {!connected&&<p className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">Campaign sending stays disabled until Snap Email Marketing is installed and its Resend connection is verified. We send only to customers marked as subscribed, include an unsubscribe link, and limit each send to 500 recipients.</p>}
    <MarketingWorkspace storeName={store.name} logoUrl={logoUrl} socials={socials} campaigns={allCampaigns}/>
  </>;
}
