'use client';

import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export function SharedStoreFooter({ sections, storeName, pages = [], policies = [], base, theme = 'fashion-snapshop', themeLayout, contact, appearance = defaultStorefrontAppearance }: {
  sections?: StorefrontSection[]; storeName: string; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; base: string; theme?: string; themeLayout?: string;
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  appearance?: StorefrontAppearance;
}) {
  const footer = sections?.find((section) => section.type === 'footer' && section.enabled);
  const socials = sections?.find((section) => section.type === 'socials' && section.enabled);
  if (!footer && !socials) return null;
  const menuItems: CanvasMenuItem[] = [];
  return <StorefrontCanvas sections={[socials, footer].filter((section): section is StorefrontSection => Boolean(section))} storeName={storeName} products={[]} pages={pages} policies={policies} menuItems={menuItems} contact={contact} base={base} theme={theme} themeLayout={themeLayout} appearance={appearance} />;
}
