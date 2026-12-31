import type { ReactNode } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { getContext } from '@/lib/session';
import { KwikPagesLogo } from '@/components/brand/kwikpages-logo';
import { SettingsNav } from '@/components/shell/settings-nav';
import { SettingsWorkspace } from '@/components/settings/settings-workspace';
import './settings-workspace.css';

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  const { store, stores } = await getContext();
  return <SettingsWorkspace>
    <header className="border-b border-[#e7dcd2] bg-[#fffaf4]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-7">
        <div className="flex min-w-0 items-center gap-3 text-[#392b23]">
          <span aria-hidden="true"><KwikPagesLogo showWordmark={false} /></span>
          <div className="min-w-0"><p className="text-sm font-semibold">Store settings</p><p className="truncate text-xs text-stone-600">{store.name}</p></div>
        </div>
        <Link href="/dashboard" aria-label="Close settings" className="grid size-11 shrink-0 place-items-center rounded-xl text-[#674536] hover:bg-[#f6e5d9]"><X size={21} aria-hidden="true"/></Link>
      </div>
    </header>
    <div className="mx-auto grid max-w-7xl items-start gap-4 px-4 pb-28 pt-5 sm:px-7 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-8 lg:pt-8">
      <SettingsNav store={store} stores={stores}/>
      <div className="settings-content @container/settings mx-auto w-full min-w-0 max-w-4xl">{children}</div>
    </div>
  </SettingsWorkspace>;
}
