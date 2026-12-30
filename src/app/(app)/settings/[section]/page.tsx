import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, CircleHelp, Clock3, Settings2 } from 'lucide-react';
import { siFedex, siPaypal, siStripe, siUps, siUsps, type SimpleIcon } from 'simple-icons';
import { MerchantBilling } from '@/components/billing/merchant-billing';
import { saveStoreSettings } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Badge, Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { SETTINGS_SECTIONS, type SettingsField } from '@/lib/settings-sections';
import { getContext } from '@/lib/session';

function SettingInput({ field, value }: { field: SettingsField; value: string | boolean | undefined }) {
  const id = `setting-${field.key}`;
  const current = value ?? field.defaultValue ?? (field.type === 'checkbox' ? false : '');
  if (field.type === 'checkbox') return <label htmlFor={id} className="flex items-start gap-3 rounded-lg border border-gray-200 p-3">
    <input type="hidden" name={field.key} value="false" />
    <input id={id} name={field.key} type="checkbox" value="true" defaultChecked={current === true || current === 'true'} className="mt-1 size-4 accent-brand-600" />
    <span><span className="block text-sm font-medium">{field.label}</span>{field.help && <span className="mt-1 block text-xs text-gray-500">{field.help}</span>}</span>
  </label>;
  if (field.type === 'textarea') return <label htmlFor={id} className="block text-sm font-medium">{field.label}
    <textarea id={id} name={field.key} defaultValue={String(current)} placeholder={field.placeholder} rows={3} maxLength={2000}
      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm font-normal" />
    {field.help && <span className="mt-1 block text-xs font-normal text-gray-500">{field.help}</span>}
  </label>;
  if (field.type === 'select') return <label htmlFor={id} className="block text-sm font-medium">{field.label}
    <select id={id} name={field.key} defaultValue={String(current)} className="mt-1 block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm font-normal">
      {(field.options ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
    {field.help && <span className="mt-1 block text-xs font-normal text-gray-500">{field.help}</span>}
  </label>;
  return <label htmlFor={id} className="block text-sm font-medium">{field.label}
    <input id={id} name={field.key} type={field.type} defaultValue={String(current)} placeholder={field.placeholder} maxLength={2000}
      className="mt-1 block w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm font-normal" />
    {field.help && <span className="mt-1 block text-xs font-normal text-gray-500">{field.help}</span>}
  </label>;
}

const PROVIDERS: Record<string, { short: string; name: string; tile: string }> = {
  snap: { short: 'S', name: 'Snap Payments', tile: 'bg-[#fff0e9] text-[#db684b]' },
  stripe: { short: 'stripe', name: 'Stripe', tile: 'bg-[#edf0ff] text-[#635bff]' },
  paypal: { short: 'P', name: 'PayPal', tile: 'bg-[#eaf5ff] text-[#0875c9]' },
  cod: { short: 'COD', name: 'Cash on delivery', tile: 'bg-[#f2f4f7] text-[#475467]' },
  usps: { short: 'USPS', name: 'USPS', tile: 'bg-[#edf5ff] text-[#164b91]' },
  ups: { short: 'UPS', name: 'UPS', tile: 'bg-[#f5eee8] text-[#56351d]' },
  fedex: { short: 'FedEx', name: 'FedEx', tile: 'bg-[#f5efff] text-[#4d148c]' },
  tara: { short: 'TARA', name: 'TARA Couriers', tile: 'bg-[#f4efff] text-[#6637a8]' },
  knutsford: { short: 'KX', name: 'Knutsford Express', tile: 'bg-[#fff0f5] text-[#b52f67]' },
  local: { short: 'LOCAL', name: 'Local delivery', tile: 'bg-[#eef8f2] text-[#24734c]' },
  pickup: { short: 'PICK UP', name: 'Store pickup', tile: 'bg-[#edf6f7] text-[#28646a]' },
};

const PROVIDER_LOGOS: Record<string, SimpleIcon> = { usps: siUsps, ups: siUps, fedex: siFedex, stripe: siStripe, paypal: siPaypal };

function providerFor(key: string) {
  if (key.includes('snap')) return PROVIDERS.snap!;
  if (key.includes('stripe')) return PROVIDERS.stripe!;
  if (key.includes('paypal')) return PROVIDERS.paypal!;
  if (key.includes('cash_on_delivery')) return PROVIDERS.cod!;
  if (key.includes('usps')) return PROVIDERS.usps!;
  if (key.includes('ups')) return PROVIDERS.ups!;
  if (key.includes('fedex')) return PROVIDERS.fedex!;
  if (key.includes('tara')) return PROVIDERS.tara!;
  if (key.includes('knutsford')) return PROVIDERS.knutsford!;
  if (key.includes('local_delivery')) return PROVIDERS.local!;
  return PROVIDERS.pickup!;
}

function ProviderCard({ field, value }: { field: SettingsField; value: string | boolean | undefined }) {
  const id = `setting-${field.key}`;
  const provider = providerFor(field.key);
  const imageSrc = field.key.includes('knutsford') ? '/provider-logos/knutsford.webp' : field.key.includes('tara') ? '/provider-logos/tara.webp' : null;
  const enabled = value === true || value === 'true';
  return <label htmlFor={id} className="group flex min-h-[96px] cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white p-3.5 transition hover:border-gray-300 hover:shadow-sm has-[:checked]:border-brand-300 has-[:checked]:bg-brand-50/40">
    <span aria-hidden="true" className={`grid ${imageSrc ? 'h-12 w-[88px] bg-white ring-1 ring-gray-200' : `size-12 ${provider.tile}`} shrink-0 place-items-center rounded-xl px-1 text-[11px] font-extrabold tracking-tight`}>
      {imageSrc ? <Image unoptimized src={imageSrc} alt="" width={160} height={56} className="max-h-9 max-w-[82px] object-contain" />
        : PROVIDER_LOGOS[providerLogoKey(field.key)] ? (() => { const logo = PROVIDER_LOGOS[providerLogoKey(field.key)]!; return <svg viewBox="0 0 24 24" className="size-7" fill={`#${logo.hex}`}><path d={logo.path} /></svg>; })() : provider.short}
    </span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-900">{provider.name}</span><span className="mt-1 block text-xs leading-4 text-gray-500">{field.help}</span></span>
    <input type="hidden" name={field.key} value="false" />
    <input id={id} name={field.key} type="checkbox" value="true" defaultChecked={enabled} className="peer sr-only" />
    <span aria-hidden="true" className="relative h-[22px] w-10 shrink-0 rounded-full bg-gray-200 transition peer-checked:bg-brand-600 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-200 after:absolute after:left-[3px] after:top-[3px] after:size-4 after:rounded-full after:bg-white after:shadow-sm after:transition after:content-[''] peer-checked:after:translate-x-[18px]" />
  </label>;
}

function providerLogoKey(key: string) {
  if (key.includes('usps')) return 'usps';
  if (key.includes('ups')) return 'ups';
  if (key.includes('fedex')) return 'fedex';
  if (key.includes('stripe')) return 'stripe';
  if (key.includes('paypal')) return 'paypal';
  return '';
}

export default async function StoreSettingsSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ invoice?: string }> }) {
  const { section: routeSection } = await params;
  const key = routeSection === 'payments-configuration' ? 'payments' : routeSection === 'shipping-configuration' ? 'shipping' : routeSection;
  const section = SETTINGS_SECTIONS[key];
  if (!section) return <ErrorState message="That settings section was not found." />;
  const { store } = await getContext();
  const result = await api<{ section: string; values: Record<string, string | boolean>; updatedAt: string | null }>(`/stores/${store.id}/settings/${key}`);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;
  const values = result.data.values ?? {};
  const savedAt = result.data.updatedAt;

  return <div className="space-y-5">
    <PageHeader title={section.title} description={section.description}
      actions={<Link href="/settings" className="text-sm font-medium text-brand-700 hover:underline">All settings</Link>} />
    {key === 'billing' && <MerchantBilling storeId={store.id} query={(await searchParams).invoice}/>}
    <Card className="!border-gray-200 !p-0">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
        <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><Settings2 className="size-5" aria-hidden="true" /></span><div><p className="text-sm font-semibold text-gray-900">{store.name}</p><p className="text-xs text-gray-500">{store.slug}</p></div></div>
        <div className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800"><CircleHelp className="size-4" aria-hidden="true" />Setup required</div>
      </div>
      <div className="flex items-start gap-3 px-5 py-4"><Clock3 className="mt-0.5 size-4 shrink-0 text-gray-400" aria-hidden="true" /><p className="text-sm leading-5 text-gray-600">{section.status}</p><span className="ml-auto hidden shrink-0 text-xs text-gray-400 sm:block">{savedAt ? `Saved ${new Date(savedAt).toLocaleDateString()}` : 'Not saved yet'}</span></div>
    </Card>
    <ActionForm action={saveStoreSettings} submitLabel="Save settings" resetOnSuccess={false}>
      <input type="hidden" name="section" value={key} />
      <div className="grid gap-4 xl:grid-cols-2">
        {section.groups.map((group) => {
          const providerOptions = group.fields.filter((field) => field.type === 'checkbox' && /^(payment_|shipping_)/.test(field.key));
          const standardFields = group.fields.filter((field) => !providerOptions.includes(field));
          const wide = providerOptions.length > 0 || group.title.includes('Knutsford');
          return <Card key={group.title} className={wide ? 'xl:col-span-2' : ''}>
            <div className="mb-4"><h2 className="font-semibold text-gray-900">{group.title}</h2><p className="mt-1 text-sm leading-5 text-gray-500">{group.description}</p></div>
            {providerOptions.length > 0 && <div className="grid gap-3 xl:grid-cols-2">{providerOptions.map((field) => <ProviderCard key={field.key} field={field} value={values[field.key]} />)}</div>}
            {standardFields.length > 0 && <div className={`${providerOptions.length ? 'mt-5 border-t border-gray-100 pt-5 ' : ''}grid gap-4 xl:grid-cols-2`}>{standardFields.map((field) => <div key={field.key} className={field.type === 'textarea' ? 'xl:col-span-2' : ''}><SettingInput field={field} value={values[field.key]} /></div>)}</div>}
          </Card>;
        })}
      </div>
    </ActionForm>
    <div className="grid gap-4 xl:grid-cols-2">
      {section.notes.map((note) => <Card key={note.title}><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{note.title}</h2><p className="mt-2 text-sm leading-6 text-gray-600">{note.body}</p></div><Badge value="info" /></div></Card>)}
    </div>
    <Card className="flex flex-wrap items-center justify-between gap-4 bg-gray-50">
      <div><h2 className="font-semibold">Related settings</h2><p className="mt-1 text-sm text-gray-600">Keep your store configuration organized across these sections.</p></div>
      <div className="flex flex-wrap gap-4 text-sm">{[
        { href: '/settings', label: 'Store details' }, { href: '/settings/locations', label: 'Locations' }, { href: '/settings/policies', label: 'Policies' },
      ].map((item) => <Link key={item.href} href={item.href} className="inline-flex items-center gap-1 text-brand-700 hover:underline">{item.label}<ArrowUpRight className="size-3.5" aria-hidden="true" /></Link>)}</div>
    </Card>
  </div>;
}
