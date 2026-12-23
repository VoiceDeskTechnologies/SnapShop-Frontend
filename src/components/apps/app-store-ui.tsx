import Link from 'next/link';
import { Activity, ArrowDownToLine, ArrowRight, BarChart3, Bell, Box, CalendarDays, Gift, Heart, Image, Mail, Megaphone, MessageCircle, Package, RotateCcw, Search, ShieldCheck, Star, Truck, TrendingUp, WalletCards, WandSparkles, type LucideIcon } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import { siAftership, siResend, siWhatsapp } from 'simple-icons/icons';
import type { SimpleIcon } from 'simple-icons';
import { PlatformIcon, SimpleBrandIcon } from '@/components/icons/icon-system';

const icons: Record<string,LucideIcon> = {
  star:Star,heart:Heart,package:Package,bell:Bell,mail:Mail,
  'message-circle':MessageCircle,truck:Truck,gift:Gift,search:Search,image:Image,
  'rotate-ccw':RotateCcw,grid:Box,megaphone:Megaphone,'trending-up':TrendingUp,
  chart:BarChart3,wallet:WalletCards,sparkles:WandSparkles,calendar:CalendarDays,
};
const brandIcons:Record<string,{title:string;icon:SimpleIcon;color:string}>={
  'message-circle':{title:siWhatsapp.title,icon:siWhatsapp,color:'#25D366'},
  mail:{title:siResend.title,icon:siResend,color:'#111827'},
  truck:{title:siAftership.title,icon:siAftership,color:'#2478F2'},
};
const appIdentity:Record<string,{background:string;color:string}>={
  star:{background:'from-amber-400 to-orange-500',color:'#fff'},heart:{background:'from-rose-400 to-red-600',color:'#fff'},package:{background:'from-violet-400 to-indigo-600',color:'#fff'},bell:{background:'from-emerald-400 to-teal-600',color:'#fff'},mail:{background:'from-slate-100 to-slate-200',color:'#111827'},'message-circle':{background:'from-emerald-400 to-green-600',color:'#fff'},truck:{background:'from-sky-400 to-blue-600',color:'#fff'},gift:{background:'from-fuchsia-400 to-purple-600',color:'#fff'},search:{background:'from-cyan-400 to-blue-600',color:'#fff'},image:{background:'from-indigo-400 to-violet-600',color:'#fff'},'rotate-ccw':{background:'from-orange-400 to-rose-500',color:'#fff'},grid:{background:'from-teal-400 to-emerald-600',color:'#fff'},megaphone:{background:'from-pink-400 to-orange-500',color:'#fff'},'trending-up':{background:'from-lime-400 to-green-600',color:'#fff'},
};

export interface AppListing {
  id:string;slug:string;name:string;description:string;short_description:string;category:string;
  developer:string;version:string|null;icon_key:string;pricing_type:string;monthly_price_cents:number;
  is_first_party:boolean;featured:boolean;permissions:string[];requirements:Record<string,unknown>;
  features:string[];install_count:number;average_rating:number|null;review_count:number;own_status:string|null;
}

export function AppIcon({icon,size=22}:{icon:string;size?:number}) {
  const brand=brandIcons[icon];const identity=appIdentity[icon]??{background:'from-orange-300 to-rose-400',color:'#fff'};const Icon=icons[icon]??Box;
  return <span title={brand?.title} className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-br ${identity.background} shadow-sm`}>
    {brand?<SimpleBrandIcon icon={brand.icon} label={`${brand.title} logo`} size={size} color={brand.color==='#111827'?'#111827':'white'}/>:<PlatformIcon glyph={Icon} size={size} color={identity.color} strokeWidth={2}/>}</span>;
}

export function AppCard({app}:{app:AppListing}) {
  return <article className="flex min-h-[186px] flex-col rounded-xl border border-[#eee9e5] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#ffc7b1] hover:shadow-[0_10px_28px_rgba(75,43,28,.08)]">
    <div className="flex items-start justify-between gap-3"><AppIcon icon={app.icon_key}/>{app.featured&&<span className="rounded-full bg-[#fff0e9] px-2 py-1 text-[10px] font-semibold text-[#ae4d2e]">Featured</span>}</div>
    <Link href={`/apps/${app.slug}`} className="mt-3 font-semibold text-[#242126] hover:text-[#a94f32]">{app.name}</Link>
    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#77717a]">{app.short_description||app.description}</p>
    <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 text-[10px] text-[#756d77]">
      {app.average_rating!==null&&<span className="inline-flex items-center gap-1"><Star size={12} className="fill-[#e2a93d] text-[#e2a93d]"/>{app.average_rating.toFixed(1)} ({app.review_count.toLocaleString()})</span>}
      {app.install_count>0&&<span className="inline-flex items-center gap-1"><ArrowDownToLine size={12}/>{app.install_count.toLocaleString()} installs</span>}
      <span className="ml-auto rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-800">{app.pricing_type==='free'?'Free':`${formatMoney(app.monthly_price_cents,'USD')}/mo`}</span>
    </div>
    <div className="mt-3 flex items-center justify-between border-t border-[#f3efed] pt-3 text-[10px] text-[#827b84]"><span>{app.category}</span>{app.own_status?<Link href={`/apps/${app.slug}/settings`} className="inline-flex items-center gap-1 font-semibold text-[#a94f32]">Open app <ArrowRight size={12}/></Link>:<Link href={`/apps/${app.slug}`} className="font-semibold text-[#a94f32]">View app <ArrowRight size={12}/></Link>}</div>
  </article>;
}

export function AppList({apps,empty='No applications match this search.'}:{apps:AppListing[];empty?:string}) {
  if(!apps.length)return <div className="rounded-xl border border-dashed border-[#e8e2df] bg-white px-6 py-14 text-center"><Search className="mx-auto size-7 text-[#c1b7b1]"/><h2 className="mt-3 text-sm font-semibold text-[#302c31]">Nothing here yet</h2><p className="mt-1 text-xs text-[#827a82]">{empty}</p></div>;
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{apps.map((app)=><AppCard key={app.slug} app={app}/>)}</div>;
}

export function AppMetric({label,value,icon:Icon=Activity,help}:{label:string;value:string;icon?:LucideIcon;help?:string}) {
  return <div className="rounded-xl border border-[#eee9e5] bg-white p-4"><div className="flex items-center justify-between text-xs text-[#766f78]"><span>{label}</span><Icon size={15} className="text-[#d47a59]"/></div><p className="mt-2 text-2xl font-semibold tracking-tight text-[#27232a]">{value}</p>{help&&<p className="mt-1 text-[10px] leading-4 text-[#928a91]">{help}</p>}</div>;
}

export function IntegrationNotice({provider}:{provider:'email provider'|'WhatsApp Business account'}) {
  return <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950"><ShieldCheck size={18} className="mt-0.5 shrink-0 text-amber-700"/><div><h3 className="text-sm font-semibold">Connection required</h3><p className="mt-1 text-xs leading-5 text-amber-900">Connect a merchant {provider} before sending messages. This workspace will not report messages as sent until a provider connection is verified.</p></div></div>;
}
