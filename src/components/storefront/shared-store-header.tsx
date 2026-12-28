'use client';

import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export function SharedStoreHeader({ sections, sharedGroups, storeName, pages = [], menuItems = [], base, theme = 'fashion-snapshop', themeLayout, appearance = defaultStorefrontAppearance }: {
  sections?: StorefrontSection[]; sharedGroups?: boolean; storeName: string; pages?: { handle: string; title: string }[]; menuItems?: CanvasMenuItem[]; base: string; theme?: string; themeLayout?: string; appearance?: StorefrontAppearance;
}) {
  const top = sections?.filter(section => section.type === 'announcement' || section.type === 'header') ?? [];
  const fallback: StorefrontSection = { id: 'shared-header', type: 'header', enabled: true, settings: {} };
  const sharedTopSections = sharedGroups || top.some(section => section.type === 'header' && section.enabled) ? top : [...top, fallback];
  const canvas = <StorefrontCanvas embedded sections={sharedTopSections} storeName={storeName} products={[]} pages={pages} policies={[]} menuItems={menuItems} base={base} theme={theme} themeLayout={themeLayout} appearance={appearance} />;
  return sharedTopSections.some(section => section.enabled && section.type === 'header' && section.settings.sticky)
    ? <div className="ssc-shared-sticky-header">{canvas}</div>
    : canvas;
}
