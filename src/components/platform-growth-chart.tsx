'use client';

import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function PlatformGrowthChart({ data }: { data: { date: string; merchants: number; stores: number }[] }) {
  return <div className="isolate h-72 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
    <CartesianGrid vertical={false} stroke="#eee9e6" strokeDasharray="3 3"/>
    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill:'#78716c', fontSize: 11 }} minTickGap={32}/>
    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill:'#78716c', fontSize: 11 }}/>
    <Tooltip contentStyle={{ borderRadius: 12, borderColor:'#eee9e6', fontSize: 12 }}/><Legend wrapperStyle={{ fontSize:12 }}/>
    <Line type="monotone" dataKey="merchants" name="Merchants joined" stroke="#fa886f" strokeWidth={2.5} dot={false} activeDot={{ r:4 }}/>
    <Line type="monotone" dataKey="stores" name="Active stores added" stroke="#a8a29e" strokeWidth={2} dot={false} activeDot={{ r:4 }}/>
  </LineChart></ResponsiveContainer></div>;
}
