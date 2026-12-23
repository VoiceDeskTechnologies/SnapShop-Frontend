'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

function getBackDestination(pathname: string): { href: string; label: string } | null {
  const path = pathname.replace(/\/$/, '') || '/';
  if (path.split('/').filter(Boolean).length <= 1) return null;

  // These detail and editing screens already have a page-specific back action.
  if (/^\/themes\/[^/]+$/.test(path)
    || /^\/(products|collections)\/(new|[^/]+)$/.test(path)
    || /^\/orders\/[^/]+$/.test(path)
    || /^\/apps\/(?!installed$|categories$)[^/]+$/.test(path)
    || /^\/help-support\/[^/]+$/.test(path)
    || /^\/help-support\/forum\/[^/]+$/.test(path)
    || path === '/marketing/discounts'
    || path === '/online-store/editor'
    || path === '/online-store/code'
    || path === '/platform-checkout') return null;

  if (path.startsWith('/settings/')) return { href: '/settings', label: 'Settings' };
  if (path.startsWith('/analytics/')) return { href: '/analytics', label: 'Analytics' };
  if (path.startsWith('/online-store/')) return { href: '/online-store', label: 'Online Store' };
  if (path.startsWith('/dashboard/apps/')) return { href: '/dashboard/apps', label: 'Apps' };
  if (path.startsWith('/apps/')) {
    const parent = path === '/apps/categories' || path === '/apps/installed' ? '/apps' : path.slice(0, path.lastIndexOf('/'));
    return { href: parent || '/apps', label: parent === '/apps' ? 'App Store' : 'App details' };
  }
  if (path.startsWith('/help-support/')) return { href: '/help-support', label: 'Support' };

  const parent = path.slice(0, path.lastIndexOf('/')) || '/dashboard';
  const labels: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/products': 'Products',
    '/collections': 'Collections',
    '/orders': 'Orders',
    '/marketing': 'Marketing',
    '/content': 'Content',
    '/settings': 'Settings',
  };
  return { href: parent, label: labels[parent] ?? 'previous page' };
}

export function GlobalBackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const destination = getBackDestination(pathname);
  if (!destination) return null;

  return <div className="mb-3">
    <Link
      href={destination.href}
      onClick={(event) => {
        const referrer = document.referrer;
        const sameOriginHistory = window.history.length > 1 && referrer.startsWith(window.location.origin);
        if (sameOriginHistory) {
          event.preventDefault();
          router.back();
        }
      }}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 sm:min-h-10 sm:px-3"
      aria-label={`Go back to ${destination.label}`}
    >
      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
      <span>Back to {destination.label}</span>
    </Link>
  </div>;
}
