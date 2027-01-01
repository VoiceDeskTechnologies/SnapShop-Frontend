import Link from 'next/link';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { AppIcon } from '@/components/apps/app-store-ui';
import type { EditorInstalledApp } from '@/lib/editor-apps';

const linkClass = 'inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#e8e2df] bg-white px-3 py-2 text-xs font-medium hover:bg-[#faf5f2]';

export function EditorAppsPanel({ apps, focusedSlug, showInstallConfirmation, wishlistEnabled, onWishlistChange, onEditReviews }: {
  apps?: EditorInstalledApp[];
  focusedSlug?: string;
  showInstallConfirmation?: boolean;
  wishlistEnabled: boolean;
  onWishlistChange: (enabled: boolean) => void;
  onEditReviews?: () => void;
}) {
  const focused = apps?.find(app => app.slug === focusedSlug);
  const ordered = focused ? [focused, ...(apps ?? []).filter(app => app.slug !== focusedSlug)] : apps;

  return <div className="space-y-4">
    {focused && showInstallConfirmation && <p role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-900">
      <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
      <span><strong>{focused.name} was installed.</strong> Review its setup below.</span>
    </p>}
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-sm font-semibold">Installed apps</h2>
      <Link href="/apps" className={linkClass}>App Store <ArrowUpRight size={13} /></Link>
    </div>
    {!ordered ? <p className="text-xs text-gray-600">Installed apps could not be loaded. Refresh the editor to try again.</p>
      : ordered.length === 0 && <p className="rounded-xl border border-[#e8e2df] bg-white p-4 text-xs leading-5 text-gray-600">Apps you install from the App Store will appear here.</p>}
    {ordered?.map(app => {
      const active = app.status === 'installed';
      return <article key={app.slug} aria-label={app.name} className={`rounded-xl border bg-white p-3 ${app.slug === focusedSlug ? 'border-[#e49378]' : 'border-[#e8e2df]'}`}>
        <div className="flex items-start gap-3">
          <AppIcon icon={app.icon_key} size={18} />
          <div className="min-w-0">
            <h3 className="break-words text-sm font-semibold">{app.name}</h3>
            <p className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${active ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900'}`}>{app.status.replaceAll('_', ' ')}</p>
          </div>
        </div>
        <p className="my-3 text-xs leading-5 text-gray-600">{app.short_description}</p>
        {active && app.slug === 'wishlist' && <div className="mb-3 space-y-2 rounded-lg bg-[#faf6f3] p-3">
          <label className="flex items-center justify-between gap-3 text-xs font-medium">Wishlist launcher
            <input type="checkbox" checked={wishlistEnabled} onChange={event => onWishlistChange(event.target.checked)} className="size-4 accent-[#b75539]" />
          </label>
          <p className="text-xs leading-5 text-gray-600">Publish the theme to apply launcher changes. You can also add a Wishlist block to a featured products section.</p>
        </div>}
        {active && app.slug === 'snap-reviews' && <div className="mb-3 space-y-2 rounded-lg bg-[#faf6f3] p-3">
          <p className="text-xs leading-5 text-gray-600">Place the star rating block and Customer reviews section in a product template.</p>
          {onEditReviews ? <button type="button" onClick={onEditReviews} className={linkClass}>Edit product template</button> : <Link href="/products" className={linkClass}>Manage products</Link>}
        </div>}
        <Link href={`/apps/${encodeURIComponent(app.slug)}/settings`} className={linkClass}>Open app <ArrowUpRight size={13} /></Link>
      </article>;
    })}
    <Link href="/apps/installed" className="inline-flex min-h-9 items-center text-xs font-medium text-[#a34c32] underline-offset-4 hover:underline">Manage installed apps</Link>
  </div>;
}
