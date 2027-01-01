'use client';

import Link from 'next/link';
import { useCallback, useMemo, useState } from 'react';
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState, type RowSelectionState } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, CalendarDays } from 'lucide-react';
import { Badge } from '@/components/ui/ui';
import { formatDateTime, formatMoney } from '@/lib/format';
import { ActionForm } from '@/components/action-form';
import { deleteOrders } from '@/app/actions';
import { OrderActions } from '@/components/orders/order-actions';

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

function OrderCheckbox({ label, checked, partial = false, onChange }: {
  label: string; checked: boolean; partial?: boolean; onChange: (checked: boolean) => void;
}) {
  return <label className="inline-grid size-9 shrink-0 place-items-center rounded-lg hover:bg-gray-100">
    <input type="checkbox" aria-label={label} checked={checked} ref={input => { if (input) input.indeterminate = partial; }}
      onChange={event => onChange(event.target.checked)} className="size-4 accent-[#b75539]"/>
  </label>;
}

function SortButton({ label, sorted, toggle }: { label: string; sorted: false | 'asc' | 'desc'; toggle: () => void }) {
  const Icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;
  return <button type="button" onClick={toggle} className="inline-flex items-center gap-1.5 font-medium hover:text-gray-950">{label}<Icon aria-hidden="true" size={13} className="text-gray-400"/></button>;
}

export function OrdersTable({ rows, canManage, deletionAvailable = true }: { rows: OrdersTableRow[]; canManage: boolean; deletionAvailable?: boolean }) {
  const canDelete = canManage && deletionAvailable;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const clearSelection = useCallback(() => setRowSelection({}), []);
  const columns = useMemo<ColumnDef<OrdersTableRow>[]>(() => [
    ...(canDelete ? [{
      id: 'select',
      header: ({ table }) => <OrderCheckbox label="Select all orders on this page" checked={table.getIsAllPageRowsSelected()}
        partial={table.getIsSomePageRowsSelected()} onChange={table.toggleAllPageRowsSelected}/>,
      cell: ({ row }) => <OrderCheckbox label={`Select order #${row.original.order_number}`} checked={row.getIsSelected()} onChange={row.toggleSelected}/>,
      enableSorting: false,
    } satisfies ColumnDef<OrdersTableRow>] : []),
    { accessorKey: 'order_number', header: ({ column }) => <SortButton label="Order" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ row }) => <Link href={`/orders/${encodeURIComponent(row.original.id)}`} className="font-semibold text-gray-900 hover:text-brand-700 hover:underline">#{row.original.order_number}</Link> },
    { accessorKey: 'placed_at', header: ({ column }) => <SortButton label="Date" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ getValue }) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-gray-600"><CalendarDays size={14} className="text-gray-400"/>{new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(getValue<string>()))}</span> },
    { accessorKey: 'email', header: 'Customer', cell: ({ row }) => <div className="max-w-64"><p className="truncate">{row.original.email ?? 'Guest checkout'}</p>{row.original.customer_note && <p title={row.original.customer_note} className="mt-1 truncate text-xs text-gray-500">Note: {row.original.customer_note}</p>}</div> },
    { accessorKey: 'total_cents', header: ({ column }) => <SortButton label="Total" sorted={column.getIsSorted()} toggle={() => column.toggleSorting()}/>, cell: ({ row }) => <span className="whitespace-nowrap font-medium">{formatMoney(row.original.total_cents, row.original.currency.trim())}</span> },
    { accessorKey: 'payment_method', header: 'Payment method', cell: ({ getValue }) => getValue<string | null>() ?? <span className="text-gray-400">—</span> },
    { accessorKey: 'payment_status', header: 'Payment', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { accessorKey: 'fulfilment_status', header: 'Fulfillment', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { accessorKey: 'status', header: 'Order status', cell: ({ getValue }) => <Badge value={getValue<string>()}/> },
    { id: 'action', header: 'Actions', enableSorting: false, cell: ({ row }) => <OrderActions order={row.original} canManage={canManage} canDelete={canDelete}/> },
  ], [canManage, canDelete]);
  const table = useReactTable({ data: rows, columns, getRowId: row => row.id, state: { sorting, rowSelection }, onSortingChange: setSorting, onRowSelectionChange: setRowSelection, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel() });
  const selected = table.getSelectedRowModel().rows;
  const confirmation = `Delete ${selected.length} selected ${selected.length === 1 ? 'order' : 'orders'} from the Orders list? Payments and shipments are kept.`;
  return <>
    {canDelete && <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-2 md:hidden">
      <div className="flex items-center gap-1">
        <OrderCheckbox label="Select all orders on this page" checked={table.getIsAllPageRowsSelected()}
          partial={table.getIsSomePageRowsSelected()} onChange={table.toggleAllPageRowsSelected}/>
        <span className="text-sm text-gray-600">Select all on page</span>
      </div>
    </div>}
    {canDelete && selected.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f4dbd1] bg-[#fff7f3] px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-live="polite" className="text-sm font-semibold">{selected.length} selected</span>
        <button type="button" className="text-sm text-gray-700 underline-offset-4 hover:underline" onClick={clearSelection}>Clear selection</button>
      </div>
      <ActionForm action={deleteOrders} submitLabel="Delete selected" submitVariant="danger" confirmMessage={confirmation} onSuccess={clearSelection}>
        {selected.map(row => <input key={row.id} type="hidden" name="orderId" value={row.id}/>)}
      </ActionForm>
    </div>}
    <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[980px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500">{table.getHeaderGroups().map((group) => <tr key={group.id}>{group.headers.map((header) => <th key={header.id} className="px-3 py-3">{header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}</th>)}</tr>)}</thead><tbody className="divide-y divide-gray-100">{table.getRowModel().rows.map((row) => <tr key={row.id} className="hover:bg-[#fffaf7]">{row.getVisibleCells().map((cell) => <td key={cell.id} className="px-3 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>)}</tbody></table></div>
    <ul className="divide-y divide-gray-100 md:hidden">{table.getRowModel().rows.map(({ original: order, getIsSelected, toggleSelected }) => <li key={order.id} className="p-4"><div className="flex items-start justify-between gap-2"><div className="flex min-w-0 gap-1">{canDelete && <OrderCheckbox label={`Select order #${order.order_number}`} checked={getIsSelected()} onChange={toggleSelected}/>}<div><p className="font-semibold"><Link href={`/orders/${encodeURIComponent(order.id)}`} className="hover:text-brand-700 hover:underline">Order #{order.order_number}</Link></p><p className="mt-1 text-xs text-gray-500">{formatDateTime(order.placed_at)}</p></div></div><div className="flex items-center gap-2"><p className="font-semibold">{formatMoney(order.total_cents, order.currency.trim())}</p><OrderActions order={order} canManage={canManage} canDelete={canDelete}/></div></div><p className="mt-3 truncate text-sm">{order.email ?? 'Guest checkout'}</p>{order.payment_method && <p className="mt-1 text-xs text-gray-600">Payment: {order.payment_method}</p>}{order.customer_note && <p className="mt-1 line-clamp-2 text-xs text-gray-500">Note: {order.customer_note}</p>}<div className="mt-3 flex flex-wrap items-center gap-2"><Badge value={order.payment_status}/><Badge value={order.fulfilment_status}/><Badge value={order.status}/></div></li>)}</ul>
  </>;
}
