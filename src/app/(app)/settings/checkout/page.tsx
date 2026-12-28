import Link from 'next/link';
import { ArrowUpRight, Check, CircleHelp, CreditCard, ExternalLink, LockKeyhole, Mail, PackageCheck, Settings2, ShieldCheck, ShoppingBag, UserRound } from 'lucide-react';
import { saveStoreSettings } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Checkout settings' };

const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';

function Toggle({ name, label, description, checked }: { name: string; label: string; description: string; checked: boolean }) {
  const id = `checkout-${name}`;
  return <label htmlFor={id} className="flex cursor-pointer items-start gap-4 border-b border-gray-100 py-4 last:border-0 last:pb-0 first:pt-0">
    <input type="hidden" name={name} value="false" />
    <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-gray-900">{label}</span><span className="mt-1 block text-xs leading-5 text-gray-500">{description}</span></span>
    <span className="relative mt-0.5 shrink-0"><input id={id} name={name} type="checkbox" value="true" defaultChecked={checked} className="peer sr-only"/><span aria-hidden="true" className="block h-6 w-11 rounded-full bg-gray-200 transition peer-checked:bg-[#f18a68] peer-focus-visible:ring-4 peer-focus-visible:ring-[#ffd6c8] after:absolute after:left-[3px] after:top-[3px] after:size-[18px] after:rounded-full after:bg-white after:shadow-sm after:transition after:content-[''] peer-checked:after:translate-x-5"/></span>
  </label>;
}

function Preview({ storeName, contactMethod, company, marketing, logoUrl, logoWidth, background, accent }: { storeName: string; contactMethod: string; company: boolean; marketing: boolean; logoUrl?: string; logoWidth: number; background: string; accent: string }) {
  return <div className="overflow-hidden rounded-xl border border-gray-200 shadow-[0_8px_28px_rgba(35,28,25,.08)]" style={{ backgroundColor: background }}>
    <div className="border-b border-gray-100 bg-[#fffaf7] px-4 py-3"><div className="flex items-center justify-between"><span className="text-sm font-bold tracking-tight text-gray-900">{storeName}</span><span className="text-[10px] text-gray-500">Cart <span className="mx-1 text-gray-300">›</span> Information <span className="mx-1 text-gray-300">›</span> Shipping</span></div></div>
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-gray-900">Contact</h3><span className="text-[10px] text-gray-400">Order updates</span></div>
      <div className="rounded-md border border-gray-300 px-2.5 py-2"><span className="block text-[9px] text-gray-500">{contactMethod === 'phone' ? 'Phone number' : 'Email'}</span><span className="mt-0.5 block text-[11px] text-gray-400">{contactMethod === 'phone' ? '+1 (555) 000-0000' : 'name@example.com'}</span></div>
      {marketing && <div className="flex items-center gap-2 text-[10px] text-gray-600"><span className="grid size-3 place-items-center rounded-[3px] border border-gray-300 text-white"><Check size={9}/></span>Email me with news and offers</div>}
      <div className="border-t border-gray-100 pt-3"><h3 className="mb-3 text-sm font-semibold text-gray-900">Shipping address</h3><div className="space-y-2"><div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">Country/Region</div><div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">First name</div><div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">Last name</div>{company && <div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">Company (optional)</div>}<div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">Address</div><div className="rounded-md border border-gray-300 px-2.5 py-2 text-[10px] text-gray-400">City</div></div></div>
      <button type="button" style={{ backgroundColor: accent }} className="w-full rounded-md px-3 py-2.5 text-[11px] font-semibold text-white">Continue to shipping</button>
      <div className="flex items-center justify-center gap-1 text-[9px] text-gray-400"><LockKeyhole size={10}/> Secure checkout</div>
    </div>
  </div>;
}

export default async function CheckoutSettingsPage() {
  const { store } = await getContext();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const [result, storefrontResponse] = await Promise.all([
    api<{ values: Record<string, string | boolean>; updatedAt: string | null }>(`/stores/${store.id}/settings/checkout`),
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(store.slug)}`, { cache: 'no-store' }),
  ]);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;
  const values = result.data.values ?? {};
  const checked = (key: string, fallback = false) => values[key] === undefined ? fallback : values[key] === true || values[key] === 'true';
  const contactMethod = typeof values.checkout_contact_method === 'string' ? values.checkout_contact_method : 'email';
  const logoWidth = Math.min(320, Math.max(80, Number(values.checkout_logo_width) || 180));
  const storefront = storefrontResponse.ok ? await storefrontResponse.json() as { theme?: { logoImageId?: string } } : null;
  const logoUrl = storefront?.theme?.logoImageId ? `/shop/${encodeURIComponent(store.slug)}/logo-image/${encodeURIComponent(storefront.theme.logoImageId)}` : undefined;
  const background = typeof values.checkout_background_color === 'string' ? values.checkout_background_color : '#f5f5f4';
  const accent = typeof values.checkout_accent_color === 'string' ? values.checkout_accent_color : '#292929';
  const lastSaved = result.data.updatedAt;

  return <div className="mx-auto max-w-7xl space-y-5 pb-10">
    <PageHeader title="Checkout" description="Customize how customers move through checkout and provide their information." actions={<Link href={`/shop/${encodeURIComponent(store.slug)}`} target="_blank" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Preview store <ExternalLink size={14}/></Link>} />

    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3.5 shadow-sm sm:px-5">
      <div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fff0e9] text-[#c25d3e]"><ShoppingBag size={19}/></span><div className="min-w-0"><p className="truncate text-sm font-semibold text-gray-900">{store.name} · Checkout profile</p><p className="mt-0.5 text-xs text-gray-500">Storefront checkout</p></div></div>
      <div className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800"><CircleHelp size={14}/>Preferences saved</div>
    </div>

    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
      <ActionForm action={saveStoreSettings} submitLabel="Save checkout settings" resetOnSuccess={false}>
        <input type="hidden" name="section" value="checkout" />
        <div className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-100 pb-4"><div><h2 className="font-semibold text-gray-900">Checkout appearance</h2><p className="mt-1 max-w-xl text-sm leading-5 text-gray-500">One polished shipping and payment experience follows every theme. Adjust your checkout colors and logo scale here.</p></div><Link href="/online-store/editor" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#9d4429] hover:underline">Manage store logo <ArrowUpRight size={13}/></Link></div>
            <div className="mt-2"><Toggle name="checkout_show_store_logo" label="Show my store logo" description={logoUrl ? 'Use the logo published in your store header.' : 'Upload a logo in the Online Store editor, then publish your storefront to show it here.'} checked={checked('checkout_show_store_logo', true)}/></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-gray-900">Logo width <span className="font-normal text-gray-500">({logoWidth}px)</span><input name="checkout_logo_width" type="range" min="80" max="320" step="4" defaultValue={logoWidth} className="mt-3 block w-full accent-[#e87854]"/><span className="mt-1 block text-xs font-normal text-gray-500">Height adjusts automatically to preserve proportions.</span></label>
              <label className="block text-sm font-medium">Banner image URL<input name="checkout_banner_url" type="url" className={input} defaultValue={String(values.checkout_banner_url ?? '')} placeholder="https://" maxLength={2000}/></label>
              {[{ key: 'checkout_logo_position', label: 'Logo position', options: ['left', 'center'] }, { key: 'checkout_field_style', label: 'Form fields', options: ['outline', 'filled'] }, { key: 'checkout_font', label: 'Checkout font', options: ['theme', 'sans', 'serif'] }].map(field => <label key={field.key} className="block text-sm font-medium">{field.label}<select name={field.key} defaultValue={String(values[field.key] ?? field.options[0])} className={input}>{field.options.map(option => <option value={option} key={option}>{option[0]!.toUpperCase() + option.slice(1)}</option>)}</select></label>)}
              {[["checkout_background_color","Page background",background],["checkout_panel_color","Order summary background",typeof values.checkout_panel_color === 'string' ? values.checkout_panel_color : '#f1f1ef'],["checkout_accent_color","Buttons and links",accent],["checkout_text_color","Checkout text",typeof values.checkout_text_color === 'string' ? values.checkout_text_color : '#202124']].map(([name,label,color])=><label key={name} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-medium text-gray-800">{label}<input name={name} type="color" defaultValue={color} className="size-9 cursor-pointer rounded border-0 bg-transparent p-0"/></label>)}
            </div>
          </Card>

          <Card>
            <div className="flex items-start gap-3 border-b border-gray-100 pb-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-700"><UserRound size={18}/></span><div><h2 className="font-semibold text-gray-900">Customer contact method</h2><p className="mt-1 text-sm text-gray-500">Choose how customers can be contacted about their order.</p></div></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[{ value: 'email', label: 'Email', detail: 'Collect an email address for order updates.', icon: Mail }, { value: 'phone', label: 'Phone number', detail: 'Use a phone number as the preferred contact.', icon: UserRound }].map((method) => { const Icon = method.icon; return <label key={method.value} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${contactMethod === method.value ? 'border-[#f1a187] bg-[#fff8f5] ring-1 ring-[#f1a187]' : 'border-gray-200 hover:bg-gray-50'}`}><input type="radio" name="checkout_contact_method" value={method.value} defaultChecked={contactMethod === method.value} className="mt-1 size-4 accent-[#e87854]"/><Icon size={17} className="mt-0.5 shrink-0 text-gray-500"/><span><span className="block text-sm font-semibold text-gray-900">{method.label}</span><span className="mt-1 block text-xs leading-5 text-gray-500">{method.detail}</span></span></label>; })}
            </div>
            <div className="mt-4 rounded-lg bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-600">The current payment flow still requires an email address to confirm PayPal transactions.</div>
          </Card>

          <Card>
            <div className="flex items-start gap-3 border-b border-gray-100 pb-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-700"><Settings2 size={18}/></span><div><h2 className="font-semibold text-gray-900">Form options</h2><p className="mt-1 text-sm text-gray-500">Choose which additional fields and choices appear in checkout.</p></div></div>
            <div className="mt-4"><Toggle name="checkout_require_last_name" label="Require last name" description="Ask customers for both first and last name." checked={checked('checkout_require_last_name', true)}/><Toggle name="checkout_company_field" label="Company name field" description="Show an optional company field on the shipping address form." checked={checked('checkout_company_field')}/><Toggle name="checkout_require_shipping_address" label="Require a shipping address" description="Physical products need a delivery address to calculate shipping." checked={checked('checkout_require_shipping_address', true)}/><Toggle name="checkout_order_notes" label="Allow order notes" description="Let customers add a note for the merchant with their order." checked={checked('checkout_order_notes')}/><Toggle name="checkout_marketing_consent" label="Show marketing opt-in" description="Give customers a choice to receive email updates and offers." checked={checked('checkout_marketing_consent')}/><Toggle name="checkout_terms_acceptance" label="Require policy agreement" description="Ask customers to confirm they agree to your store policies." checked={checked('checkout_terms_acceptance')}/></div>
          </Card>

          <Card>
            <div className="flex items-start gap-3 border-b border-gray-100 pb-4"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-700"><PackageCheck size={18}/></span><div><h2 className="font-semibold text-gray-900">Order processing</h2><p className="mt-1 text-sm text-gray-500">Set preferences for account access and inventory handling.</p></div></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="checkout_account_requirement" value={values.checkout_account_requirement === 'disabled' ? 'disabled' : 'optional'} />
              <input type="hidden" name="checkout_inventory_reservation" value="at_payment" />
              <div className="text-sm font-medium text-gray-800">Inventory reservation<div className={`${input} mt-1.5 flex items-center justify-between bg-gray-50 text-gray-700`}><span>After payment is confirmed</span><Check size={16} className="text-emerald-600"/></div><span className="mt-1.5 block text-xs leading-5 text-gray-500">Physical stock is deducted when Stripe or PayPal confirms payment, or when you confirm a manual payment. Abandoned checkouts do not reduce inventory.</span></div>
            </div>
            <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2.5 text-xs leading-5 text-gray-600">Checkout currently supports guest orders. Customer account sign-in and account-required checkout are not available yet.</p>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3"><p className="max-w-2xl text-xs leading-5 text-emerald-900">Contact fields, shipping details, company name, marketing consent, order notes, policy acceptance, and inventory timing apply to storefront checkout. Guest checkout is supported; customer account sign-in is not available yet.</p>{lastSaved && <span className="shrink-0 text-xs text-emerald-800">Saved {new Date(lastSaved).toLocaleDateString()}</span>}</div>
        </div>
      </ActionForm>

      <aside className="space-y-4 xl:sticky xl:top-5">
        <div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-gray-900">Checkout preview</h2><p className="mt-0.5 text-xs text-gray-500">Customer view · Information step</p></div><span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-semibold text-gray-600">Preview</span></div>
        <Preview storeName={store.name} contactMethod={contactMethod} company={checked('checkout_company_field')} marketing={checked('checkout_marketing_consent')} logoUrl={checked('checkout_show_store_logo', true) ? logoUrl : undefined} logoWidth={logoWidth} background={background} accent={accent}/>
        <Card className="!p-4"><div className="flex items-start gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><ShieldCheck size={16}/></span><div><h3 className="text-sm font-semibold text-gray-900">Secure payment</h3><p className="mt-1 text-xs leading-5 text-gray-500">Customer payments are processed through your connected PayPal account.</p><Link href="/settings/payments" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9d4429] hover:underline">Payment settings <ArrowUpRight size={13}/></Link></div></div></Card>
        <Card className="!p-4"><div className="flex items-start gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#fff0e9] text-[#bd593a]"><CreditCard size={16}/></span><div><h3 className="text-sm font-semibold text-gray-900">One checkout for every theme</h3><p className="mt-1 text-xs leading-5 text-gray-500">Theme design controls your storefront. These settings control the shared shipping and payment experience.</p></div></div></Card>
      </aside>
    </div>
  </div>;
}
