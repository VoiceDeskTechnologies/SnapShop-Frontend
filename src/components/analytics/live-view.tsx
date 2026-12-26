'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Activity, Eye, Radio, ShoppingBag } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/ui';
import { formatMoney } from '@/lib/format';
import { refreshLiveView, type LiveViewData } from '@/app/(app)/analytics/live-view/actions';

export function LiveView({ initial, currency }: { initial: LiveViewData; currency: string }) {
  const [data, setData] = useState(initial);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (paused) return;
    const poll = async () => { const result = await refreshLiveView(); if (result.ok) { setData(result.data); setFailed(false); } else setFailed(true); };
    const timer = window.setInterval(poll, 10000);
    return () => window.clearInterval(timer);
  }, [paused]);
  const eventLabels: Record<string,string> = { page_view: 'Page views', product_view: 'Product views', add_to_cart: 'Added to cart', checkout_started: 'Checkouts started', order_placed: 'Orders placed' };
  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-gray-500">Updates every 10 seconds{failed ? ' · Refresh failed, retrying…' : ''}</p><button type="button" onClick={()=>setPaused(!paused)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium">{paused?'Resume live updates':'Pause live updates'}</button></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric title="Visitors · last 30 minutes" value={data.visitorsLast30Minutes.toLocaleString()} icon={<Eye size={17}/>} /><Metric title="Active right now" value={data.activeVisitors.toLocaleString()} icon={<Radio size={17}/>} /><Metric title="Orders · last 30 minutes" value={data.salesLast30Minutes.orders.toLocaleString()} icon={<ShoppingBag size={17}/>} /><Metric title="Sales · last 30 minutes" value={formatMoney(data.salesLast30Minutes.totalCents,currency)} icon={<Activity size={17}/>} /></div>
    <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,.8fr)]"><Card className="p-4 sm:p-5"><div className="mb-3"><h2 className="font-semibold">Visitors by minute</h2><p className="mt-1 text-sm text-gray-500">Unique storefront sessions · last 30 minutes</p></div><div className="h-72">{data.visitorsByMinute.length?<ResponsiveContainer width="100%" height="100%"><AreaChart data={data.visitorsByMinute}><defs><linearGradient id="liveVisitors" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFA07A" stopOpacity={0.35}/><stop offset="95%" stopColor="#FFA07A" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid vertical={false} stroke="#eee9e6" strokeDasharray="3 3"/><XAxis dataKey="minute" tickLine={false} axisLine={false} tick={{fontSize:11,fill:'#777'}} minTickGap={25}/><YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} tick={{fontSize:11,fill:'#777'}}/><Tooltip/><Area type="monotone" dataKey="visitors" name="Visitors" stroke="#F1835D" strokeWidth={2.5} fill="url(#liveVisitors)"/></AreaChart></ResponsiveContainer>:<div className="grid h-full place-items-center text-sm text-gray-500">Waiting for storefront activity…</div>}</div></Card>
      <Card className="p-4 sm:p-5"><h2 className="font-semibold">Active pages</h2><p className="mt-1 text-sm text-gray-500">Pages viewed in the last 30 minutes</p>{data.activePages.length?<ul className="mt-4 divide-y divide-gray-100">{data.activePages.map((page)=><li key={page.path} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="min-w-0 truncate font-medium">{page.path}</span><span className="rounded-full bg-[#fff0e9] px-2.5 py-1 text-xs font-semibold text-[#a94f32]">{page.visitors}</span></li>)}</ul>:<div className="py-10 text-center text-sm text-gray-500">No current visitors. Pages will appear as people browse your storefront.</div>}</Card>
    </div>
    <div className="mt-4 grid gap-4 md:grid-cols-2"><Card className="p-4 sm:p-5"><h2 className="font-semibold">Customer activity</h2><p className="mt-1 text-sm text-gray-500">Events received in the last 30 minutes</p>{data.events.length?<ul className="mt-3 divide-y divide-gray-100">{data.events.map((event)=><li key={event.type} className="flex justify-between py-2.5 text-sm"><span>{eventLabels[event.type]??event.type}</span><strong>{event.count}</strong></li>)}</ul>:<p className="py-8 text-center text-sm text-gray-500">No events recorded yet.</p>}</Card><Card className="p-4 sm:p-5"><h2 className="font-semibold">Live view status</h2><div className="mt-4 flex items-start gap-3"><span className="mt-1 size-2.5 rounded-full bg-emerald-500"/><div><p className="text-sm font-medium">{paused?'Updates paused':'Connected to storefront activity'}</p><p className="mt-1 text-sm text-gray-500">Last refreshed {new Date(data.refreshedAt).toLocaleTimeString('en-GB', { timeZone: 'UTC' })} UTC</p><p className="mt-3 text-xs leading-5 text-gray-500">Visitor and activity reporting begins as storefront traffic arrives. No historical visits are generated.</p></div></div></Card></div>
  </>;
}

function Metric({title,value,icon}:{title:string;value:string;icon:ReactNode}){return <Card className="p-4"><div className="flex items-center justify-between text-sm text-gray-500"><span>{title}</span><span className="text-[#E97649]">{icon}</span></div><p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p></Card>}
