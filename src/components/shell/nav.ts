import {
  Bell, FileText, Globe, Settings2, Truck, Wallet, FolderOpen, Palette, Languages, Tags, Gift, Banknote, BarChart3, Bot, CreditCard, Home, LayoutGrid, Megaphone, Settings, ShoppingCart, Store, Tag, Users, CircleHelp, type LucideIcon,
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

export const SETTINGS_PAGES = [
  { href: '/settings', label: 'General', icon: Settings2 },
  { href: '/settings/plan', label: 'Plan', icon: CreditCard },
  { href: '/settings/locations', label: 'Locations', icon: Store },
  { href: '/settings/payments', label: 'Payments', icon: Wallet },
  { href: '/settings/shipping', label: 'Shipping & Delivery', icon: Truck },
  { href: '/settings/taxes', label: 'Taxes & duties', icon: CreditCard },
  { href: '/settings/checkout', label: 'Checkout', icon: CreditCard },
  { href: '/settings/domains', label: 'Domains', icon: Globe },
  { href: '/settings/notifications', label: 'Notifications', icon: Bell },
  { href: '/settings/users', label: 'Users & Permissions', icon: Users },
  { href: '/settings/policies', label: 'Policies', icon: FileText },
  { href: '/settings/files', label: 'Files', icon: FolderOpen },
  { href: '/settings/brand', label: 'Brand', icon: Palette },
  { href: '/settings/billing', label: 'Billing', icon: Banknote },
  { href: '/settings/markets', label: 'Markets', icon: Globe },
  { href: '/settings/languages', label: 'Languages', icon: Languages },
  { href: '/settings/metafields', label: 'Metafields', icon: Tags },
  { href: '/settings/gift-cards', label: 'Gift cards', icon: Gift },
];
