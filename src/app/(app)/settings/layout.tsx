import type { ReactNode } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { getContext } from '@/lib/session';
import { SettingsNav } from '@/components/shell/settings-nav';
import { SettingsWorkspace } from '@/components/settings/settings-workspace';
import './settings-workspace.css';

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  const { store, stores } = await getContext();
  return (
    <SettingsWorkspace>
      <div className="settings-layout">
        <header className="settings-mobile-header">
          <div className="min-w-0">
            <p className="text-sm font-semibold">Store settings</p>
            <p className="truncate text-xs text-gray-600">{store.name}</p>
          </div>
          <Link href="/dashboard" aria-label="Close settings" className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-black/5">
            <X size={20} aria-hidden="true" />
          </Link>
        </header>
        <SettingsNav store={store} stores={stores} />
        <div className="settings-content @container/settings">{children}</div>
      </div>
    </SettingsWorkspace>
  );
}
