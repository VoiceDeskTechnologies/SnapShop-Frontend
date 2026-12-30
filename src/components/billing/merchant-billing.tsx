import Link from 'next/link';
import { ReceiptText } from 'lucide-react';
import { openStoreBillingPortal } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { SettingSection, SettingsNotice } from '@/components/settings/setting-section';
import { describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/format';

interface Invoice {
  id: string;
  number: string | null;
  date: string;
  currency: string;
  total: number;
  status: string | null;
  pdf: string | null;
}

export async function MerchantBilling({ storeId, query }: { storeId: string; query?: string }) {
  const result = await api<{ connected: boolean; hasMore?: boolean; portalAvailable?: boolean; currentPeriodEnd: string | null; invoices: Invoice[] }>(
    `/stores/${storeId}/billing/stripe/invoices`,
  );
  if (!result.ok) return <SettingsNotice warning>{describeApiError(result.status, result.error)}</SettingsNotice>;
  if (!result.data.connected) return <SettingSection title="Subscription invoices">
    <div className="space-y-3 p-5 text-sm text-stone-600"><p>Invoices appear here when this store has a Stripe subscription.</p>
      <Link href="/settings/plan" className="font-semibold text-brand-700 underline">View your plan</Link>
    </div>
  </SettingSection>;

  const q = typeof query === 'string' ? query.trim().slice(0, 120) : '';
  const invoices = result.data.invoices.filter(invoice =>
    [invoice.number, invoice.date.slice(0, 10), invoice.status].some(value => value?.toLowerCase().includes(q.toLowerCase())),
  );

  return <div className="space-y-4">
    <SettingSection title="Payment method" description="Update your subscription payment method in Stripe’s billing portal."
      actions={result.data.portalAvailable ? <ActionForm action={openStoreBillingPortal} submitLabel="Manage in Stripe">{null}</ActionForm> : undefined}>
      {result.data.currentPeriodEnd && <p className="p-5 text-sm text-stone-600">Current billing period ends {new Date(result.data.currentPeriodEnd).toLocaleDateString()}.</p>}
    </SettingSection>
    <SettingSection title="Past invoices" description={result.data.hasMore ? 'Showing the latest 50 invoices.' : undefined}>
      <form className="flex flex-wrap items-end gap-2 border-b border-stone-100 p-4">
        <label className="min-w-0 flex-1 text-sm font-medium">Filter by number, date, or status
          <input type="search" name="invoice" defaultValue={q} className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2"/>
        </label>
        <button className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold">Search</button>
      </form>
      {invoices.length ? <ul className="divide-y divide-stone-100">{invoices.map(invoice => <li key={invoice.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <span className="flex items-center gap-2 font-medium"><ReceiptText size={16} aria-hidden="true"/>{invoice.number ?? 'Invoice'}</span>
        <span>{new Date(invoice.date).toLocaleDateString()}</span>
        <span className="capitalize">{invoice.status ?? 'Pending'}</span>
        <span className="font-semibold">{formatMoney(invoice.total, invoice.currency.toUpperCase())}</span>
        {invoice.pdf?.startsWith('https://') && <a href={invoice.pdf} target="_blank" rel="noreferrer" className="font-medium text-brand-700 underline">Invoice PDF</a>}
      </li>)}</ul> : <p className="p-5 text-sm text-stone-600">{q ? 'No matching invoices.' : 'Stripe has not issued an invoice for this subscription yet.'}</p>}
    </SettingSection>
  </div>;
}
