import Link from 'next/link';
import { saveContactSettings, saveSettings } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Card, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { CountryFlag, CountrySelect, CurrencySelect } from '@/components/forms/country-currency-fields';
import { countryOptions } from '@/lib/country-currency-data';
import { getStorefrontUrl } from '@/lib/storefront-url';
import { ArrowRight, ArrowUpRight, Clock3, ExternalLink, Globe2, Languages, Mail, MapPin, Phone, Settings2, ShieldCheck, Store } from 'lucide-react';

export default async function SettingsPage() {
  const { store, user } = await getContext();
  const [result, workspace] = await Promise.all([
    api<{ store: { id:string; name:string; slug:string; currency:string; country:string|null; timezone:string; locale:string; status:string }; permissions: string[] }>(`/stores/${store.id}`),
    api<{ storefrontPublished: boolean }>(`/stores/${store.id}/workspace-summary`),
  ]);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;
  const canRead = result.data.permissions.includes('settings:read');
  const canWrite = result.data.permissions.includes('settings:write');
  const contact = canRead ? await api<{ contact: { email: string | null; phone: string | null; address: string | null; show_on_storefront: boolean } }>(`/stores/${store.id}/settings/contact`) : null;
  if (contact && !contact.ok && contact.status !== 403) return <ErrorState message={describeApiError(contact.status, contact.error)} />;
  const details = contact?.ok ? contact.data.contact : { email:null, phone:null, address:null, show_on_storefront:false };
  const personalAddress = user.address ? [user.address.line1,user.address.line2,user.address.city,user.address.region,user.address.postal_code].filter(Boolean).join(', ') : '';
  const personalCountry = countryOptions.find((country) => country.code === user.country?.toUpperCase());
  const storeUrl = getStorefrontUrl(result.data.store.slug);
  const filled = [result.data.store.name, result.data.store.country, result.data.store.currency, result.data.store.timezone, result.data.store.locale, details.email, details.phone, details.address].filter(Boolean).length;
  const statusLabel = result.data.store.status === 'active' ? 'Active' : result.data.store.status.replaceAll('_',' ');

  return <>
    <PageHeader title="General" description="Your store profile, business contact details and regional preferences." />
    <section className="mb-5 overflow-hidden rounded-2xl border border-[#e9e4df] bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-4 px-5 py-5 sm:px-6">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#fff0e9] text-[#b85b3d]"><Store size={25}/></span>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="truncate text-xl font-semibold tracking-tight text-gray-950">{result.data.store.name}</h2><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusLabel==='Active'?'bg-green-50 text-green-800':'bg-gray-100 text-gray-700'}`}>{statusLabel}</span></div><p className="mt-1 truncate text-sm text-gray-500">{storeUrl.replace(/^https?:\/\//, '')}</p></div>
        {workspace.ok && workspace.data.storefrontPublished
          ? <Link href={storeUrl} target="_blank" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">View store <ExternalLink size={15}/></Link>
          : <Link href="/online-store/editor" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Preview draft <ArrowRight size={15}/></Link>}
      </div>
      <div className="grid border-t border-gray-100 bg-[#fcfbfa] @min-[42rem]/settings:grid-cols-3">
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-3.5 text-sm @min-[42rem]/settings:border-r sm:border-gray-100"><Globe2 size={16} className="text-gray-400"/><span className="text-gray-500">Country</span><strong className="ml-auto inline-flex items-center gap-2 font-medium text-gray-900"><CountryFlag code={result.data.store.country}/>{countryOptions.find((country)=>country.code===result.data.store.country)?.name ?? result.data.store.country ?? 'Not set'}</strong></div>
        <div className="flex flex-wrap items-center gap-2.5 border-t border-gray-100 px-5 py-3.5 text-sm @min-[42rem]/settings:border-r @min-[42rem]/settings:border-t-0 sm:border-gray-100"><Languages size={16} className="text-gray-400"/><span className="text-gray-500">Currency</span><strong className="ml-auto font-medium text-gray-900">{result.data.store.currency.trim()}</strong></div>
        <div className="flex flex-wrap items-center gap-2.5 border-t border-gray-100 px-5 py-3.5 text-sm @min-[42rem]/settings:border-t-0"><ShieldCheck size={16} className="text-gray-400"/><span className="text-gray-500">Profile details</span><strong className="ml-auto font-medium text-gray-900">{filled} / 8 complete</strong></div>
      </div>
    </section>

    <div className="grid items-start gap-5 @min-[52rem]/settings:grid-cols-[minmax(0,1fr)_310px]">
      <div className="space-y-5">
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-4 sm:px-6"><span className="grid size-9 place-items-center rounded-lg bg-[#fff2ec] text-[#bd6045]"><Settings2 size={18}/></span><div><h2 className="font-semibold text-gray-900">Store details</h2><p className="mt-1 text-sm text-gray-500">The name and regional formats used across your admin and storefront.</p></div></div>
          <div className="p-5 sm:p-6">{canWrite ? <ActionForm action={saveSettings} submitLabel="Save store details" resetOnSuccess={false}>
            <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><Field label="Store name" name="name" defaultValue={result.data.store.name} required maxLength={120}/><p className="mt-1 text-xs text-gray-500">Shown to customers in your storefront and store communications.</p></div>
              <CountrySelect name="country" label="Store country or region" defaultValue={result.data.store.country ?? ''}/><CurrencySelect name="currency" label="Main store currency" defaultValue={result.data.store.currency.trim()}/>
              <div><Field label="Timezone" name="timezone" defaultValue={result.data.store.timezone} required maxLength={100}/><p className="mt-1 text-xs text-gray-500">Used for store activity and date displays.</p></div>
              <div><Field label="Language and region format" name="locale" defaultValue={result.data.store.locale} required maxLength={20}/><p className="mt-1 text-xs text-gray-500">Examples: en-JM, en-US.</p></div></div><p className="mt-4 rounded-lg bg-[#fff8f4] px-3 py-2.5 text-xs leading-5 text-gray-600">Changing your main currency changes how product prices and checkout totals are labelled. It does not convert existing price amounts. A currency switcher app can display converted prices to shoppers.</p>
          </ActionForm> : <div className="grid gap-4 sm:grid-cols-2"><ReadOnly label="Store name" value={result.data.store.name}/><ReadOnly label="Store country" value={countryOptions.find((country)=>country.code===result.data.store.country)?.name ?? result.data.store.country}/><ReadOnly label="Main store currency" value={result.data.store.currency.trim()}/><ReadOnly label="Timezone" value={result.data.store.timezone}/><ReadOnly label="Language and region format" value={result.data.store.locale}/><p className="text-xs text-gray-500">You do not have permission to edit store details.</p></div>}</div>
        </Card>

        <Card className="!p-0 overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-6"><div className="flex items-start gap-3"><span className="grid size-9 place-items-center rounded-lg bg-[#fff2ec] text-[#bd6045]"><MapPin size={18}/></span><div><h2 className="font-semibold text-gray-900">Business contact information</h2><p className="mt-1 text-sm text-gray-500">Contact details used in customer-facing policies and your store profile.</p></div></div><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${details.show_on_storefront?'bg-green-50 text-green-800':'bg-gray-100 text-gray-600'}`}>{details.show_on_storefront?'Visible on storefront':'Private'}</span></div>
          <div className="p-5 sm:p-6">{contact === null || (contact && !contact.ok && contact.status===403) ? <p className="text-sm text-gray-500">You do not have permission to view business contact information.</p>
            : !canWrite ? <div className="grid gap-4 sm:grid-cols-2"><ReadOnly label="Contact email" value={details.email}/><ReadOnly label="Phone" value={details.phone}/><ReadOnly label="Business address" value={details.address} wide/><p className="text-xs text-gray-500">Contact details are {details.show_on_storefront?'shown publicly on your storefront':'private'}.</p></div>
            : <ActionForm action={saveContactSettings} submitLabel="Save contact information" resetOnSuccess={false}>
              <div className="grid gap-4 sm:grid-cols-2"><div><Field label="Contact email" name="email" type="email" maxLength={254} defaultValue={details.email ?? ''}/><p className="mt-1 text-xs text-gray-500">Customers can use this address to contact your business.</p></div><div><Field label="Phone number" name="phone" type="tel" maxLength={40} defaultValue={details.phone ?? ''}/><p className="mt-1 text-xs text-gray-500">Include a country code for international customers.</p></div><label className="block text-sm font-medium text-gray-800 sm:col-span-2">Business address<textarea name="address" rows={3} maxLength={500} defaultValue={details.address ?? ''} placeholder="Street, city, region and postal code" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20"/><span className="mt-1 block text-xs font-normal text-gray-500">Used for business identification and customer support.</span></label><label className="flex items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm sm:col-span-2"><input type="checkbox" name="showOnStorefront" defaultChecked={details.show_on_storefront} className="mt-0.5 size-4 accent-[#e87854]"/><span><span className="block font-medium text-gray-800">Show contact information on my storefront</span><span className="mt-1 block text-xs leading-5 text-gray-500">When enabled, your business email, phone and address can appear in the storefront footer.</span></span></label></div>
            </ActionForm>}
          </div>
        </Card>

        <Card className="!p-0 overflow-hidden"><div className="flex items-start gap-3 px-5 py-4 sm:px-6"><span className="grid size-9 place-items-center rounded-lg bg-[#fff2ec] text-[#bd6045]"><Clock3 size={18}/></span><div><h2 className="font-semibold text-gray-900">Regional settings</h2><p className="mt-1 text-sm text-gray-500">These defaults shape how customers see dates and prices.</p></div></div><div className="grid border-t border-gray-100 sm:grid-cols-2"><div className="border-b border-gray-100 p-4 @min-[42rem]/settings:border-r sm:px-6"><p className="text-xs font-medium uppercase tracking-wide text-gray-500">Store timezone</p><p className="mt-1 font-medium text-gray-900">{result.data.store.timezone}</p><p className="mt-1 text-xs text-gray-500">Change this in Store details above.</p></div><div className="p-4 sm:px-6"><p className="text-xs font-medium uppercase tracking-wide text-gray-500">Store currency</p><p className="mt-1 font-medium text-gray-900">{result.data.store.currency.trim()}</p><Link href="/settings/payments" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#a9482b] hover:underline">Review payment settings <ArrowUpRight size={13}/></Link></div></div></Card>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-5">
        <Card className="!p-0 overflow-hidden"><div className="border-b border-gray-100 px-5 py-4"><h2 className="font-semibold text-gray-900">Store profile</h2><p className="mt-1 text-sm text-gray-500">A snapshot of your business setup</p></div><div className="space-y-4 p-5"><div><div className="mb-1 flex justify-between text-xs"><span className="text-gray-500">Profile completeness</span><span className="font-semibold text-gray-800">{Math.round(filled/8*100)}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-[#FFA07A]" style={{width:`${Math.round(filled/8*100)}%`}}/></div></div><InfoRow icon={Mail} label="Email" value={details.email || 'Add contact email'}/><InfoRow icon={Phone} label="Phone" value={details.phone || 'Add phone number'}/><InfoRow icon={MapPin} label="Address" value={details.address || 'Add business address'}/><div className="border-t border-gray-100 pt-3"><p className="text-xs text-gray-500">Store owner</p><p className="mt-1 truncate text-sm font-medium text-gray-900">{user.email || 'Current account'}</p></div></div></Card>
        <Card className="!p-0 overflow-hidden"><div className="border-b border-gray-100 px-5 py-4"><h2 className="font-semibold text-gray-900">Account holder</h2><p className="mt-1 text-sm text-gray-500">Personal details from registration</p></div><div className="space-y-4 p-5"><InfoRow icon={Store} label="Name" value={user.name||'Not provided'}/><InfoRow icon={Mail} label="Account email" value={user.email||'Not provided'}/><InfoRow icon={MapPin} label="Country" value={personalCountry?.name||user.country||'Not provided'} flagCode={personalCountry?.code}/><InfoRow icon={MapPin} label="Personal address" value={personalAddress||'Not provided'}/>{user.heardAboutUs&&<InfoRow icon={Globe2} label="How you heard about us" value={user.heardAboutUs==='Other'?(user.heardAboutUsOther||'Other'):user.heardAboutUs}/>}</div></Card>
        <Card className="!bg-[#fff8f4]"><p className="text-xs font-semibold uppercase tracking-wide text-[#a64d2e]">Storefront identity</p><h2 className="mt-2 font-semibold text-gray-900">Make it yours</h2><p className="mt-1 text-sm leading-5 text-gray-600">Update your logo, theme, navigation and footer in the Online Store editor.</p><Link href="/online-store/editor" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#a64d2e]">Open website editor <ArrowRight size={15}/></Link></Card>
      </aside>
    </div>
  </>;
}

function ReadOnly({label,value,wide=false}:{label:string;value:string|null;wide?:boolean}){return <div className={wide?'sm:col-span-2':''}><p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p><p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">{value||'Not provided'}</p></div>}
function InfoRow({icon:Icon,label,value,flagCode}:{icon:typeof Mail;label:string;value:string;flagCode?:string}){return <div className="flex items-start gap-3"><span className="mt-0.5 text-gray-400"><Icon size={15}/></span><div className="min-w-0"><p className="text-xs text-gray-500">{label}</p><p className="flex items-center gap-2 break-words text-sm text-gray-800">{flagCode&&<CountryFlag code={flagCode}/>}<span>{value}</span></p></div></div>}
