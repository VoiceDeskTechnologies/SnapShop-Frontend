'use client';

import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export function SharedStoreHeader({ sections, storeName, pages = [], menuItems = [], base, theme = 'fashion-snapshop', themeLayout, appearance = defaultStorefrontAppearance }: {
  sections?: StorefrontSection[]; storeName: string; pages?: { handle: string; title: string }[]; menuItems?: CanvasMenuItem[]; base: string; theme?: string; themeLayout?: string; appearance?: StorefrontAppearance;
}) {
  const announcement = sections?.find((section) => section.type === 'announcement');
  const header = sections?.find((section) => section.type === 'header' && section.enabled) ?? { id: 'shared-header', type: 'header' as const, enabled: true, settings: {} };
  const sharedTopSections = [announcement, header].filter((section): section is StorefrontSection => Boolean(section));
  return <StorefrontCanvas sections={sharedTopSections} storeName={storeName} products={[]} pages={pages} policies={[]} menuItems={menuItems} base={base} theme={theme} themeLayout={themeLayout} appearance={appearance} />;
}
