import { Globe2, LockKeyhole } from 'lucide-react';
import { addDomain, verifyDomain } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { SettingRow, SettingSection, SettingsBack, SettingsNotice } from '@/components/settings/setting-section';
import { Badge, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

type Domain = { id: string; hostname: string; status: string; verification_token: string; is_primary?: boolean };

export default async function DomainsPage({ searchParams }: { searchParams: Promise<{ domain?: string; q?: string }> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const res = await api<{ domains: Domain[] }>(`/stores/${store.id}/domains`);
  if (!res.ok) return <ErrorState message={describeApiError(res.status, res.error)} />;
  const domains = res.data.domains;
  const selected = domains.find(domain => domain.id === query.domain);
  const primary = domains.find(domain => domain.is_primary);
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 253) : '';
  const filtered = domains.filter(domain => domain.hostname.toLowerCase().includes(q.toLowerCase()));

  if (query.domain) return <div className="space-y-4">
    <SettingsBack href="/settings/domains">Domains</SettingsBack>
    {selected ? <>
      <PageHeader title={selected.hostname} description={status(selected)} />
      {!managed(selected) && <SettingSection title="DNS ownership" description="Add this TXT record at your domain provider, then verify ownership.">
        <div className="space-y-4 p-5">
          <dl className="grid gap-1 rounded-xl bg-stone-50 p-4 text-sm sm:grid-cols-[6rem_1fr]">
            <dt className="font-medium">Type</dt><dd>TXT</dd>
            <dt className="font-medium">Name</dt><dd><code className="break-all">_snapshop-verification.{selected.hostname}</code></dd>
            <dt className="font-medium">Value</dt><dd><code className="break-all">snapshop={selected.verification_token}</code></dd>
          </dl>
          {selected.status !== 'verified' && <ActionForm action={verifyDomain} submitLabel="Verify DNS ownership"><input type="hidden" name="domainId" value={selected.id}/></ActionForm>}
        </div>
      </SettingSection>}
      <SettingSection title="Hosting and certificates">
        <SettingRow icon={LockKeyhole} title={managed(selected) ? 'Platform-managed domain' : 'Hosting setup'} description={managed(selected) ? 'This domain was created by KwikPages.' : 'Connect the domain to your hosting service and provision its TLS certificate there.'}/>
      </SettingSection>
    </> : <ErrorState message="This domain record is no longer available."/>}
  </div>;

  return <div className="space-y-4">
    <PageHeader title="Domains" description="Manage the addresses shoppers use to reach your store."
      actions={<a href="#connect-domain" className="rounded-xl bg-[#f7dbc9] px-3.5 py-2.5 text-sm font-semibold text-[#633621]">Connect existing domain</a>}/>
    {primary && <SettingSection title="Primary domain"><SettingRow icon={Globe2} title={primary.hostname} description={status(primary)} href={detail(primary)}/></SettingSection>}
    <SettingSection title="Domain records">
      <form className="space-y-2 border-b border-stone-100 p-4 sm:flex sm:items-end sm:gap-2 sm:space-y-0">
        <label className="block flex-1 text-sm font-medium">Filter domains<input type="search" name="q" defaultValue={q} className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2"/></label>
        <button className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold">Search</button>
      </form>
      <div className="divide-y divide-stone-100">{filtered.map(domain => <SettingRow key={domain.id} icon={Globe2} title={domain.hostname} description={status(domain)}
        href={detail(domain)} status={domain.is_primary ? <Badge value="primary"/> : undefined}/>)}</div>
      {!filtered.length && <p className="p-5 text-sm text-stone-600">{q ? 'No matching domains.' : 'No domain records yet.'}</p>}
    </SettingSection>
    <div id="connect-domain"><SettingSection title="Connect a domain" description="Enter a hostname you own to generate a DNS verification record.">
      <div className="p-5"><ActionForm action={addDomain} submitLabel="Add domain"><Field label="Hostname" name="hostname" placeholder="shop.example.com" required/></ActionForm></div>
    </SettingSection></div>
    <SettingsNotice>DNS ownership and hosting are separate steps. Verify ownership here, then connect routing and TLS with your hosting provider.</SettingsNotice>
  </div>;
}

function managed(domain: Domain) {
  return domain.hostname.endsWith('.snapshop.app');
}

function status(domain: Domain) {
  if (managed(domain)) return 'Managed by KwikPages';
  return domain.status === 'verified' ? 'Ownership verified' : 'DNS verification pending';
}

function detail(domain: Domain) {
  return '/settings/domains?domain=' + domain.id;
}
