'use client';

import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '@/lib/format';

const COLORS = ['#FFA07A', '#4C9AFF', '#4CAF83', '#A78BFA', '#F0B44D', '#E879A8'];

export function ChannelChart({ data }: { data: { source: string; visitors: number }[] }) {
  if (!data.length) return <div className="grid h-56 place-items-center text-sm text-gray-500">No tracked visits in this period.</div>;
  return <div className="grid items-center gap-4 sm:grid-cols-[1fr_1fr]"><div className="h-56"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="visitors" nameKey="source" innerRadius={58} outerRadius={84} paddingAngle={2}>{data.map((item, index) => <Cell key={item.source} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div><ul className="space-y-2 text-sm">{data.map((item, index) => <li key={item.source} className="flex items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-2 truncate"><i className="size-2.5 shrink-0 rounded-full" style={{ background: COLORS[index % COLORS.length] }}/>{item.source}</span><strong>{item.visitors}</strong></li>)}</ul></div>;
}

export function AverageOrderChart({ data, currency }: { data: { date: string; averageOrderValue: number }[]; currency: string }) {
  return <div className="h-56"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 12, left: 4, bottom: 0 }}><CartesianGrid vertical={false} stroke="#eee9e6" strokeDasharray="3 3"/><XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#777', fontSize: 10 }} minTickGap={26}/><YAxis tickLine={false} axisLine={false} width={58} tick={{ fill: '#777', fontSize: 10 }} tickFormatter={(value: number) => formatMoney(value, currency)}/><Tooltip formatter={(value) => formatMoney(Number(value), currency)} contentStyle={{ borderRadius: 12, borderColor: '#eee9e6', fontSize: 12 }}/><Line type="monotone" dataKey="averageOrderValue" name="Average order value" stroke="#7EAFC6" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }}/></LineChart></ResponsiveContainer></div>;
}

export function ProductSalesChart({ data, currency }: { data: { title: string; units: number; salesCents: number }[]; currency: string }) {
  if (!data.length) return <div className="grid h-56 place-items-center text-sm text-gray-500">No product sales in this period.</div>;
  return <div className="h-56"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{ top: 4, right: 26, left: 12, bottom: 0 }}><CartesianGrid horizontal={false} stroke="#eee9e6" strokeDasharray="3 3"/><XAxis type="number" hide/><YAxis type="category" dataKey="title" width={130} tickLine={false} axisLine={false} tick={{ fill: '#555', fontSize: 10 }} tickFormatter={(value: string) => value.length > 20 ? `${value.slice(0, 19)}…` : value}/><Tooltip formatter={(value) => formatMoney(Number(value), currency)}/><Bar dataKey="salesCents" name="Sales" fill="#FFA07A" radius={[0, 6, 6, 0]} maxBarSize={24}/></BarChart></ResponsiveContainer></div>;
}
