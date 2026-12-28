'use client';

import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export function SharedStoreFooter({ sections, storeName, pages = [], policies = [], base, theme = 'fashion-snapshop', themeLayout, contact, appearance = defaultStorefrontAppearance }: {
  sections?: StorefrontSection[]; storeName: string; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; base: string; theme?: string; themeLayout?: string;
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  appearance?: StorefrontAppearance;
}) {
  const footer = sections?.filter(section => section.enabled && (section.type === 'footer' || section.type === 'socials')) ?? [];
  if (!footer.length) return null;
  const menuItems: CanvasMenuItem[] = [];
  return <StorefrontCanvas sections={footer} storeName={storeName} products={[]} pages={pages} policies={policies} menuItems={menuItems} contact={contact} base={base} theme={theme} themeLayout={themeLayout} appearance={appearance} />;
}
