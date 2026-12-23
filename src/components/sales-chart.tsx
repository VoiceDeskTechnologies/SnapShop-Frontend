'use client';

import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '@/lib/format';

interface Point { date: string; sales: number }
export function SalesChart({ series, previous, currency }: { series: Point[]; previous: Point[]; currency: string }) {
  const format = (cents: number) => formatMoney(cents, currency);
  const data = series.map((point, index) => ({ date: point.date, current: point.sales, previous: previous[index]?.sales ?? 0 }));
  const total = series.reduce((sum, point) => sum + point.sales, 0);
  return <figure aria-label={`Sales chart, total ${format(total)}`}>
    <div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 8, left: 8, bottom: 0 }}>
      <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--color-brand-500)" stopOpacity={0.24}/><stop offset="95%" stopColor="var(--color-brand-500)" stopOpacity={0}/></linearGradient></defs>
      <CartesianGrid vertical={false} stroke="#eee9e6" strokeDasharray="3 3"/>
      <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#777', fontSize: 11 }} minTickGap={28}/>
      <YAxis tickLine={false} axisLine={false} width={54} tick={{ fill: '#777', fontSize: 11 }} tickFormatter={(value: number) => format(value)}/>
      <Tooltip formatter={(value) => format(Number(value))} contentStyle={{ borderRadius: 12, borderColor: '#eee9e6', fontSize: 12 }}/>
      <Legend wrapperStyle={{ fontSize: 12 }}/>
      <Area type="monotone" dataKey="previous" name="Previous period" stroke="#a8a29e" strokeDasharray="5 4" fill="transparent" strokeWidth={1.5} dot={false}/>
      <Area type="monotone" dataKey="current" name="This period" stroke="var(--color-brand-600)" fill="url(#salesFill)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }}/>
    </AreaChart></ResponsiveContainer></div>
  </figure>;
}
