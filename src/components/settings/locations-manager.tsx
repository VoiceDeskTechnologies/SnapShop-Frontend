import { MapPin, Plus } from 'lucide-react';
import { createLocation, saveLocation } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { SettingRow, SettingSection, SettingsBack } from '@/components/settings/setting-section';
import { Badge, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface Address { line1?: string; line2?: string; city?: string; region?: string; postalCode?: string; countryCode?: string }
interface Location { id: string; name: string; address: Address; is_default: boolean; active: boolean }

function AddressFields({ address = {} }: { address?: Address }) {
  return <div className="grid gap-3 sm:grid-cols-2">
    <Field label="Address line 1" name="line1" defaultValue={address.line1 ?? ''}/>
    <Field label="Address line 2" name="line2" defaultValue={address.line2 ?? ''}/>
    <Field label="City or town" name="city" defaultValue={address.city ?? ''}/>
    <Field label="Parish or region" name="region" defaultValue={address.region ?? ''}/>
    <Field label="Postal code" name="postalCode" defaultValue={address.postalCode ?? ''}/>
    <Field label="Country code" name="countryCode" defaultValue={address.countryCode ?? ''} placeholder="JM" minLength={2} maxLength={2} required/>
  </div>;
}

export async function LocationsManager({ locationId }: { locationId?: string }) {
  const { store } = await getContext();
  const result = await api<{ locations: Location[] }>(`/stores/${store.id}/locations`);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)}/>;
  const locations = result.data.locations;
  const location = locations.find(item => item.id === locationId);

  if (locationId) return <div className="space-y-4">
    <SettingsBack href="/settings/locations">Locations</SettingsBack>
    {location ? <>
      <PageHeader title={location.name} description={location.is_default ? 'Default fulfillment location' : 'Fulfillment location'}/>
      <SettingSection title="Location details">
        <div className="p-5"><ActionForm key={location.id} action={saveLocation} submitLabel="Save location" resetOnSuccess={false}>
          <input type="hidden" name="locationId" value={location.id}/><Field label="Location name" name="name" defaultValue={location.name} required/>
          <AddressFields address={location.address}/>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="isDefault" defaultChecked={location.is_default}/> Default location</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={location.active}/> Location active</label>
          </div>
        </ActionForm></div>
      </SettingSection>
    </> : <ErrorState message="This location is no longer available."/>}
  </div>;

  return <div className="space-y-4">
    <SettingSection title="Fulfillment locations" description="Manage where stock is stored and orders are fulfilled."
      actions={<a href="#new-location" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700"><Plus size={16}/>Add location</a>}>
      <div className="divide-y divide-stone-100">{locations.map(item => <SettingRow key={item.id} icon={MapPin}
        title={item.name} description={[item.address?.city, item.address?.region, item.address?.countryCode].filter(Boolean).join(', ')}
        href={'/settings/locations?location=' + item.id} status={<Badge value={item.is_default ? 'default' : item.active ? 'active' : 'archived'}/>}/>)}</div>
      {!locations.length && <p className="p-5 text-sm text-stone-600">Add a store or warehouse to manage inventory and fulfillment.</p>}
    </SettingSection>
    <div id="new-location"><SettingSection title="Add a location"><div className="p-5">
      <ActionForm action={createLocation} submitLabel="Add location">
        <Field label="Location name" name="name" placeholder="Main warehouse" required/><AddressFields address={{ countryCode: store.country?.trim() }}/>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isDefault"/> Default location</label>
        <input type="hidden" name="active" value="on"/>
      </ActionForm>
    </div></SettingSection></div>
  </div>;
}
