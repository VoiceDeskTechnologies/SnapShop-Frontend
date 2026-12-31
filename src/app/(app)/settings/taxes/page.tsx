import Link from 'next/link';
import { ArrowRight, BadgeCheck, CircleHelp, Globe2, ReceiptText, ShieldCheck, TriangleAlert } from 'lucide-react';
import { saveStoreSettings } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { TaxRegionPicker } from '@/components/settings/tax-region-picker';

export const metadata = { title: 'Taxes & duties' };

export default async function TaxesSettingsPage() {
  const { store } = await getContext();
  const result = await api<{ values: Record<string, string | boolean>; updatedAt: string | null }>(`/stores/${store.id}/settings/taxes`);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;

  const values = result.data.values ?? {};
  const enabled = values.tax_collection_enabled === true || values.tax_collection_enabled === 'true';
  const rate = typeof values.tax_rate_percent === 'string' ? values.tax_rate_percent : '';
  const countries = typeof values.tax_country_codes === 'string' ? values.tax_country_codes.split(',').map((country) => country.trim().toUpperCase()).filter(Boolean) : [];
  const ready = enabled && (countries.length > 0 || Number(rate) > 0);

  return <div className="mx-auto max-w-6xl space-y-5 pb-10">
    <PageHeader title="Taxes and duties" description="Manage the regions where you collect tax and how tax appears at checkout." actions={<Link href="/settings" className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Settings</Link>} />

    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${ready ? 'border-emerald-200 bg-emerald-50' : 'border-amber-200 bg-amber-50'}`}>
      {ready ? <BadgeCheck className="mt-0.5 size-5 shrink-0 text-emerald-700"/> : <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-700"/>}
      <div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${ready ? 'text-emerald-900' : 'text-amber-900'}`}>{ready ? `Tax collection is on · ${countries.length} ${countries.length === 1 ? 'destination' : 'destinations'}` : 'Tax collection is not fully configured'}</p><p className={`mt-1 text-sm leading-5 ${ready ? 'text-emerald-800' : 'text-amber-800'}`}>{ready ? `Checkout uses published country rates and US state/county rates for ${countries.join(', ')}.` : 'Select tax destinations and turn on collection to use their published rates.'}</p></div>
      <CircleHelp className={`mt-0.5 size-4 shrink-0 ${ready ? 'text-emerald-700' : 'text-amber-700'}`} aria-label="Tax setup status"/>
    </div>

    <ActionForm action={saveStoreSettings} submitLabel="Save tax settings" resetOnSuccess={false}>
      <input type="hidden" name="section" value="taxes" />
      <input type="hidden" name="tax_price_behavior" value={typeof values.tax_price_behavior === 'string' ? values.tax_price_behavior : 'exclusive'} />
      <div className="grid gap-5 @min-[56rem]/settings:grid-cols-[minmax(0,1.55fr)_minmax(280px,.8fr)]">
        <div className="space-y-5">
          <Card className="!p-0">
            <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4 sm:px-6"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff0e9] text-[#c45d3d]"><Globe2 size={19}/></span><div><h2 className="font-semibold text-gray-900">Tax regions</h2><p className="mt-1 text-sm text-gray-500">Choose which destinations use your store’s manual tax rate.</p></div></div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-gray-100 text-gray-700"><Globe2 size={17}/></span><div><p className="text-sm font-semibold text-gray-900">{countries.length ? countries.join(', ') : 'All countries and regions'}</p><p className="mt-0.5 text-xs text-gray-500">{countries.length ? `${countries.length} ${countries.length === 1 ? 'country' : 'countries'} selected` : 'No destination restrictions'}</p></div></div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ready ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'}`}>{ready ? 'Collecting' : 'Not collecting'}</span>
                </div>
                <div className="mt-4"><TaxRegionPicker initialRules={typeof values.tax_jurisdictions === 'string' && values.tax_jurisdictions ? values.tax_jurisdictions : JSON.stringify(Object.fromEntries(countries.map((code) => [code,{rate}])))} fallbackRate={rate}/></div>
              </div>
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 hover:bg-gray-50">
                <input type="hidden" name="tax_collection_enabled" value="false" />
                <input name="tax_collection_enabled" value="true" type="checkbox" defaultChecked={enabled} className="mt-0.5 size-4 accent-[#e87854]" />
                <span><span className="block text-sm font-semibold text-gray-900">Collect tax at checkout</span><span className="mt-1 block text-xs leading-5 text-gray-500">Use the rate below for eligible orders. Tax is calculated on the discounted subtotal plus shipping.</span></span>
              </label>
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-700"><ReceiptText size={19}/></span><div><h2 className="font-semibold text-gray-900">Fallback tax rate</h2><p className="mt-1 text-sm text-gray-500">Used only for a selected country with no rate in the public datasets below.</p></div></div>
            <div className="mt-5 grid gap-4 @min-[36rem]/settings:grid-cols-2">
              <label className="block text-sm font-medium text-gray-800">Tax rate
                <span className="relative mt-1.5 block"><input name="tax_rate_percent" type="number" min="0" max="99.999" step="0.001" defaultValue={rate} placeholder="e.g. 15" className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 pr-9 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20"/><span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span></span>
                <span className="mt-1.5 block text-xs text-gray-500">Published rates take precedence whenever available. This fallback is not used for the United States.</span>
              </label>
              <label className="block text-sm font-medium text-gray-800">Home tax region
                <input name="tax_home_region" defaultValue={typeof values.tax_home_region === 'string' ? values.tax_home_region : ''} placeholder="e.g. Jamaica" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20" />
                <span className="mt-1.5 block text-xs text-gray-500">Primary region for your tax records.</span>
              </label>
              <label className="block text-sm font-medium text-gray-800">Tax registration ID
                <input name="tax_registration_id" defaultValue={typeof values.tax_registration_id === 'string' ? values.tax_registration_id : ''} placeholder="Optional" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20" />
                <span className="mt-1.5 block text-xs text-gray-500">Stored for your reference.</span>
              </label>
              <label className="block text-sm font-medium text-gray-800">Tax advisor contact
                <input name="tax_advisor_contact" defaultValue={typeof values.tax_advisor_contact === 'string' ? values.tax_advisor_contact : ''} placeholder="Email or phone" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20" />
              </label>
            </div>
            <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-600">Product prices are treated as tax-exclusive. Public data provides standard country rates and US state plus selected county rates; city/special-district rules and product exemptions are not fully resolved.</p>
          </Card>

          <Card>
            <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gray-100 text-gray-700"><ShieldCheck size={19}/></span><div><h2 className="font-semibold text-gray-900">Duties and import taxes</h2><p className="mt-1 text-sm text-gray-500">Keep cross-border tax notes with your store configuration.</p></div></div>
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4">
              <input type="hidden" name="duties_collection_enabled" value="false" />
              <input name="duties_collection_enabled" value="true" type="checkbox" defaultChecked={values.duties_collection_enabled === true || values.duties_collection_enabled === 'true'} className="mt-0.5 size-4 accent-[#e87854]" />
              <span><span className="block text-sm font-semibold text-gray-900">Plan to collect duties</span><span className="mt-1 block text-xs leading-5 text-gray-500">This records a setup preference. Duties are not calculated or charged at checkout.</span></span>
            </label>
            <label className="mt-4 block text-sm font-medium text-gray-800">Internal tax notes<textarea name="tax_notes" defaultValue={typeof values.tax_notes === 'string' ? values.tax_notes : ''} rows={3} maxLength={2000} placeholder="Add notes for your team" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20"/></label>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card className="!p-0"><div className="border-b border-gray-100 px-5 py-4"><h2 className="font-semibold text-gray-900">Tax setup</h2><p className="mt-1 text-sm text-gray-500">Your current checkout configuration</p></div><div className="space-y-4 p-5"><div className="flex items-start justify-between gap-3"><span className="text-sm text-gray-600">Tax collection</span><span className={`text-sm font-semibold ${ready ? 'text-emerald-700' : 'text-gray-500'}`}>{ready ? 'On' : 'Off'}</span></div><div className="flex items-start justify-between gap-3"><span className="text-sm text-gray-600">Rate source</span><span className="text-right text-sm font-semibold text-gray-900">Public country / US local rates</span></div><div className="flex items-start justify-between gap-3"><span className="text-sm text-gray-600">Applies to</span><span className="max-w-36 text-right text-sm font-medium text-gray-900">{countries.length ? countries.join(', ') : 'No destinations selected'}</span></div><div className="border-t border-gray-100 pt-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500"><ShieldCheck size={14}/>Tax calculation</div><p className="mt-2 text-sm leading-5 text-gray-600">Country standard rates; US state rates plus selected county rates. City and special-district tax rules are not resolved.</p></div></div></Card>
          <Card className="bg-[#fffaf7]"><h2 className="font-semibold text-gray-900">Tax reports</h2><p className="mt-2 text-sm leading-5 text-gray-600">Tax totals are recorded with orders. Dedicated filing and tax reports are not available yet.</p><div className="mt-4 rounded-lg border border-[#f2e5de] bg-white p-3"><p className="text-xs font-medium text-gray-500">Sales taxes</p><p className="mt-1 text-sm text-gray-800">Order tax totals appear in Analytics.</p><Link href="/analytics" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#9d4429] hover:underline">View analytics <ArrowRight size={14}/></Link></div></Card>
          <Card><h2 className="font-semibold text-gray-900">Tax resources</h2><p className="mt-2 text-sm leading-5 text-gray-600">Confirm where you need to register and which rates apply before collecting tax from customers.</p><p className="mt-3 text-xs leading-5 text-gray-500">KwikPages does not determine your tax obligations. Consult a qualified tax professional or your local tax authority.</p></Card>
        </aside>
      </div>
    </ActionForm>
    {result.data.updatedAt && <p className="text-right text-xs text-gray-400">Last saved {new Date(result.data.updatedAt).toLocaleString()}</p>}
  </div>;
}
