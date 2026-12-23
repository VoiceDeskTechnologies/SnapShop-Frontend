import {
  Banknote, BarChart3, Bot, CreditCard, Home, LayoutGrid, Megaphone, Settings, ShoppingCart, Store, Tag, Users, CircleHelp, type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  slug: string;
  label: string;
  href: string;
  icon: LucideIcon;
  /** Whether the module is built; unbuilt modules show an honest status page. */
  implemented: boolean;
  description?: string;
}

export const NAV: NavItem[] = [
  { slug: 'home', label: 'Home', href: '/dashboard', icon: Home, implemented: true },
  { slug: 'orders', label: 'Orders', href: '/orders', icon: ShoppingCart, implemented: true },
  { slug: 'payouts', label: 'Payouts', href: '/payouts', icon: Banknote, implemented: true, description: 'Snap Payments earnings, balances and payout activity.' },
  { slug: 'products', label: 'Products', href: '/products', icon: Tag, implemented: true },
  { slug: 'customers', label: 'Customers', href: '/customers', icon: Users, implemented: true },
  { slug: 'snapbot', label: 'SnapBot AI', href: '/snapbot/workspace', icon: Bot, implemented: true, description: 'Plan your storefront and turn ideas into a customer experience.' },
  { slug: 'apps', label: 'Apps', href: '/apps', icon: LayoutGrid, implemented: true, description: 'Explore apps, manage installations and configure store tools.' },
  { slug: 'analytics', label: 'Analytics', href: '/analytics', icon: BarChart3, implemented: true, description: 'Reports based on store orders and storefront events.' },
  { slug: 'marketing', label: 'Marketing', href: '/marketing', icon: Megaphone, implemented: true, description: 'Campaign drafts and marketing audiences.' },
  { slug: 'online-store', label: 'Online Store', href: '/online-store', icon: Store, implemented: true, description: 'Your public storefront, pages, navigation and domains.' },
  { slug: 'billing-plan', label: 'Billing & Plan', href: '/billing-plan', icon: CreditCard, implemented: true, description: 'Store workspace plan and billing details.' },
  { slug: 'help-support', label: 'Help & Support', href: '/help-support', icon: CircleHelp, implemented: true, description: 'Help resources and support options.' },
];

export const SETTINGS_NAV: NavItem = {
  slug: 'settings', label: 'Settings', href: '/settings', icon: Settings, implemented: true,
  description: 'Store details, taxes, shipping, payments, staff, domains and billing.',
};
