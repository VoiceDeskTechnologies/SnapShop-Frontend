import { ArrowUpRight, Package, Plus, Store, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { siFedex, siUps, siUsps } from 'simple-icons';
import { saveShippingRate, saveShippingZone, deleteShippingDetail, deleteShippingRecord, createShippingPackage } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { SettingRow, SettingSection, SettingsBack, SettingsNotice } from '@/components/settings/setting-section';
import { Badge, Card, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { LocationsManager } from '@/components/settings/locations-manager';

type Rate = { id: string; name: string; rate_type: 'flat' | 'free' | 'price' | 'weight'; price_cents: number; min_order_cents: number|null; max_order_cents: number|null; min_weight_grams: number|null; max_weight_grams: number|null; delivery_estimate: string | null; active: boolean };
type Zone = { id: string; name: string; country_codes: string[]; regions: string[]; active: boolean; rates: Rate[] };
type ShippingData = { zones: Zone[]; packages: { id: string; name: string; package_type: string; length_mm: number; width_mm: number; height_mm: number; weight_grams: number; is_default: boolean }[]; locations: { id: string; name: string; is_default: boolean }[] };
const tabs = [['zones', 'Shipping zones'], ['methods', 'Delivery methods'], ['local', 'Local delivery'], ['pickup', 'Pickup'], ['packaging', 'Packaging'], ['locations', 'Locations']] as const;
const deliveryProviders = [['USPS','shipping_usps_enabled'],['UPS','shipping_ups_enabled'],['FedEx','shipping_fedex_enabled'],['TARA Couriers','shipping_tara_enabled'],['Knutsford Express','shipping_knutsford_enabled'],['Local delivery','shipping_local_delivery_enabled']] as const;
const packageFields = [['length','Length (mm)'],['width','Width (mm)'],['height','Height (mm)'],['weight','Empty weight (g)']] as const;
function ProviderMark({ name }: { name: string }) {
  const icon = name === 'USPS' ? siUsps : name === 'UPS' ? siUps : name === 'FedEx' ? siFedex : null;
  const image = name === 'Knutsford Express' ? '/provider-logos/knutsford.webp' : name === 'TARA Couriers' ? '/provider-logos/tara.webp' : null;
  return <span className="grid h-10 w-12 shrink-0 place-items-center rounded-lg bg-gray-50 p-1">{icon ? <svg viewBox="0 0 24 24" className="size-6" fill={`#${icon.hex}`}><path d={icon.path}/></svg> : image ? <Image src={image} alt="" width={96} height={40} className="max-h-8 max-w-10 object-contain"/> : <Truck className="size-5 text-brand-700"/>}</span>;
}

export default async function ShippingPage({ searchParams }: { searchParams: Promise<{ tab?: string; zone?: string; rate?: string }> }) {
  const { store } = await getContext(); const query = await searchParams;
  const tab = tabs.some(([key]) => key === query.tab) ? query.tab! : 'zones';
  const [res, prefs] = await Promise.all([
    api<ShippingData>(`/stores/${store.id}/shipping`),
    api<{ values: Record<string, string | boolean> }>(`/stores/${store.id}/settings/shipping`),
  ]);
  if (!res.ok) return <ErrorState message={describeApiError(res.status, res.error)} />;
  const data = res.data;
  const currency = store.currency.trim();
  const money = (cents: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(cents) / 100);
  const zone = data.zones.find(item => item.id === query.zone);
  if (query.zone && !zone) return <><SettingsBack href="/settings/shipping">Shipping &amp; delivery</SettingsBack><ErrorState message="This shipping zone is no longer available."/></>;
  if (zone) {
    const rate = zone.rates.find(item => item.id === query.rate);
    const zoneHref = '/settings/shipping?zone=' + zone.id;
    if (query.rate && !rate) return <><SettingsBack href={zoneHref}>Back to zone</SettingsBack><ErrorState message="This shipping rate is no longer available."/></>;
    return <div className="space-y-4">
      <SettingsBack href={rate ? zoneHref : '/settings/shipping'}>{rate ? zone.name : 'Shipping & delivery'}</SettingsBack>
      <PageHeader title={rate?.name ?? zone.name} description={rate ? 'Edit the rate customers see at checkout.' : 'Manage the destinations and rates for this zone.'}/>
      {rate ? <SettingSection title="Edit rate"><div className="p-5"><RateForm zoneId={zone.id} rate={rate} currency={currency}/></div></SettingSection> : <>
        <SettingSection title="Zone details"><div className="p-5"><ZoneForm zone={zone}/></div></SettingSection>
        <SettingSection title="Shipping rates" actions={<a href="#add-rate" className="text-sm font-semibold text-brand-700">Add rate</a>}>
          <div className="divide-y divide-stone-100">{zone.rates.map(item => <SettingRow key={item.id} icon={Truck} href={zoneHref + '&rate=' + item.id} title={item.name}
            description={item.delivery_estimate ?? undefined} status={<span className="text-xs font-medium">{item.rate_type === 'free' ? 'Free' : money(item.price_cents)}{!item.active && ' ? Draft'}</span>}/>)}</div>
          {!zone.rates.length && <p className="p-5 text-sm text-stone-600">Add a rate so customers in this zone can check out.</p>}
        </SettingSection>
        <div id="add-rate"><SettingSection title="Add a rate"><div className="p-5"><RateForm zoneId={zone.id} currency={currency}/></div></SettingSection></div>
      </>}
      <ActionForm action={deleteShippingDetail} submitLabel={rate ? 'Remove rate' : 'Remove zone'} confirmMessage={rate ? 'Remove this shipping rate?' : 'Remove this shipping zone and its rates?'}><input type="hidden" name="kind" value={rate ? 'rates' : 'zones'}/><input type="hidden" name="id" value={rate?.id ?? zone.id}/><input type="hidden" name="returnToZone" value={rate ? zone.id : ''}/></ActionForm>
    </div>;
  }
  if (!query.tab) {
    return (
      <div className="space-y-3.5">
        <PageHeader title="Shipping & delivery" description="Manage where you ship, what customers pay, and how you pack orders." />
        <SettingSection title="Shipping" description="Set the destinations and rates customers can choose at checkout.">
          <div className="divide-y divide-gray-100">
            <SettingRow icon={Package} title="Shipping zones and rates" description={data.zones.length === 1 ? '1 shipping zone' : `${data.zones.length} shipping zones`} href="/settings/shipping?tab=zones" />
            <SettingRow icon={Truck} title="Delivery providers" href="/settings/shipping?tab=methods" />
          </div>
        </SettingSection>
        <SettingSection title="Local delivery" description="Manage preferences for delivering orders to nearby customers.">
          <SettingRow icon={Truck} title="Local delivery preferences" href="/settings/shipping?tab=local" />
        </SettingSection>
        <SettingSection title="Local pickup" description="Review store locations and pickup preferences.">
          <SettingRow icon={Store} title="Pickup locations" href="/settings/shipping?tab=pickup" />
        </SettingSection>
        <SettingSection title="Packages" description="Manage your saved package dimensions and weights.">
          <SettingRow icon={Package} title="Saved packages" description={data.packages.find(item => item.is_default)?.name} href="/settings/shipping?tab=packaging" />
        </SettingSection>
        <SettingSection title="Fulfillment">
          <div className="divide-y divide-gray-100">
            <SettingRow icon={Store} title="Store locations" href="/settings/shipping?tab=locations" />
            <SettingRow icon={Truck} title="Shipping preferences" href="/settings/shipping-configuration" />
          </div>
        </SettingSection>
      </div>
    );
  }
  const values = prefs.ok ? prefs.data.values : {};
  return <div className="space-y-4">
    <SettingsBack href="/settings/shipping">Shipping overview</SettingsBack>
    <PageHeader title="Shipping & delivery" description="Set delivery areas, rates, pickup locations, and package details." />
    <nav className="flex flex-wrap items-center gap-1 border-b border-gray-200">{tabs.map(([key, label]) => <a key={key} href={`/settings/shipping?tab=${key}`} className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${tab === key ? 'border-brand-500 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{label}</a>)}<Link href="/settings/shipping-configuration" className="ml-auto inline-flex items-center gap-1 px-3 py-3 text-sm font-semibold text-brand-700">Shipping preferences <ArrowUpRight className="size-4"/></Link></nav>
    {tab === 'zones' && <>
      <SettingSection title="Shipping zones" description="Rates from active zones are offered at checkout when the delivery address and order qualify."
        actions={<a href="#new-zone" className="inline-flex items-center gap-2 rounded-xl bg-[#f7dbc9] px-3 py-2 text-sm font-semibold text-[#633621]"><Plus size={16}/>Add zone</a>}>
        <div className="divide-y divide-stone-100">{data.zones.map(item => <SettingRow icon={Truck} key={item.id} href={'/settings/shipping?zone=' + item.id}
          title={item.name} description={(item.country_codes.join(', ') || 'No destinations') + ' ? ' + item.rates.length + ' rates'}
          status={<Badge value={item.active ? 'active' : 'draft'}/>}/>)}</div>
        {!data.zones.length && <p className="p-5 text-sm text-stone-600">Add your first shipping zone to set rates for customer addresses.</p>}
      </SettingSection>
      <div id="new-zone"><SettingSection title="Create a shipping zone"><div className="p-5"><ZoneForm/></div></SettingSection></div>
      <SettingsNotice>Carrier integrations, local delivery, and pickup have separate setup requirements. Use shipping zones to configure rates for checkout.</SettingsNotice>
    </>}
    {tab === 'pickup' && <Card><div className="flex items-start gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Store className="size-5"/></span><div><h2 className="font-semibold">Pickup locations</h2><p className="mt-1 text-sm text-gray-500">Existing store locations that may support customer pickup.</p></div></div><div className="mt-5 divide-y divide-gray-100">{data.locations.length ? data.locations.map(l => <div key={l.id} className="flex justify-between py-3 text-sm"><span className="font-medium">{l.name}</span><span className="text-gray-500">{l.is_default ? 'Default location' : 'Store location'} · Pickup availability is not configured</span></div>) : <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">Add a location before configuring pickup.</p>}</div><p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Customer pickup scheduling and checkout selection have not been implemented, so pickup is not offered to shoppers yet.</p><Link className="mt-4 inline-flex text-sm font-semibold text-brand-700" href="/settings/shipping-configuration">Manage pickup preferences</Link></Card>}
    {tab === 'local' && <Card><div className="flex items-start gap-3"><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Truck className="size-5"/></span><div><h2 className="font-semibold">Local delivery</h2><p className="mt-1 text-sm text-gray-500">Local delivery preferences and service areas.</p></div></div><div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm leading-5 text-amber-900">Local delivery areas, fees, minimums, and scheduling are not connected to checkout yet. You can save delivery preferences, but KwikPages will not offer local delivery to customers.</div><Link className="mt-4 inline-flex rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold" href="/settings/shipping-configuration">Manage delivery preferences</Link></Card>}
    {tab === 'methods' && <Card><h2 className="font-semibold">Delivery providers</h2><p className="mt-1 text-sm text-gray-500">Saved setup preferences from Shipping settings. A selected provider is not a live courier connection.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{deliveryProviders.map(([name,key])=><div key={key} className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-xl border border-gray-200 p-4 sm:flex"><ProviderMark name={name}/><span className="min-w-0 text-sm font-semibold sm:flex-1">{name}</span><span className="col-start-2 sm:ml-auto"><Badge value={values[key] === true || values[key] === 'true' ? 'pending' : 'draft'}/></span></div>)}</div><p className="mt-4 text-xs text-gray-500">Connect each courier account and service API before displaying live rates or booking shipments.</p><Link href="/settings/shipping-configuration" className="mt-4 inline-flex text-sm font-semibold text-brand-700">Configure delivery provider preferences</Link></Card>}
    {tab === 'packaging' && <><Card><div className="mb-4 flex items-center gap-3"><Package className="size-5 text-brand-700"/><div><h2 className="font-semibold">Packages</h2><p className="text-sm text-gray-500">Saved package dimensions for future shipping calculations.</p></div></div>{data.packages.length ? <div className="divide-y divide-gray-100">{data.packages.map(p=><div key={p.id} className="flex items-center justify-between py-3"><div><p className="font-medium">{p.name} {p.is_default && <span className="ml-2 rounded-full bg-brand-50 px-2 py-1 text-xs text-brand-700">Default</span>}</p><p className="text-sm text-gray-500">{p.length_mm} × {p.width_mm} × {p.height_mm} mm · {p.weight_grams} g</p></div><form action={deleteShippingRecord}><input type="hidden" name="kind" value="packages"/><input type="hidden" name="id" value={p.id}/><button className="text-sm text-red-600">Remove</button></form></div>)}</div> : <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500">No packages configured.</p>}</Card><Card><h2 className="mb-4 font-semibold">Add a package</h2><ActionForm action={createShippingPackage} submitLabel="Add package"><div className="grid gap-4 sm:grid-cols-2"><Field label="Package name" name="name" placeholder="Small box" required/><label className="block text-sm">Type<select name="packageType" className="mt-1 w-full rounded-lg border border-gray-300 p-2.5"><option value="box">Box</option><option value="envelope">Envelope</option><option value="soft_pack">Soft pack</option><option value="other">Other</option></select></label>{packageFields.map(([name,label])=><Field key={name} label={label} name={name} type="number" min="0" defaultValue="0" required/>)}</div><label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault"/> Use as default package</label></ActionForm></Card></>}
    {tab === 'locations' && <LocationsManager/>}
  </div>;
}
function ZoneForm({ zone }: { zone?: Zone }) {
  return <ActionForm action={saveShippingZone} submitLabel={zone ? 'Save zone' : 'Create zone'} resetOnSuccess={!zone}>
    {zone && <input type="hidden" name="id" value={zone.id}/>}
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Zone name" name="name" defaultValue={zone?.name} placeholder="Jamaica" required/>
      <Field label="Country codes" name="countryCodes" defaultValue={zone?.country_codes.join(', ')} placeholder="JM, US"/>
      <Field label="Regions or parishes" name="regions" defaultValue={zone?.regions.join(', ')} placeholder="Kingston, St. Andrew"/>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={zone?.active ?? true}/>Active zone</label>
    </div>
  </ActionForm>;
}

function RateForm({ zoneId, rate, currency }: { zoneId: string; rate?: Rate; currency: string }) {
  const amount = (value?: number | null) => value == null ? '' : Number(value) / 100;
  return <ActionForm action={saveShippingRate} submitLabel={rate ? 'Save rate' : 'Add rate'} resetOnSuccess={!rate}>
    <input type="hidden" name="zoneId" value={zoneId}/>
    {rate && <input type="hidden" name="rateId" value={rate.id}/>}
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Rate name" name="name" defaultValue={rate?.name} required/>
      <label className="block text-sm">Rate type<select name="rateType" defaultValue={rate?.rate_type ?? 'flat'} className="mt-1 w-full rounded-lg border border-gray-300 bg-white p-2.5">
        <option value="flat">Flat rate</option><option value="free">Free</option><option value="price">Order price condition</option><option value="weight">Package weight condition</option>
      </select></label>
      <Field label={'Price (' + currency + ')'} name="price" type="number" min="0" step="0.01" defaultValue={rate ? amount(rate.price_cents) : 0}/>
      <Field label="Delivery estimate" name="deliveryEstimate" defaultValue={rate?.delivery_estimate ?? ''}/>
      <Field label={'Minimum order (' + currency + ')'} name="minOrder" type="number" min="0" step="0.01" defaultValue={amount(rate?.min_order_cents)}/>
      <Field label={'Maximum order (' + currency + ')'} name="maxOrder" type="number" min="0" step="0.01" defaultValue={amount(rate?.max_order_cents)}/>
      <Field label="Minimum weight (g)" name="minWeight" type="number" min="0" defaultValue={rate?.min_weight_grams ?? ''}/>
      <Field label="Maximum weight (g)" name="maxWeight" type="number" min="0" defaultValue={rate?.max_weight_grams ?? ''}/>
    </div>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={rate?.active ?? true}/>Active rate</label>
  </ActionForm>;
}
