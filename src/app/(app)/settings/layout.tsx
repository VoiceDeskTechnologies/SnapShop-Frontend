import type { ReactNode } from 'react';
import { SettingsNav } from '@/components/shell/settings-nav';

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex max-w-7xl flex-col gap-6 xl:flex-row xl:gap-8">
    <SettingsNav />
    <div className="@container/settings min-w-0 flex-1">{children}</div>
  </div>;
}
