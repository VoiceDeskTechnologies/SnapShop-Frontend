import Link from 'next/link';
import { ArrowRight, ExternalLink, Palette } from 'lucide-react';
import { saveContactSettings, saveSettings } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { CountryFlag, CountrySelect, CurrencySelect } from '@/components/forms/country-currency-fields';
import { SettingRow, SettingSection } from '@/components/settings/setting-section';
import { Badge, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { countryOptions } from '@/lib/country-currency-data';
import { getContext } from '@/lib/session';
import { getStorefrontUrl } from '@/lib/storefront-url';

export default async function SettingsPage() {
  const { store, user } = await getContext();
  const [result, workspace] = await Promise.all([
    api<{ store: { name: string; slug: string; currency: string; country: string | null; timezone: string; locale: string; status: string }; permissions: string[] }>(`/stores/${store.id}`),
    api<{ storefrontPublished: boolean }>(`/stores/${store.id}/workspace-summary`),
  ]);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;

  const { store: profile, permissions } = result.data;
  const canWrite = permissions.includes('settings:write');
  const contact = permissions.includes('settings:read')
    ? await api<{ contact: { email: string | null; phone: string | null; address: string | null; show_on_storefront: boolean } }>(`/stores/${store.id}/settings/contact`)
    : null;
  if (contact && !contact.ok && contact.status !== 403) return <ErrorState message={describeApiError(contact.status, contact.error)} />;

  const details = contact?.ok ? contact.data.contact : null;
  const country = countryOptions.find(item => item.code === profile.country);
  const currency = profile.currency.trim();
  const personalAddress = user.address
    ? [user.address.line1, user.address.line2, user.address.city, user.address.region, user.address.postal_code].filter(Boolean).join(', ')
    : '';
  const personalCountry = countryOptions.find(item => item.code === user.country?.toUpperCase());
  const storeUrl = getStorefrontUrl(profile.slug);
  const storefrontPublished = workspace.ok && workspace.data.storefrontPublished;
  const regionalFields = (
    <SettingSection title="Store defaults" description="Set the currency, time zone, and language formats used by your store.">
      <div className="settings-form-grid p-4">
        {canWrite ? <>
          <CurrencySelect name="currency" label="Main store currency" defaultValue={currency} />
          <Field label="Timezone" name="timezone" defaultValue={profile.timezone} required maxLength={100} />
          <Field label="Language and region format" name="locale" defaultValue={profile.locale} required maxLength={20} />
          <p className="settings-form-wide text-xs leading-5 text-gray-600">
            Changing the main currency updates the currency label on prices and checkout totals. Existing price amounts stay the same.
          </p>
        </> : <>
          <ReadOnly label="Main store currency" value={currency} />
          <ReadOnly label="Timezone" value={profile.timezone} />
          <ReadOnly label="Language and region format" value={profile.locale} />
        </>}
      </div>
    </SettingSection>
  );
  const storeFields = (
    <SettingSection title="Store details" description="Manage your store name and where your business operates." actions={<Badge value={profile.status} />}>
      <div className="settings-form-grid p-4">
        {canWrite ? <>
          <Field label="Store name" name="name" defaultValue={profile.name} required maxLength={120} />
          <CountrySelect name="country" label="Store country or region" defaultValue={profile.country ?? ''} />
        </> : <>
          <ReadOnly label="Store name" value={profile.name} />
          <ReadOnly label="Store country or region" value={country?.name ?? profile.country} />
        </>}
      </div>
    </SettingSection>
  );

  return (
    <div className="space-y-3.5">
      <PageHeader title="General" description="Manage your store details, business contacts, and regional defaults."
        actions={(
          <Link href={storefrontPublished ? storeUrl : '/online-store/editor'} target={storefrontPublished ? '_blank' : undefined}
            className="inline-flex min-h-9 items-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-[13px] font-semibold text-gray-800 hover:bg-gray-50">
            {storefrontPublished ? <>View store <ExternalLink size={14} aria-hidden="true" /></> : <>Preview draft <ArrowRight size={14} aria-hidden="true" /></>}
          </Link>
        )}
      />

      {canWrite ? (
        <ActionForm action={saveSettings} submitLabel="Save store details" resetOnSuccess={false}>
          {storeFields}
          {regionalFields}
        </ActionForm>
      ) : <div className="space-y-3.5">{storeFields}{regionalFields}</div>}

      <SettingSection title="Business contact information" description="Manage the contact details that customers can use to reach your store."
        actions={details && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
          {details.show_on_storefront ? 'Visible on storefront' : 'Private'}
        </span>}>
        <div className="p-4">
          {details ? canWrite ? (
            <ActionForm action={saveContactSettings} submitLabel="Save contact information" resetOnSuccess={false}>
              <div className="settings-form-grid">
                <Field label="Contact email" name="email" type="email" maxLength={254} defaultValue={details.email ?? ''} />
                <Field label="Phone number" name="phone" type="tel" maxLength={40} defaultValue={details.phone ?? ''} />
                <label className="settings-form-wide block text-sm font-medium text-gray-700">
                  Business address
                  <textarea name="address" rows={2} maxLength={500} defaultValue={details.address ?? ''}
                    placeholder="Street, city, region and postal code"
                    className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </label>
                <label className="settings-form-wide flex items-start gap-2.5 border-t border-gray-200 pt-3 text-sm">
                  <input type="checkbox" name="showOnStorefront" defaultChecked={details.show_on_storefront} className="mt-0.5 size-4 accent-[#a64d2e]" />
                  <span>
                    Show contact information on my storefront
                    <span className="mt-0.5 block text-xs text-gray-600">Your business email, phone and address can appear in the storefront footer.</span>
                  </span>
                </label>
              </div>
            </ActionForm>
          ) : (
            <div className="settings-form-grid">
              <ReadOnly label="Contact email" value={details.email} />
              <ReadOnly label="Phone number" value={details.phone} />
              <ReadOnly label="Business address" value={details.address} />
            </div>
          ) : <p className="text-sm text-gray-600">You do not have permission to view business contact information.</p>}
        </div>
      </SettingSection>

      <SettingSection title="Account holder">
        <div className="settings-form-grid p-4">
          <ReadOnly label="Name" value={user.name} />
          <ReadOnly label="Account email" value={user.email} />
          <ReadOnly label="Country" value={personalCountry?.name || user.country} flagCode={personalCountry?.code} />
          <ReadOnly label="Personal address" value={personalAddress} />
          {user.heardAboutUs && <ReadOnly label="How you heard about us" value={user.heardAboutUs === 'Other' ? user.heardAboutUsOther || 'Other' : user.heardAboutUs} />}
        </div>
      </SettingSection>

      <SettingSection title="Storefront">
        <SettingRow icon={Palette} title="Website editor" description="Edit your logo, theme, navigation, and footer." href="/online-store/editor" />
      </SettingSection>
    </div>
  );
}

function ReadOnly({ label, value, flagCode }: { label: string; value?: string | null; flagCode?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-gray-600">{label}</p>
      <p className="mt-1 flex items-center gap-2 whitespace-pre-wrap break-all text-sm text-gray-900">
        {flagCode && <CountryFlag code={flagCode} />}{value || 'Not provided'}
      </p>
    </div>
  );
}
