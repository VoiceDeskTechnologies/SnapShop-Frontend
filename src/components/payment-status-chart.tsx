'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function PaymentStatusChart({ data }: { data: { status:string;count:number }[] }) {
  return <div className="h-60 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8,right: 8,left: -16,bottom: 0 }}>
    <CartesianGrid vertical={false} stroke="#eee9e6" strokeDasharray="3 3"/>
    <XAxis dataKey="status" tickLine={false} axisLine={false} tick={{fill:'#78716c',fontSize:11}} tickFormatter={(value:string)=>value.replace('_',' ')}/>
    <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{fill:'#78716c',fontSize:11}}/>
    <Tooltip contentStyle={{borderRadius:12,borderColor:'#eee9e6',fontSize:12}}/>
    <Bar dataKey="count" name="Orders" fill="#fa886f" radius={[6,6,0,0]} maxBarSize={54}/>
  </BarChart></ResponsiveContainer></div>;
}
