'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/ui';
import { formatMoney } from '@/lib/format';
import { confirmManualPayment } from '@/app/actions';

export interface OrdersTableRow {
  id: string;
  order_number: number;
  email: string | null;
  customer_note: string | null;
  currency: string;
  total_cents: number;
  payment_method: string | null;
  payment_status: string;
  fulfilment_status: string;
  status: string;
  placed_at: string;
}

function SortButton({ label, sorted, toggle }: { label: string; sorted: false | 'asc' | 'desc'; toggle: () => void }) {
  const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
  return <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 font-medium hover:text-gray-950">{label}<Icon aria-hidden="true" size={13} className="text-gray-400"/></button>;
}

export function OrdersTable({ rows }: { rows: OrdersTableRow[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useMemo<ColumnDef<OrdersTableRow>[]>(() => [
    { accessorKey: 'order_number', header: ({ column }) => <SortButton label="Order" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ row }) => <Link href={`/orders/${encodeURIComponent(row.original.id)}`} className="font-semibold text-gray-900 hover:text-brand-700 hover:underline">#{row.original.order_number}</Link> },
    { accessorKey: 'placed_at', header: ({ column }) => <SortButton label="Date" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ getValue }) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-gray-600"><CalendarDays size={14} className="text-gray-400"/>{new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(getValue<string>()))}</span> },
    { accessorKey: 'email', header: 'Customer', cell: ({ row }) => <div className="max-w-64"><p className="truncate">{row.original.email ?? 'Guest checkout'}</p>{row.original.customer_note && <p title={row.original.customer_note} className="mt-1 truncate text-xs text-gray-500">Note: {row.original.customer_note}</p>}</div> },
    { accessorKey: 'total_cents', header: ({ column }) => <SortButton label="Total" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ row }) => <span className="whitespace-nowrap font-medium">{formatMoney(row.original.total_cents, row.original.currency.trim())}</span> },
    { accessorKey: 'payment_method', header: 'Payment method', cell: ({ getValue }) => getValue<string | null>() ?? <span className="text-gray-400">—</span> },
    { accessorKey: 'payment_status', header: 'Payment', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { accessorKey: 'fulfilment_status', header: 'Fulfillment', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { accessorKey: 'status', header: 'Order status', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { id: 'action', header: 'Action', enableSorting: false, cell: ({ row }) => row.original.payment_method && row.original.payment_status === 'pending' ? <form action={confirmManualPayment}><input type="hidden" name="orderId" value={row.original.id}/><button className="whitespace-nowrap rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold hover:border-emerald-300 hover:bg-emerald-50">Mark paid</button></form> : <span className="text-xs text-gray-400">—</span> },
  ], []);
  const table = useReactTable({ data: rows, columns, state: { sorting }, onSortingChange: setSorting, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });
  return <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500">{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id} className="px-3 py-3">{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody className="divide-y divide-gray-100">{table.getRowModel().rows.map((row) => <tr key={row.id} className="hover:bg-[#fffaf7]">{row.getVisibleCells().map((cell) => <td key={cell.id} className="px-3 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div>;
}
