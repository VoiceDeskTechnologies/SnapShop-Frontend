import { AlertTriangle, ArrowLeft, ChevronRight, Info, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';

export function SettingSection({ title, description, actions, children }: {
  title: string; description?: string; actions?: ReactNode; children: ReactNode;
}) {
  return <section className="settings-section rounded-xl border bg-white">
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e9e8ed] px-4 py-3">
      <div><h2 className="text-sm font-semibold text-[#272631]">{title}</h2>{description && <p className="mt-0.5 text-[13px] text-[#575463]">{description}</p>}</div>
      {actions}
    </header>
    {children}
  </section>;
}

export function SettingRow({ icon: Icon, title, description, status, href }: {
  icon: LucideIcon; title: string; description?: string; status?: ReactNode; href?: string;
}) {
  const row = <><span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#f1eff4] text-[#61596e]"><Icon size={16} aria-hidden="true"/></span>
    <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold text-[#272631]">{title}</span>{description && <span className="mt-0.5 block break-words text-[13px] text-[#575463]">{description}</span>}</span>
    {status}{href && <ChevronRight size={17} className="shrink-0 text-stone-500" aria-hidden="true"/>}</>;
  const style = 'flex min-h-12 items-center gap-2.5 px-4 py-2.5';
  return href ? <Link href={href} className={style + ' hover:bg-[#f7f6f9]'}>{row}</Link> : <div className={style}>{row}</div>;
}

export function SettingsNotice({ warning = false, children }: { warning?: boolean; children: ReactNode }) {
  const Icon = warning ? AlertTriangle : Info;
  return <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-6 ${warning ? 'border-amber-200 bg-amber-50 text-amber-950' : 'border-stone-200 bg-stone-50 text-stone-700'}`}>
    <Icon size={17} className="mt-1 shrink-0" aria-hidden="true"/><div>{children}</div>
  </div>;
}

export function SettingsBack({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[#8e4830] hover:underline">
    <ArrowLeft size={16} aria-hidden="true"/>{children}
  </Link>;
}
