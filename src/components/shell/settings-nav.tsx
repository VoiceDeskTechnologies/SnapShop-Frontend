'use client';

import { Bell, CreditCard, FileText, Globe, Settings2, Truck, Users, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/format';

const items = [
  { href: '/settings', label: 'General', icon: Settings2 },
  { href: '/settings/payments', label: 'Payments', icon: Wallet },
  { href: '/settings/shipping', label: 'Shipping & Delivery', icon: Truck },
  { href: '/settings/taxes', label: 'Taxes', icon: CreditCard },
  { href: '/settings/checkout', label: 'Checkout', icon: CreditCard },
  { href: '/settings/domains', label: 'Domains', icon: Globe },
  { href: '/settings/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings/users', label: 'Users & Permissions', icon: Users },
  { href: '/settings/policies', label: 'Policies', icon: FileText },
];

export function SettingsNav() {
  const pathname = usePathname();
  return <nav aria-label="Settings" className="md:sticky md:top-4 md:w-56 md:shrink-0 md:self-start">
    <h2 className="mb-3 text-lg font-semibold">Settings</h2>
    <p className="mobile-swipe-hint">Swipe to explore settings</p>
    <ul className="flex gap-1 overflow-x-auto pb-2 md:max-h-[calc(100vh-8rem)] md:flex-col md:overflow-y-auto md:pb-0" aria-label="Settings sections, scroll horizontally to explore" tabIndex={0}>
      {items.map((item) => {
        const active = item.href === '/settings' ? pathname === '/settings' : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <li key={item.href}>
          <Link href={item.href} aria-current={active ? 'page' : undefined}
            className={cn('flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
              active ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}>
            <item.icon className="size-[18px] shrink-0" aria-hidden />
            {item.label}
          </Link>
        </li>;
      })}
    </ul>
  </nav>;
}
