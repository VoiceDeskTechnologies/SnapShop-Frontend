import { getStorefrontInfoPage } from './storefront-info';
import { commerceTemplateKey } from './theme-studio';
import type { ThemeStudio } from '@snapshop/theme-contract';
import type { ThemeTemplate } from './theme-template';
import type { ProductBlockStyles, ProductMediaLayout, ProductTemplateBlock } from './product-template';
import type { StorefrontSection } from './storefront-sections';

export type PagePosition = 'before' | 'after';
export type PageLayouts = Record<string, StorefrontSection[]>;
export type PagePresentation = {
  scheme?: string;
  width?: 'narrow' | 'wide' | 'full';
  spacing?: 'compact' | 'roomy';
  alignment?: 'center';
  intro?: string;
  gallery?: 'right' | 'stacked';
  productBlocks?: ProductTemplateBlock[];
  productStyles?: ProductBlockStyles;
  productTemplate?: ThemeTemplate;
  productMedia?: ProductMediaLayout;
  cards?: 'standard' | 'editorial' | 'compact' | '3d';
};
export type PagePresentations = Record<string, PagePresentation>;
export type PageTheme = { pageLayouts?: PageLayouts; pagePresentation?: PagePresentations };

export const pageLayoutSurfaces = ['products', 'collections', 'search', 'policy', 'about', 'faq', 'shipping', 'checkout', 'missing'] as const;
type PageSurface = typeof pageLayoutSurfaces[number];

export function isPageLayoutKey(key: string) {
  return /^layout:policy:[a-z0-9-]{1,80}:(before|after)$/.test(key) || pageLayoutSurfaces.some(surface => key === pageLayoutKey(surface, 'before') || key === pageLayoutKey(surface, 'after'));
}

export function pageLayoutKey(surface: PageSurface, position: PagePosition) {
  return `layout:${surface}:${position}`;
}

export function pageLayoutForPath(path: string, studio: ThemeStudio | undefined, position: PagePosition) {
  if (path === '/cart') return commerceTemplateKey(studio, 'cart', position);
  const commerce = /^\/(products|collections)\/([^/]+)$/.exec(path);
  if (commerce) return commerceTemplateKey(studio, commerce[1] === 'products' ? 'product' : 'collection', position, commerce[2]);
  const info = getStorefrontInfoPage(path);
  const policyHandle = /^\/policies\/([a-z0-9-]{1,80})$/.exec(path)?.[1] ?? (info?.kind === 'policy' ? info.handle : undefined);
  if (policyHandle) return `layout:policy:${policyHandle}:${position}`;
  const surface = path.startsWith('/policies/') ? 'policy' : pageLayoutSurfaces.find(item => path === '/' + item) ?? 'missing';
  return pageLayoutKey(surface, position);
}

export function presentationKey(layoutKey: string) {
  return layoutKey.replace(/:(before|after)$/, '');
}
