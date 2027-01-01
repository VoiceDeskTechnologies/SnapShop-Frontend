'use client';

import { useMenuDismiss } from '@/components/ui/dropdown';
import { ProductTemplateEditor } from '@/components/products/product-template-editor';
import { isPageLayoutKey, pageLayoutForPath, presentationKey, type PagePosition, type PagePresentation, type PagePresentations } from '@/lib/storefront-page-layout';
import { isProductInspectorTarget, isProductBlockId, moveProductBlock, productTemplateBlocks, type ProductInspectorTarget } from '@/lib/product-template';
import { ProductAppearanceFields } from './product-appearance-fields';
import { PageAppearanceFields } from './page-appearance-fields';
import { resolveCommerceSlot, type ThemeStudio, type ThemeConfiguration } from '@snapshop/theme-contract';
import { ElementLibrary, DesignSwitcher } from './element-library';
import { usePreviewSize } from './use-preview-size';
import { applyLayoutStyles, copySection, savedDesigns, insertDesign, moveItem, replaceDesign, sectionDesigns, type SectionDesign } from '@/lib/section-designs';
import { ElementInspector, ElementPicker } from './element-inspector';
import { editableElements, type ElementKey } from '@/lib/storefront-elements';
import Link from 'next/link';
import { useEffect, useEffectEvent, useRef, useState, useTransition, type ReactNode } from 'react';
import { AppWindow, ArrowDown, ArrowLeft, ArrowUp, ChevronDown, Code2, Copy, Eye, EyeOff, FileText, History, LayoutTemplate, Maximize, Minimize, Monitor, MoreHorizontal, MousePointer2, Pencil, Plus, Redo2, Settings2, ShoppingCart, Smartphone, Tablet, Trash2, Undo2, X } from 'lucide-react';
import { getThemePreviewCollection, getThemePreviewProduct, getThemeEditorConfig, getThemeEditorRevisions, publishEditorDraft, restoreThemeEditorRevision, saveEditorNavigationMenu, saveStorefrontDesign, saveThemeEditorConfig, setPolicyFooterVisibility } from '@/app/actions';
import { KwikPagesLogo } from '@/components/brand/kwikpages-logo';
import { SOCIAL_PLATFORMS, SocialIcon, type PaymentBrand, type SocialPlatform } from '@/components/icons/icon-system';
import { StorefrontCanvas, type CanvasCollection, type CanvasProduct } from '@/components/storefront/storefront-canvas';
import { storefrontTagHandle } from '@/lib/storefront-catalog';
import { StorefrontMediaField } from '@/components/storefront/storefront-media-field';
import { ContractSettingFields, type EditorSetting as ContractSetting, type SettingResources } from './setting-fields';
import { storefrontColorPresets } from '@/lib/storefront-color-schemes';
import { makeMoodTilesEditable } from '@/lib/mood-tiles';
import { ThemeStudioSettings } from './theme-studio-settings';
import { defaultThemeStudio, storefrontMetafieldSources, storefrontMetafieldValues } from '@/lib/theme-studio';
import { getStorefrontInfoPage } from '@/lib/storefront-info';
import { themeSources } from '@/lib/theme-sources';
import { ColorSchemes } from './color-schemes';
import { appearanceGroups } from './appearance-schema';
import type { ThemePreviewState } from '@/app/theme-editor-preview/theme-preview';
import { diffThemeSections, previewChannel, type PreviewProductDetail } from '@/lib/theme-preview';
import dynamic from 'next/dynamic';
const PuckSectionComposer = dynamic(() => import('@/components/storefront/puck-section-composer').then((module) => module.PuckSectionComposer), { ssr: false });
import { createContentPageSections, createDefaultStorefrontSections, createFashionThemeSections, storefrontSectionCatalog, sectionZone, withSharedSections, type StorefrontBlock, type StorefrontSection, type StorefrontSectionType } from '@/lib/storefront-sections';
import { defaultStorefrontAppearance, fashionLayouts, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import type { StorefrontCartSettings } from '@/lib/storefront-cart';
import { catalogFilterKeys, type CatalogFilterKey, type CatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { themeRegistry } from '@/lib/theme-registry';

type EditorSnapshot = {
  sections: StorefrontSection[];
  changeId: number;
  studio: ThemeStudio;
  appEmbeds: ThemeConfiguration['appEmbeds'];
  layouts: Record<string, StorefrontSection[]>;
  previewPath: string | null;
  previewQuery: Record<string, string>;
  pagePresentation: PagePresentations;
  page: string | null;
  title: string;
  designValue: string;
  appearance: StorefrontAppearance;
  cart: StorefrontCartSettings;
  filters: CatalogFilterSettings;
  library: StorefrontSection[];
};
type Viewport = 'desktop' | 'tablet' | 'mobile';

function hidePreviewScrollbar(frame: HTMLIFrameElement) {
  frame.contentDocument?.documentElement.setAttribute('data-editor-hide-scrollbar', '');
}
type HeaderMenuItem = { id: string; label: string; href: string; type: 'home'|'product'|'collection'|'category'|'page'|'blog'|'article'|'external'|'custom'; children: HeaderMenuItem[] };
const fieldClass = 'mt-1 block w-full rounded-lg border border-[#d9d6d3] bg-white px-3 py-2 text-sm outline-none focus:border-[#ef8a6c] focus:ring-2 focus:ring-[#ef8a6c]/15';
const propertyFields: Partial<Record<StorefrontSectionType, { key: string; label: string; type?: string; options?: string[] }[]>> = {
  menu: [{ key: 'useMainMenu', label: 'Use store header links' }, { key: 'align', label: 'Menu alignment' }, { key: 'background', label: 'Menu background' }, { key: 'color', label: 'Link color' }],
  announcement: [{ key: 'text', label: 'Announcement text' }, { key: 'link', label: 'Link destination' }, { key: 'background', label: 'Bar color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'align', label: 'Text alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'height', label: 'Bar height (pixels)', type: 'number' }, { key: 'motion', label: 'Display', type: 'select', options: ['still', 'scroll'] }, { key: 'speed', label: 'Scroll duration (seconds)', type: 'number' }, { key: 'showOnMobile', label: 'Show on mobile', type: 'checkbox' }],
  header: [{ key: 'logoAlt', label: 'Logo description' }, { key: 'navAlignment', label: 'Desktop menu alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'mobileAlignment', label: 'Mobile logo alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'mobileMenuSide', label: 'Mobile menu opens on', type: 'select', options: ['left', 'right'] }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'sticky', label: 'Stick to top when scrolling', type: 'checkbox' }],
  hero: [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Description', type: 'textarea' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'height', label: 'Section height (pixels)', type: 'number' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'align', label: 'Text alignment', type: 'select', options: ['left', 'center'] }],
  slideshow: [{ key: 'heading', label: 'Heading' }],
  'featured-products': [{ key: 'heading', label: 'Heading' }, { key: 'count', label: 'Products to show', type: 'number' }, { key: 'columns', label: 'Desktop columns', type: 'number' }, { key: 'cardLayout', label: 'Product card style', type: 'select', options: ['standard', 'editorial', 'compact', '3d'] }, { key: 'alignment', label: 'Product text alignment', type: 'select', options: ['left', 'center', 'right'] }],
  'collection-grid': [{ key: 'heading', label: 'Heading' }, { key: 'tag', label: 'Product tag filter' }, { key: 'count', label: 'Products to show', type: 'number' }, { key: 'columns', label: 'Desktop columns', type: 'number' }, { key: 'cardLayout', label: 'Product card style', type: 'select', options: ['standard', 'editorial', 'compact', '3d'] }, { key: 'alignment', label: 'Product text alignment', type: 'select', options: ['left', 'center', 'right'] }],
  'collection-list': [{ key: 'heading', label: 'Heading' }, { key: 'count', label: 'Categories to show', type: 'number' }],
  'fashion-categories': [{ key: 'heading', label: 'Heading' }],
  'rich-text': [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'richtext' }, { key: 'align', label: 'Alignment', type: 'select', options: ['left', 'center'] }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  'image-text': [{ key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'imageAlt', label: 'Image description' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  video: [{ key: 'heading', label: 'Heading' }, { key: 'text', label: 'Description', type: 'textarea' }],
  'image-gallery': [{ key: 'heading', label: 'Heading' }],
  benefits: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One benefit per line', type: 'textarea' }],
  faq: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'Questions and answers (one per line, separated by |)', type: 'textarea' }],
  testimonials: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One customer quote per line: quote | customer name', type: 'textarea' }],
  'product-ratings': [{ key: 'rating', label: 'Average rating' }, { key: 'reviewCount', label: 'Review count', type: 'number' }, { key: 'heading', label: 'Widget heading' }, { key: 'items', label: 'Reviews, one per line: title | review | buyer label', type: 'textarea' }],
  'promotional-banner': [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  'logo-showcase': [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One name per line, or name | logo image URL', type: 'textarea' }, { key: 'motion', label: 'Display', type: 'select', options: ['scroll', 'still'] }, { key: 'speed', label: 'Marquee duration (seconds)', type: 'number' }],
  socials: [{ key: 'heading', label: 'Section heading' }, { key: 'items', label: 'One profile per line: platform | full profile URL (instagram, facebook, x, tiktok, youtube, pinterest, linkedin)', type: 'textarea' }],
  footer: [{ key: 'heading', label: 'Footer description' }, { key: 'background', label: 'Footer background color', type: 'color' }, { key: 'color', label: 'Footer text color', type: 'color' }, { key: 'policyAlignment', label: 'Policy links alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'showNewsletter', label: 'Show email signup', type: 'checkbox' }, { key: 'newsletterHeading', label: 'Email signup heading' }, { key: 'newsletterText', label: 'Email signup description', type: 'textarea' }, { key: 'newsletterAlignment', label: 'Email signup alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'paymentAlignment', label: 'Payment icons alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'poweredByAlignment', label: 'Powered by KwikPages alignment', type: 'select', options: ['left', 'center', 'right'] }],
};

type ContractBlockDefinition = { type: string; name: string; settings: ContractSetting[]; defaults?: Record<string, unknown>; limit?: { max?: number } };
function MenuLinkFields({ settings, destinations, onChange }: {
  settings: StorefrontBlock['settings'];
  destinations: { title: string; path: string }[];
  onChange: (patch: Record<string, string>) => void;
}) {
  const href = String(settings.href ?? '/');
  const [typingCustom, setTypingCustom] = useState(false);
  const custom = typingCustom || !destinations.some(item => (item.path || '/') === href);
  const input = 'mt-1 min-h-10 w-full min-w-0 rounded-md border border-gray-200 bg-white px-2 text-xs';
  return <div className="grid min-w-0 gap-2 text-xs">
    <label>Link label<input className={input} value={String(settings.label ?? '')} maxLength={100}
      onChange={event => onChange({ label: event.target.value })} /></label>
    <label>Destination<select className={input} value={custom ? '__custom' : href}
      onChange={event => {
        const manual = event.target.value === '__custom';
        setTypingCustom(manual);
        onChange({ href: manual ? '' : event.target.value });
      }}>
      {destinations.map(item => <option key={item.path} value={item.path || '/'}>{item.title}</option>)}
      <option value="__custom">Custom link</option>
    </select></label>
    {custom && <label>Custom link<input className={input} placeholder="/pages/about or https://..." value={href}
      onChange={event => onChange({ href: event.target.value })} /></label>}
  </div>;
}

export function VisualEditor({ initialLibrary = [], initialStudio = defaultThemeStudio, initialPagePresentation = {}, initialAppEmbeds = [], activeStorefrontApps = [], storeName, storeSlug, storeUrl, currency, countryCode, checkoutValues, initialPreviewPath, customCodeActive, canRemoveBranding = false, canUsePaidWidgets = false, catalogFilterSettings, initialAppearance = defaultStorefrontAppearance, design, cartSettings, initialSections, homeLayoutSaved, pageSectionLayouts, uploadedHeroImageId, uploadedLogoImageId, uploadedLogoImageAlt, initialMenuItems = [], collections = [], initialEditorVersion = 0, initialPublishedVersion, headline, description, products, pages, contentPages, policies, contact, imageUpload, logoUpload }: {
  initialLibrary?: StorefrontSection[]; initialStudio?: ThemeStudio; initialPagePresentation?: PagePresentations; initialAppEmbeds?: unknown[]; activeStorefrontApps?: string[]; storeName: string; storeSlug: string; storeUrl: string; currency: string; customCodeActive: boolean; canRemoveBranding?: boolean; canUsePaidWidgets?: boolean; design: StorefrontDesign | undefined; initialSections: StorefrontSection[] | undefined; homeLayoutSaved: boolean; pageSectionLayouts: Record<string, StorefrontSection[]>; uploadedHeroImageId?: string; uploadedLogoImageId?: string; uploadedLogoImageAlt?: string;
  initialMenuItems?: HeaderMenuItem[]; collections?: CanvasCollection[];
  countryCode?: string; checkoutValues?: Record<string, string | boolean>; initialPreviewPath?: string;
  initialEditorVersion?: number; initialPublishedVersion?: number | null;
  cartSettings: StorefrontCartSettings; catalogFilterSettings: CatalogFilterSettings; initialAppearance?: StorefrontAppearance; logoUpload?: ReactNode;
  headline: string; description: string; products: (CanvasProduct & { merchantId?: string })[]; pages: { handle: string; title: string }[]; contentPages: { handle: string; title: string; body: string; published: boolean }[]; policies: { id: string; handle: string; title: string; visible: boolean; body?: string }[]; imageUpload?: ReactNode;
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
}) {
  const [studio, setStudio] = useState(initialStudio);
  const [appEmbeds, setAppEmbeds] = useState(initialAppEmbeds as ThemeConfiguration['appEmbeds']);
  const [studioPanel, setStudioPanel] = useState<'templates' | 'metafields' | 'translations' | 'blogs'>('templates');
  const hasReviews = activeStorefrontApps.includes('snap-reviews');
  const hasWishlist = activeStorefrontApps.includes('wishlist');
  const wishlistEmbed = hasWishlist && appEmbeds.some(embed => embed.appId === 'wishlist' && embed.enabled);
  function changeStudio(value: ThemeStudio) {
    recordHistory(); setStudio(value); markAutoSaveRequested(); setNotice('Unsaved theme content');
  }
  function changeWishlistEmbed(enabled: boolean) {
    recordHistory();
    setAppEmbeds([...appEmbeds.filter(embed => embed.appId !== 'wishlist'), { id: 'wishlist', appId: 'wishlist', enabled, settings: {} }]);
    markAutoSaveRequested(); setNotice('Unsaved app embed changes');
  }
  const [policyLinks, setPolicyLinks] = useState(policies);
  const [headerMenuItems, setHeaderMenuItems] = useState<HeaderMenuItem[]>(initialMenuItems);
  const [pagePickerOpen, setPagePickerOpen] = useState(false);
  const pagePicker = useRef<HTMLDivElement>(null);
  useMenuDismiss(pagePicker, pagePickerOpen, () => setPagePickerOpen(false));
  const [pagePickerQuery, setPagePickerQuery] = useState('');
  const [contextId, setContextId] = useState('');
  const [previewLocale, setPreviewLocale] = useState('en');
  const [inspectorEnabled, setInspectorEnabled] = useState(true);
  const [fullPreview, setFullPreview] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [productSample, setProductSample] = useState<{ template: string; id: string }>();
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [pagePresentation, setPagePresentation] = useState(initialPagePresentation);
  const [previewQuery, setPreviewQuery] = useState<Record<string, string>>({});
  const [sections, setSections] = useState<StorefrontSection[]>(() => (initialSections ?? createDefaultStorefrontSections(headline, description)).map(makeMoodTilesEditable));
  const [sectionsByPage, setSectionsByPage] = useState<Record<string, StorefrontSection[]>>(() => ({ ...pageSectionLayouts, __home: initialSections ?? createDefaultStorefrontSections(headline, description) }));
  const [currentPageHandle, setCurrentPageHandle] = useState<string | null>(null);
  const commerceSlot = currentPageHandle ? resolveCommerceSlot(currentPageHandle) : undefined;
  const [currentPageTitle, setCurrentPageTitle] = useState('Homepage');
  const [currentUploadedHeroId, setCurrentUploadedHeroId] = useState(uploadedHeroImageId ?? null);
  const [history, setHistory] = useState<EditorSnapshot[]>([]);
  const [future, setFuture] = useState<EditorSnapshot[]>([]);
  const [, setHasEditedSections] = useState(false);
  const [selectedId, setSectionId] = useState<string | null>(sections.find((item) => item.type === 'announcement')?.id ?? sections.find((item) => item.type === 'hero')?.id ?? sections[0]?.id ?? null);
  const [element, setElement] = useState<ElementKey>();
  const [selectedProduct, setSelectedProduct] = useState<ProductInspectorTarget>();
  const [selectedBlockId, setSelectedBlockId] = useState<string>();
  const [blockPickerOpen, setBlockPickerOpen] = useState(false);
  const [blockQuery, setBlockQuery] = useState('');
  const [styleDevice, setStyleDevice] = useState<Viewport>('desktop');
  const previewRef = useRef<HTMLDivElement>(null);
  function setSelectedId(id: string | null) {
    setSectionId(id);
    setSelectedProduct(undefined);
    setElement(undefined);
    setSelectedBlockId(undefined);
  }
  function inspectElement(key?: ElementKey) {
    const width = previewIframeRef.current?.clientWidth || window.innerWidth;
    setStyleDevice(width <= 760 ? 'mobile' : width <= 1024 ? 'tablet' : 'desktop');
    setElement(key);
  }
  const [panel, setPanel] = useState<'sections' | 'add' | 'theme' | 'pages' | 'apps' | 'settings' | 'cart' | 'filters' | 'history' | 'studio'>('sections');
  const [puckOpen, setPuckOpen] = useState(false);
  const [catalogFilters, setCatalogFilters] = useState<CatalogFilterSettings>(catalogFilterSettings);
  const [revisions, setRevisions] = useState<{ id: string; revision_number: number; revision_type: 'draft'|'published'|'restored'; description: string; created_at: string }[]>([]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [viewport, setViewport] = usePreviewSize(previewRef, toolsOpen);
  const [library, setLibrary] = useState(initialLibrary);
  function changeLibrary(next: StorefrontSection[]) {
    recordHistory(); setLibrary(next);
    setSaved(false);
    markAutoSaveRequested();
    setNotice('Unsaved library changes');
  }
  const [dragging, setDragging] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(homeLayoutSaved);
  const [autoSaveRequested, setAutoSaveRequested] = useState(false);
  const editGeneration = useRef(0);
  const activeChange = useRef(0);
  const savedChange = useRef(homeLayoutSaved ? 0 : -1);
  const previewIframeRef = useRef<HTMLIFrameElement>(null);
  const sentPreview = useRef<ThemePreviewState | null>(null);
  const [publishedVersion, setPublishedVersion] = useState(initialPublishedVersion);
  const revision = useRef(initialEditorVersion);
  const [editorVersion, setEditorVersion] = useState(initialEditorVersion);
  const [designValue, setDesignValue] = useState<string>(design?.theme === 'fashion-snapshop' ? `fashion-snapshop:${design.layout}` : 'fashion-snapshop:bold-streetwear');
  const [designDirty, setDesignDirty] = useState(design?.theme !== 'fashion-snapshop');
  const [cartDraft, setCartDraft] = useState<StorefrontCartSettings>(cartSettings);
  const [appearance, setAppearance] = useState<StorefrontAppearance>(() => ({
    ...defaultStorefrontAppearance,
    ...initialAppearance,
    headerBorder: initialAppearance.headerBorder ?? defaultStorefrontAppearance.headerBorder,
    showSearch: initialAppearance.showSearch ?? defaultStorefrontAppearance.showSearch,
    showBag: initialAppearance.showBag ?? defaultStorefrontAppearance.showBag,
    showAccount: initialAppearance.showAccount ?? defaultStorefrontAppearance.showAccount,
  }));
  const [notice, setNotice] = useState(initialSections ? '' : 'New layout — save draft');
  const [brandingPrompt, setBrandingPrompt] = useState(false);
  const [paidWidgetPrompt, setPaidWidgetPrompt] = useState(false);
  const selected = sections.find((section) => section.id === selectedId) ?? null;

  function markAutoSaveRequested(restoredChange?: number) {
    editGeneration.current += 1;
    activeChange.current = restoredChange ?? editGeneration.current;
    const dirty = activeChange.current !== savedChange.current;
    setSaved(!dirty);
    setAutoSaveRequested(dirty);
  }
  function changeCartSetting<K extends keyof StorefrontCartSettings>(key: K, value: StorefrontCartSettings[K]) {
    recordHistory(); setCartDraft((current) => ({ ...current, [key]: value })); setSaved(false); markAutoSaveRequested(); setNotice('Unsaved cart settings');
  }
  function changeCatalogFilters(next: CatalogFilterSettings) {
    recordHistory(); setCatalogFilters(next); setSaved(false); markAutoSaveRequested(); setNotice('Unsaved catalog filter settings');
  }
  function changeAppearance<K extends keyof StorefrontAppearance>(key: K, value: StorefrontAppearance[K]) {
    recordHistory(); setAppearance((current) => ({ ...current, [key]: value })); setSaved(false); markAutoSaveRequested(); setNotice('Unsaved theme appearance');
  }
  function togglePolicyLink(policy: (typeof policyLinks)[number]) {
    startTransition(async () => {
      const result = await setPolicyFooterVisibility(policy.id, !policy.visible);
      if (!result.ok) { setNotice(result.error ?? 'Could not update footer link.'); return; }
      setPolicyLinks((items) => items.map((item) => item.id === policy.id ? { ...item, visible: !item.visible } : item));
      setNotice('Footer policy links saved');
    });
  }

  /* eslint-disable react-hooks/set-state-in-effect -- Synchronize persisted upload props into the editor model. */
  useEffect(() => {
    const nextId = uploadedHeroImageId ?? null;
    if (nextId === currentUploadedHeroId) return;
    setCurrentUploadedHeroId(nextId);
    const imageUrl = nextId ? `/online-store/editor/media/${encodeURIComponent(nextId)}` : '';
    const refresh = (items: StorefrontSection[]) => items.map((section) => {
      if (section.type !== 'hero') return section;
      const currentUrl = section.settings.imageUrl;
      if (!currentUrl || (typeof currentUrl === 'string' && (currentUrl.startsWith('/online-store/editor/hero-image/') || currentUrl.startsWith('/online-store/editor/media/')))) return { ...section, settings: { ...section.settings, imageUrl } };
      return section;
    });
    setSections((items) => refresh(items));
    setSectionsByPage((items) => Object.fromEntries(Object.entries(items).map(([key, value]) => [key, refresh(value)])));
    setSaved(false); markAutoSaveRequested(); setNotice(nextId ? 'New image added. Save page layouts to include it.' : 'Image removed. Save page layouts to apply the change.');
  }, [uploadedHeroImageId, currentUploadedHeroId, currentPageHandle]);

  useEffect(() => {
    const imageUrl = uploadedLogoImageId ? `/online-store/editor/media/${encodeURIComponent(uploadedLogoImageId)}` : '';
    const refresh = (items: StorefrontSection[]) => items.map((section) => section.type === 'header'
      ? { ...section, settings: { ...section.settings, logoUrl: imageUrl, ...(uploadedLogoImageAlt ? { logoAlt: uploadedLogoImageAlt } : {}) } }
      : section);
    setSections((items) => refresh(items));
    setSectionsByPage((items) => Object.fromEntries(Object.entries(items).map(([key, value]) => [key, refresh(value)])));
  }, [uploadedLogoImageId, uploadedLogoImageAlt]);
  /* eslint-enable react-hooks/set-state-in-effect */

  function changePagePresentation(key: string, value: PagePresentation) {
    recordHistory();
    setPagePresentation(current => ({ ...current, [key]: value }));
    setSaved(false); markAutoSaveRequested(); setNotice('Unsaved changes');
  }
  function snapshot(): EditorSnapshot {
    return { sections, changeId: activeChange.current, studio, appEmbeds, layouts: sectionsByPage, previewPath, previewQuery, pagePresentation, page: currentPageHandle, title: currentPageTitle, designValue, appearance, cart: cartDraft, filters: catalogFilters, library };
  }
  function recordHistory() {
    const entry = snapshot();
    setHistory(items => [...items, entry]);
    setFuture([]);
  }
  function update(next: StorefrontSection[]) {
    if (next === sections) return;
    recordHistory();
    setSections(next.map(makeMoodTilesEditable));
    setHasEditedSections(true); setSaved(false); markAutoSaveRequested(); setNotice('Unsaved changes');
  }
  function applySnapshot(next: EditorSnapshot) {
    setSections(next.sections);
    setSectionsByPage(next.layouts);
    setCurrentPageHandle(next.page);
    setCurrentPageTitle(next.title);
    setPreviewPath(next.previewPath);
    setPreviewQuery(next.previewQuery);
    setPagePresentation(next.pagePresentation);
    setDesignValue(next.designValue);
    setAppearance(next.appearance);
    setCartDraft(next.cart);
    setCatalogFilters(next.filters);
    setLibrary(next.library);
    setStudio(next.studio);
    setAppEmbeds(next.appEmbeds);
    markAutoSaveRequested(next.changeId);
    setNotice(next.changeId === savedChange.current ? 'Draft saved' : 'Unsaved changes');
  }
  function undo() {
    const previous = history.at(-1);
    if (!previous) return;
    const current = snapshot();
    setFuture(items => [...items, current]); setHistory(history.slice(0, -1));
    applySnapshot(previous);
  }
  function redo() {
    const next = future.at(-1);
    if (!next) return;
    const current = snapshot();
    setHistory(items => [...items, current]); setFuture(future.slice(0, -1));
    applySnapshot(next);
  }
  function changeSetting(key: string, value: string | number | boolean) {
    if (selected?.type === 'footer' && key === 'showPoweredBy' && value === false && !canRemoveBranding) { setBrandingPrompt(true); return; }
    update(sections.map((section) => section.id === selectedId ? { ...section, settings: { ...section.settings, [key]: value } } : section));
  }
  function changeFooterSocial(platform: SocialPlatform, url: string) {
    const entries = new Map<string, string>();
    for (const line of String(selected?.settings.socialProfiles ?? '').split('\n')) {
      const separator = line.indexOf('|');
      if (separator < 0) continue;
      const key = line.slice(0, separator).trim().toLowerCase();
      if (key && key !== platform) entries.set(key, line.slice(separator + 1).trim());
    }
    if (url.trim()) entries.set(platform, url.trim());
    changeSetting('socialProfiles', [...entries].map(([key, value]) => `${key} | ${value}`).join('\n'));
  }
  function footerSocialUrl(platform: SocialPlatform) {
    const line = String(selected?.settings.socialProfiles ?? '').split('\n').find((entry) => entry.slice(0, entry.indexOf('|')).trim().toLowerCase() === platform);
    return line && line.includes('|') ? line.slice(line.indexOf('|') + 1).trim() : '';
  }
  function toggleFooterPayment(brand: PaymentBrand, enabled: boolean) {
    const selectedBrands = String(selected?.settings.paymentBrands ?? '').split(',').map((item) => item.trim()).filter(Boolean);
    const next = enabled ? [...new Set([...selectedBrands, brand])] : selectedBrands.filter((item) => item !== brand);
    changeSetting('paymentBrands', next.join(','));
  }
  const selectedManifest = themeRegistry[0];
  const activeSectionTypes = new Set([...(selectedManifest?.sections ?? storefrontSectionCatalog.map((item) => item.type)), 'socials']);
  const checkoutPage = previewPath === '/shipping' || previewPath === '/checkout';
  const compatibleDesigns = sectionDesigns.filter(item => activeSectionTypes.has(item.type)
    && (!checkoutPage || (item.type !== 'header' && item.type !== 'footer'))
    && (commerceSlot ? commerceSlot.allowed.includes(item.type) : item.templates.includes(currentPageHandle ? 'page' : 'home')));
  const availableDesigns = [...compatibleDesigns, ...savedDesigns(library, compatibleDesigns)];
  function addDesign(design: SectionDesign, position: number, shared = false) {
    if (!availableDesigns.some(item => item.id === design.id)) return;
    if (design.type === 'product-ratings' && !canUsePaidWidgets) { setPaidWidgetPrompt(true); return; }
    const id = design.type + '-' + crypto.randomUUID();
    const localAnnouncement = design.type === 'announcement' && Boolean(currentPageHandle) && !shared;
    const zone = localAnnouncement ? 'template' : sectionZone(design.type);
    const firstTemplate = sections.filter(item => sectionZone(item) === 'header').length;
    const firstFooter = sections.filter(item => sectionZone(item) !== 'footer').length;
    const [start, end] = zone === 'header' ? [0, firstTemplate] : zone === 'footer' ? [firstFooter, sections.length] : [firstTemplate, firstFooter];
    const next = insertDesign(sections, design, Math.min(end, Math.max(start, position)), id);
    if (next === sections) { setNotice('Choose a valid position on a page with fewer than 30 sections.'); return; }
    update(localAnnouncement ? next.map(section => section.id === id ? { ...section, settings: { ...section.settings, sectionZone: 'template' } } : section) : next); setSelectedId(id); setPanel('sections');
  }
  function openAnnouncementSettings() {
    const announcement = sections.find(section => section.type === 'announcement' && sectionZone(section) === 'header');
    if (announcement) { setSelectedId(announcement.id); setPanel('sections'); return; }
    const design = availableDesigns.find(item => item.type === 'announcement');
    if (design) addDesign(design, 0, true);
  }
  function moveSection(index: number, delta: number) {
    const destination = index + delta; if (destination < 0 || destination >= sections.length || sectionZone(sections[index]!) !== sectionZone(sections[destination]!)) return;
    const next = [...sections]; [next[index], next[destination]] = [next[destination]!, next[index]!]; update(next);
  }
  function moveDrop(targetId: string) {
    if (!dragging || dragging === targetId) return;
    const next = [...sections]; const from = next.findIndex((item) => item.id === dragging); const to = next.findIndex((item) => item.id === targetId);
    if (from < 0 || to < 0 || sectionZone(next[from]!) !== sectionZone(next[to]!)) return;
    const [item] = next.splice(from, 1); next.splice(to, 0, item!); update(next); setDragging(null);
  }
  function duplicateSection(section: StorefrontSection) {
    if (sections.length >= 30) { setNotice('A page can contain up to 30 sections. Remove one to duplicate this section.'); return; }
    const copy = copySection(section, section.type + '-' + crypto.randomUUID());
    const index = sections.findIndex((item) => item.id === section.id); const next = [...sections]; next.splice(index + 1, 0, copy);
    update(next); setSelectedId(copy.id);
  }
  async function save() {
    const saveGeneration = editGeneration.current;
    const changeAtSave = activeChange.current;
    setNotice('Saving…');
    const before = await getThemeEditorConfig();
    if (!before.ok || before.data.version !== revision.current) {
      setAutoSaveRequested(false);
      setNotice(before.ok ? 'Another session changed this draft. Reload before saving.' : 'Could not verify your draft. Retry saving.');
      return false;
    }
    // Initial theme installation must complete before it can own a revision.
    if (before.data.theme.slug !== 'fashion-snapshop') {
      const formData = new FormData();
      formData.set('design', designValue);
      const themeResult = await saveStorefrontDesign({}, formData);
      if (themeResult.error) { setNotice(themeResult.error); return false; }
    }
    const currentConfigResult = before.data.theme.slug === 'fashion-snapshop' ? before : await getThemeEditorConfig();
    if (!currentConfigResult.ok || !currentConfigResult.data.config) { setNotice('Could not load the installed theme configuration. Reload the editor and try again.'); return false; }
    const currentConfig = currentConfigResult.data.config;
    const currentVersion = before.data.theme.slug === currentConfigResult.data.theme.slug ? revision.current : 0;
    const activeThemeId = 'fashion-snapshop';
    const templates = { ...currentConfig.templates };
    const layouts = { ...sectionsByPage, [currentPageHandle ?? '__home']: sections };
    for (const [handle, layout] of Object.entries(layouts)) {
      const slot = resolveCommerceSlot(handle);
      const key = slot?.key ?? (isPageLayoutKey(handle) || /^(blog|article):/.test(handle) || handle === 'password' ? handle : handle === '__home' ? 'home' : 'page:' + handle);
      const name = slot?.name ?? (handle === '__home' ? 'Home page' : contentPages.find(page => page.handle === handle)?.title ?? handle);
      templates[key] = { name, sections: layout.filter(section => sectionZone(section) === 'template') };
    }
    const config = { contractVersion: currentConfig.contractVersion, themeId: currentConfigResult.data.theme.slug, themeVersion: currentConfigResult.data.theme.version, settings: { ...currentConfig.settings, headline, description, design: { theme: activeThemeId, layout: designValue.split(':')[1] }, appearance, cartSettings: cartDraft, catalogFilters, themeStudio: studio, pagePresentation, editorSettingsVersion: 1 }, templates, sectionGroups: { ...currentConfig.sectionGroups, header: { sections: sections.filter(section => sectionZone(section) === 'header') }, footer: { sections: sections.filter(section => sectionZone(section) === 'footer') }, merchantLibrary: { sections: library } }, appEmbeds, sourceVersion: currentVersion, metadata: currentConfig.metadata };
    const result = await saveThemeEditorConfig(config, currentVersion);
    if (!result.ok) { if (editGeneration.current === saveGeneration) setAutoSaveRequested(false); setNotice(result.error); return false; }
    revision.current = result.version;
    savedChange.current = changeAtSave;
    setEditorVersion(result.version);
    if (editGeneration.current !== saveGeneration) {
      const dirty = activeChange.current !== changeAtSave;
      setSaved(!dirty);
      setAutoSaveRequested(dirty);
      setNotice(dirty ? 'Newer changes are waiting to save' : 'Draft saved');
      return false;
    }
    setSaved(true); setDesignDirty(false); setSectionsByPage((current) => ({ ...current, [currentPageHandle ?? '__home']: sections })); setAutoSaveRequested(false); setNotice('Draft saved');
    return true;
  }
  const autoSave = useEffectEvent(() => startTransition(async () => { await save(); }));
  useEffect(() => {
    if (!autoSaveRequested || isPending) return;
    const timeout = window.setTimeout(() => autoSave(), 1800);
    return () => window.clearTimeout(timeout);
  }, [autoSaveRequested, isPending, previewPath, sections, cartDraft, catalogFilters, appearance, pagePresentation, designValue, currentPageHandle, library, studio, appEmbeds]);
  function saveDraft() { startTransition(async () => { await save(); }); }
  const saveFromShortcut = useEffectEvent(() => { if (!saved && !isPending) saveDraft(); });
  const undoFromShortcut = useEffectEvent(undo);
  const redoFromShortcut = useEffectEvent(redo);
  useEffect(() => {
    const handleEditorShortcut = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setFullPreview(false); setShortcutsOpen(false); setBlockPickerOpen(false); }
      const modifier = event.metaKey || event.ctrlKey;
      if (!modifier || event.altKey) return;
      const target = event.target;
      const typing = target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const key = event.key.toLowerCase();
      if (key === 's') { event.preventDefault(); saveFromShortcut(); return; }
      if (typing) return;
      if (key === 'z' && event.shiftKey) { event.preventDefault(); redoFromShortcut(); }
      else if (key === 'z') { event.preventDefault(); undoFromShortcut(); }
      else if (key === 'y') { event.preventDefault(); redoFromShortcut(); }
    };
    window.addEventListener('keydown', handleEditorShortcut);
    return () => window.removeEventListener('keydown', handleEditorShortcut);
  }, []);
  function changeDesign(nextValue: string) {
    if (currentPageHandle !== null) { setNotice('Switch to the homepage before changing the Pretty N’ Pink layout.'); return; }
    if (designValue === nextValue) return;
    const layout = fashionLayouts.find(item => 'fashion-snapshop:' + item.value === nextValue);
    if (!layout) return;
    const preset = createFashionThemeSections(headline, description, layout.value);
    update(applyLayoutStyles(sections, preset));
    setDesignValue(nextValue);
    setDesignDirty(true);
    setNotice('Layout updated. Your content and section order are preserved.');
  }
  function publish() {
    startTransition(async () => {
      if (!saved && !(await save())) return;
      setNotice('Publishing…');
      const result = await publishEditorDraft(revision.current);
      if ('version' in result && typeof result.version === 'number') {
        revision.current = result.version;
        setEditorVersion(result.version);
        setPublishedVersion(result.version);
      }
      setNotice(result.success ?? result.error ?? 'Could not publish the storefront.');
    });
  }
  function openHistory() {
    setPanel('history'); setSelectedId(null);
    startTransition(async () => setRevisions(await getThemeEditorRevisions()));
  }
  function restoreRevision(revisionId: string) {
    if (!saved || !window.confirm('Restore this version? The current saved draft will remain in version history.')) return;
    startTransition(async () => {
      const result = await restoreThemeEditorRevision(revisionId);
      if (!result.ok) { setNotice(result.error); return; }
      setNotice(`Restored as draft version ${result.version}`);
      window.location.reload();
    });
  }
  function selectPage(page: { handle: string; title: string } | null) {
    if (page?.handle === currentPageHandle || (!page && currentPageHandle === null)) { setCurrentPageTitle(page?.title ?? 'Homepage'); setPreviewPath(null); setPanel('sections'); setToolsOpen(false); setNotice(''); return sections; }
    setSectionsByPage((current) => ({ ...current, [currentPageHandle ?? '__home']: sections }));
    const slot = page ? resolveCommerceSlot(page.handle) : undefined;
    const special = page && (/^(blog|article):/.test(page.handle) || page.handle === 'password' || isPageLayoutKey(page.handle));
    const fallbackKey = slot?.templateId ? slot.type + ':' + slot.position : '';
    const target = page && (slot || special) ? sectionsByPage[page.handle] ?? (sectionsByPage[fallbackKey] ?? []).map(section => copySection(section, section.type + '-' + crypto.randomUUID())) : page ? sectionsByPage[page.handle] ?? createContentPageSections(page.title, contentPages.find((item) => item.handle === page.handle)?.body ?? '')
      : sectionsByPage.__home ?? initialSections ?? createDefaultStorefrontSections(headline, description);
    const nextSections = withSharedSections(target, sections);
    setToolsOpen(false); setPreviewPath(null); setSections(nextSections.map(makeMoodTilesEditable)); setCurrentPageHandle(page?.handle ?? null); setCurrentPageTitle(page?.title ?? 'Homepage');
    setSelectedId(target.find((item) => item.type === 'hero')?.id ?? target[0]?.id ?? null);
    setNotice(''); setPanel('sections');
    return nextSections;
  }
  function previewStorePage(path: string, title: string, query = '') {
    const slot = resolveCommerceSlot(path);
    if (slot) {
      const nativePath = slot.type === 'cart' ? '/cart'
        : slot.type === 'product' ? products[0] && '/products/' + products[0].id
        : collections[0] && '/collections/' + collections[0].handle;
      selectPage({ handle: path, title });
      if (nativePath) {
        setPreviewPath(nativePath);
        setPreviewQuery({});
        setSelectedId(null);
      }
      setPagePickerOpen(false);
      return;
    }
    if (/^(blog|article):/.test(path) || path === 'password') { selectPage({ handle: path, title }); setPagePickerOpen(false); return; }
    if (path === '') { selectPage(null); setPagePickerOpen(false); return; }
    const info = getStorefrontInfoPage(path);
    const contentPage = contentPages.find(page => path === `/pages/${page.handle}` || (info?.kind === 'page' && info.handle === page.handle && page.published));
    if (contentPage) { selectPage(contentPage); setPagePickerOpen(false); return; }
    const keepPosition = path === previewPath && currentPageHandle === pageLayoutForPath(path, studio, 'after');
    selectPage({ handle: pageLayoutForPath(path, studio, keepPosition ? 'after' : 'before'), title });
    setPreviewPath(path);
    setSelectedId(null);
    setPreviewQuery(Object.fromEntries(new URLSearchParams(query.slice(0, 2048))));
    setPagePickerOpen(false);
  }
  function currentLayoutKey(position: PagePosition) {
    if (commerceSlot && (previewPath || commerceSlot.templateId)) {
      return currentPageHandle!.replace(/:(before|after)$/, ':' + position);
    }
    return previewPath ? pageLayoutForPath(previewPath, studio, position) : null;
  }
  function selectPagePosition(position: PagePosition, sectionId?: string) {
    const key = currentLayoutKey(position);
    if (!key) return;
    const targetIndex = sectionId ? pageTemplateSections(position).findIndex(item => item.id === sectionId) : -1;
    const target = selectPage({ handle: key, title: currentPageTitle });
    if (targetIndex >= 0) setSelectedId(target.filter(item => sectionZone(item) === 'template')[targetIndex]?.id ?? null);
    setPreviewPath(previewPath);
    setToolsOpen(true);
  }
  const contextProduct = commerceSlot?.type === 'product' ? products.find(product => product.id === contextId) ?? products[0] : undefined;
  const draftProductItem = previewPath?.startsWith('/products/') ? products.find(product =>
    productSample?.template === currentPageHandle ? productSample.id === product.id : previewPath === '/products/' + product.id) : undefined;
  const draftCollection = previewPath?.startsWith('/collections/') ? collections.find(collection => previewPath === `/collections/${collection.handle}`) : undefined;
  const previewProductId = previewPath ? draftProductItem?.merchantId : contextProduct?.merchantId;
  const [previewProduct, setPreviewProduct] = useState<{ id: string; detail: PreviewProductDetail | null }>();
  useEffect(() => {
    if (!previewProductId) return;
    let current = true;
    void getThemePreviewProduct(previewProductId).then(detail => {
      if (current) setPreviewProduct({ id: previewProductId, detail });
    }).catch(() => {
      if (current) setPreviewProduct({ id: previewProductId, detail: null });
    });
    return () => { current = false; };
  }, [previewProductId]);
  const previewCollectionId = draftCollection?.merchantId;
  const [collectionPreview, setCollectionPreview] = useState<{ id: string; handles: string[] | null }>();
  useEffect(() => {
    if (!previewCollectionId) return;
    let current = true;
    void getThemePreviewCollection(previewCollectionId)
      .then(handles => { if (current) setCollectionPreview({ id: previewCollectionId, handles }); })
      .catch(() => { if (current) setCollectionPreview({ id: previewCollectionId, handles: null }); });
    return () => { current = false; };
  }, [previewCollectionId]);
  const contextCollection = commerceSlot?.type === 'collection' ? collections.find(collection => collection.handle === contextId) ?? collections[0] : undefined;
  const contentBlog = studio.blogs.find(item => currentPageHandle === 'blog:' + item.handle || currentPageHandle === 'article:' + item.handle);
  const blogArticles = contentPages.filter(page => contentBlog?.posts.includes(page.handle));
  const articlePreview = currentPageHandle?.startsWith('article:') ? blogArticles.find(page => page.handle === contextId) ?? blogArticles[0] : undefined;
  const sourceProduct = draftProductItem ?? contextProduct;
  const sourceCollection = draftCollection ?? contextCollection;
  const sourceValues = {
    ...storefrontMetafieldValues(studio, { product: sourceProduct?.id, collection: sourceCollection?.handle, page: articlePreview?.handle ?? currentPageHandle ?? undefined }),
    ...(sourceProduct ? { 'product.title': sourceProduct.title, 'product.image': sourceProduct.image ?? '', 'product.price': sourceProduct.priceCents ?? '' } : {}),
    ...(sourceCollection ? { 'collection.title': sourceCollection.title } : {}),
    ...(currentPageHandle && !commerceSlot ? { 'page.title': currentPageTitle } : {}),
  };
  function pageTemplateSections(position: PagePosition) {
    const key = currentLayoutKey(position);
    if (!key) return [];
    const slot = resolveCommerceSlot(key);
    const fallback = slot?.templateId ? sectionsByPage[slot.type + ':' + position] : undefined;
    return (currentPageHandle === key ? sections : sectionsByPage[key] ?? fallback ?? [])
      .filter(section => sectionZone(section) === 'template');
  }
  const beforePage = pageTemplateSections('before');
  const afterPage = pageTemplateSections('after');
  const activePresentationKey = currentPageHandle && (previewPath || commerceSlot || /^(blog|article):/.test(currentPageHandle) || currentPageHandle === 'password')
    ? presentationKey(currentPageHandle) : undefined;
  const activePresentation = activePresentationKey ? pagePresentation[activePresentationKey] ?? pagePresentation[activePresentationKey.split(':custom:')[0]!] : undefined;
  const otherPositionKey = currentLayoutKey('after');
  const editingAfterPage = otherPositionKey !== null && currentPageHandle === otherPositionKey;
  const infoPage = previewPath ? getStorefrontInfoPage(previewPath) : undefined;
  const previewState: ThemePreviewState = {
    sections: previewPath ? withSharedSections([...beforePage, ...afterPage], sections) : sections,
    nativePageSplit: previewPath ? sections.filter(section => sectionZone(section) === 'header').length + beforePage.length : undefined,
    presentation: activePresentation,
    draftPage: previewPath ? { path: draftProductItem ? '/products/' + draftProductItem.id : previewPath, title: draftProductItem?.title ?? currentPageTitle, query: previewQuery } : undefined,
    draftProduct: draftProductItem ? (previewProductId ? (previewProduct?.id === previewProductId ? previewProduct.detail : undefined) : null) : null,
    merchantProductId: previewProductId,
    collectionProducts: draftCollection && !previewCollectionId ? [] : collectionPreview?.id === previewCollectionId ? collectionPreview?.handles : undefined,
    catalogFilters, checkoutValues, countryCode,
    policyBody: policies.find(policy => previewPath === `/policies/${policy.handle}` || infoPage?.handle === policy.handle)?.body
      ?? (infoPage?.handle === 'about' ? description : undefined),
    storeName, products, collections, pages, policies: policyLinks.filter(policy => policy.visible),
    menuItems: headerMenuItems, contact, storeSlug, currency, cartSettings: cartDraft, viewport,
    base: '/shop/' + encodeURIComponent(storeSlug), theme: 'fashion-snapshop', themeLayout: designValue.split(':')[1],
    appearance, sourceValues, preview: true, translations: studio.translations, locale: previewLocale, wishlistEmbed, wishlistAvailable: hasWishlist,
    pagePreview: currentPageHandle === 'password' ? { title: 'Opening soon', body: 'This is the storefront password template.' }
      : contentBlog ? { title: articlePreview?.title ?? contentBlog.name, body: articlePreview?.body, entries: articlePreview ? undefined : blogArticles.map(article => ({
        title: article.title, href: `/shop/${encodeURIComponent(storeSlug)}/blogs/${contentBlog.handle}/${article.handle}`,
      })) } : undefined,
    commerce: commerceSlot && !previewPath ? {
      type: commerceSlot.type, position: commerceSlot.position,
      product: previewProduct && previewProduct.id === previewProductId ? previewProduct.detail : undefined,
      contextName: contextProduct?.title ?? contextCollection?.title,
    } : undefined, interactive: inspectorEnabled && !fullPreview, selectedId, selectedElement: element, selectedBlockId, selectedProduct: commerceSlot?.type === 'product' ? selectedProduct : undefined,
  };
  const pageDestinations = [
    { title: 'Homepage', path: '' }, { title: 'All products', path: '/products' }, { title: 'All collections', path: '/collections' },
    { title: 'Shopping bag', path: '/cart' }, { title: 'Checkout', path: '/checkout' }, { title: 'Shipping', path: '/shipping' },
    { title: 'Search', path: '/search' }, ...products.map((item) => ({ title: `Product · ${item.title}`, path: `/products/${item.id}` })),
    ...collections.map((item) => ({ title: `Collection · ${item.title}`, path: `/collections/${item.handle}` })),
    ...studio.blogs.flatMap(blog => [{ title: blog.name, path: '/blogs/' + blog.handle }, ...blog.posts.flatMap(handle => { const page = pages.find(item => item.handle === handle); return page ? [{ title: page.title, path: '/blogs/' + blog.handle + '/' + handle }] : []; })]),
    ...pages.map((item) => ({ title: `Page · ${item.title}`, path: `/pages/${item.handle}` })),
    ...policies.map((item) => ({ title: `Policy · ${item.title}`, path: `/policies/${item.handle}` })),
  ];
  const pagePickerItems = [
    ...studio.templates.map(item => ({ title: item.name, path: `${item.type}:custom:${item.id}:before`, icon: 'Custom template' })),
    ...studio.blogs.flatMap(item => [{ title: item.name, path: 'blog:' + item.handle, icon: 'Blog template' }, { title: item.name + ' ? Article', path: 'article:' + item.handle, icon: 'Article template' }]),
    { title: 'Password page', path: 'password', icon: 'Edit template' },
    { title: 'Homepage', path: '', icon: 'Home' }, { title: 'Products', path: '/products', icon: 'Products' },
    ...products.map((item) => ({ title: item.title, path: `/products/${item.id}`, icon: 'Product' })),
    { title: 'Collections', path: '/collections', icon: 'Collections' }, ...collections.map((item) => ({ title: item.title, path: `/collections/${item.handle}`, icon: 'Collection' })),
    ...contentPages.map((item) => ({ title: item.title, path: `/pages/${item.handle}`, icon: item.published ? 'Page' : 'Draft page' })),
    { title: 'Shopping bag', path: '/cart', icon: 'Cart' }, { title: 'Checkout', path: '/checkout', icon: 'Checkout' },
    { title: '404 page', path: '/preview-page-not-found', icon: 'Edit template' }, { title: 'Shipping', path: '/shipping', icon: 'Checkout' }, { title: 'Search', path: '/search', icon: 'Page' },
    ...['/about', '/faq', '/contact', '/privacy', '/returns', '/terms'].map(path => ({ title: getStorefrontInfoPage(path)!.title, path, icon: 'Store information' })),
    ...policies.map((item) => ({ title: item.title, path: `/policies/${item.handle}`, icon: 'Policy' })),
  ];
  const openInitialPreview = useEffectEvent((path: string) => {
    const item = pagePickerItems.find(entry => entry.path === path);
    if (item) previewStorePage(item.path, item.title);
    else if (resolveCommerceSlot(path)) previewStorePage(path, 'Storefront template');
  });
  useEffect(() => { if (initialPreviewPath) openInitialPreview(initialPreviewPath); }, [initialPreviewPath]);
  function selectProduct(target: ProductInspectorTarget) {
    setSelectedId(null);
    setSelectedProduct(target);
    setPanel('sections');
    setToolsOpen(true);
    setSidebarCollapsed(false);
  }

  const receivePreview = useEffectEvent((event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== previewIframeRef.current?.contentWindow || event.data?.channel !== previewChannel) return;
    if (event.data.type === 'ready') {
      sentPreview.current = previewState;
      previewIframeRef.current?.contentWindow?.postMessage({ channel: previewChannel, type: 'replace', state: previewState }, window.location.origin);
    }
    if (event.data.type === 'select-product' && inspectorEnabled && !fullPreview &&
        commerceSlot?.type === 'product' && activePresentationKey && isProductInspectorTarget(event.data.target)) {
      selectProduct(event.data.target);
    }
    if (event.data.type === 'product-block-action' && inspectorEnabled && !fullPreview &&
        commerceSlot?.type === 'product' && activePresentationKey && isProductBlockId(event.data.id)) {
      const blocks = productTemplateBlocks(activePresentation?.productBlocks);
      const id = event.data.id;
      const action = event.data.action;
      const next = action === 'move' && isProductBlockId(event.data.to) && typeof event.data.after === 'boolean'
        ? moveProductBlock(blocks, id, event.data.to, event.data.after)
        : action === 'hide' || action === 'remove'
          ? blocks.map(block => block.id === id ? { ...block, ...(action === 'hide' ? { enabled: false } : { removed: true }) } : block)
          : blocks;
      if (next !== blocks) changePagePresentation(activePresentationKey, { ...activePresentation, productBlocks: next });
    }
    if (event.data.type === 'select' && inspectorEnabled && !fullPreview) {
      const section = sections.find(item => item.id === event.data.id);
      if (!section) {
        const position = beforePage.some(item => item.id === event.data.id) ? 'before' : afterPage.some(item => item.id === event.data.id) ? 'after' : null;
        if (!position) return;
        selectPagePosition(position, event.data.id);
        setSidebarCollapsed(false);
        return;
      }
      setSelectedId(section.id);
      inspectElement(editableElements(section.type).find(key => key === event.data.element));
      if (section.blocks?.some(block => block.id === event.data.blockId)) setSelectedBlockId(event.data.blockId);
      setPanel('sections'); setToolsOpen(true); setSidebarCollapsed(false);
    }
    if (event.data.type === 'shortcut') {
      if (event.data.action === 'save' && !saved && !isPending) saveDraft();
      if (event.data.action === 'undo') undo();
      if (event.data.action === 'redo') redo();
      if (event.data.action === 'escape') setFullPreview(false);
    }
    if (event.data.type === 'navigate' && typeof event.data.path === 'string') {
      const path = event.data.path.replace(/\/$/, '');
      const query = typeof event.data.query === 'string' ? event.data.query : '';
      const item = pagePickerItems.find(item => item.path === path);
      if (item) { previewStorePage(item.path, item.title, query); return; }
      const info = getStorefrontInfoPage(path);
      if (info) {
        const page = info.kind === 'page' && contentPages.find(entry => entry.handle === info.handle);
        previewStorePage(page ? '/pages/' + page.handle : path, page ? page.title : info.title, query);
        return;
      }
      const tag = path.startsWith('/collections/') && products.flatMap(product => product.tags ?? [])
        .find(label => path === '/collections/' + storefrontTagHandle(label));
      if (tag) { previewStorePage(path, tag, query); return; }
      const blogMatch = /^\/blogs\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(path);
      const blog = blogMatch && studio.blogs.find(entry => entry.handle === blogMatch[1]);
      if (blog && blogMatch) {
        const article = blogMatch[2] && contentPages.find(entry => entry.handle === blogMatch[2] && blog.posts.includes(entry.handle));
        if (article) {
          previewStorePage('article:' + blog.handle, article.title);
          setContextId(article.handle);
          return;
        }
        if (!blogMatch[2]) { previewStorePage('blog:' + blog.handle, blog.name); return; }
      }
      previewStorePage('/preview-page-not-found', 'Page not found');
    }
    if (event.data.type === 'insert') {
      const design = availableDesigns.find(item => item.id === event.data.id);
      if (design && Number.isInteger(event.data.position)) {
        const position = previewPath
          ? Math.min(event.data.position, sections.length + beforePage.length + afterPage.length) - (editingAfterPage ? beforePage.length : 0)
          : event.data.position;
        addDesign(design, position);
      }
    }
  });
  useEffect(() => {
    const listener = (event: MessageEvent) => receivePreview(event);
    window.addEventListener('message', listener);
    return () => window.removeEventListener('message', listener);
  }, []);
  useEffect(() => {
    const current = sentPreview.current;
    if (!current) return;
    const sectionPatch = diffThemeSections(current.sections, previewState.sections);
    const entries = Object.entries(previewState).filter(([key, value]) =>
      (key !== 'sections' || !sectionPatch) && value !== current[key as keyof ThemePreviewState]);
    if (entries.length || sectionPatch?.length) previewIframeRef.current?.contentWindow?.postMessage({
      channel: previewChannel, type: 'patch', state: Object.fromEntries(entries), sectionPatch,
    }, window.location.origin);
    sentPreview.current = previewState;
  });

  const updateHeaderMenuItem = (id: string, patch: Partial<HeaderMenuItem>) => setHeaderMenuItems((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
  const saveHeaderMenu = () => startTransition(async () => { const result = await saveEditorNavigationMenu(headerMenuItems); setNotice(result.ok ? 'Header menu saved' : result.error); });
  const changeMenuDestination = (id: string, href: string) => {
    const type: HeaderMenuItem['type'] = href.startsWith('https://') || href.startsWith('http://') ? 'external' : href === '' || href === '/' ? 'home' : href.startsWith('/products/') ? 'product' : href.startsWith('/collections/') ? 'collection' : href.startsWith('/pages/') ? 'page' : 'custom';
    updateHeaderMenuItem(id, { href: href === '' ? '/' : href, type });
  };
  const navItems = [
    { id: 'sections' as const, label: 'Editor', Icon: Pencil }, { id: 'theme' as const, label: 'Theme', Icon: LayoutTemplate },
    { id: 'add' as const, label: 'Elements', Icon: Plus },
    { id: 'cart' as const, label: 'Cart', Icon: ShoppingCart }, { id: 'filters' as const, label: 'Filters', Icon: Settings2 },
    { id: 'studio' as const, label: 'Content', Icon: FileText },
    { id: 'pages' as const, label: 'Pages', Icon: FileText }, { id: 'apps' as const, label: 'Apps', Icon: AppWindow }, { id: 'settings' as const, label: 'Settings', Icon: Settings2 }, { id: 'history' as const, label: 'History', Icon: History },
  ];
  const viewportButton = (value: Viewport, label: string, Icon: typeof Monitor) => <button type="button" onClick={() => { setViewport(value); setStyleDevice(value); setToolsOpen(false); }} aria-label={`${label} preview`} aria-pressed={viewport === value} className={`grid size-9 place-items-center rounded-md ${viewport === value ? 'bg-[#ff9a7a] text-[#27292c]' : 'text-white/70 hover:bg-white/10'}`}><Icon size={17} /></button>;
  const selectedSectionDefinition = selected ? selectedManifest?.contract.sections[selected.type] : undefined;
  const manuallyManagedMedia = new Set(['videoUrl', 'posterUrl', 'images', 'logoUrl']);
  const settingDefinitions: ContractSetting[] = [
    ...(selectedSectionDefinition?.settings ?? []).filter(field => !(selected?.type === 'fashion-categories' && field.id === 'items')).filter(field => !(field.type === 'image' || field.type === 'video') || (field.id === 'imageUrl')).map(field => ({
      ...field,
      type: field.type === 'image' ? 'image_picker' : field.type,
      dynamicSources: [...(field.dynamicSources.length ? field.dynamicSources : ['store', 'product', 'collection', 'page']), 'metafield'],
    })),
    ...(selected?.type === 'featured-products' ? [{ id: 'productHandles', label: 'Choose products', type: 'product_list', limit: 24 }] : []),
    ...(selected?.type === 'collection-list' ? [{ id: 'collectionHandles', label: 'Choose collections', type: 'collection_list', limit: 12 }] : []),
    ...(selected?.type === 'hero' || selected?.type === 'image-text' ? [
      { id: 'imageAlt', label: 'Image alt text', type: 'text' },
      { id: 'imageFocal', label: 'Image focal point', type: 'focal_point' },
    ] : []),
    ...(selected?.type === 'slideshow' ? [
      { id: 'autoRotate', label: 'Auto-rotate slides', type: 'checkbox', default: true },
      { id: 'slideDuration', label: 'Time between slides', type: 'range', default: 6, min: 2, max: 30, unit: 's', visible_if: { setting: 'autoRotate', equals: true } },
    ] : []),
    ...(selected?.type === 'video' ? [
      { id: 'externalVideoUrl', label: 'External video', type: 'video_url' },
      { id: 'videoAutoPlay', label: 'Autoplay hosted video', type: 'checkbox' },
      { id: 'videoLoop', label: 'Loop hosted video', type: 'checkbox' },
      { id: 'videoMuted', label: 'Mute hosted video', type: 'checkbox' },
    ] : []),
    { id: 'colorScheme', label: 'Color scheme', type: 'color_scheme' },
    { id: 'backgroundGradient', label: 'Background gradient', type: 'color_background' },
  ].filter((field, index, fields) => !manuallyManagedMedia.has(field.id) && fields.findIndex(item => item.id === field.id) === index);
  const { colorSchemes, ...appearanceFields } = appearance;
  const resources: SettingResources = {
    color_scheme: [
      { label: 'Use section colors', value: '' },
      ...storefrontColorPresets.map(scheme => ({ label: scheme.name, value: scheme.id, group: 'Preset palettes', swatches: [scheme.background, scheme.text, scheme.accent, scheme.buttonText] })),
      ...(colorSchemes ?? []).map((scheme, index) => ({
        label: scheme.name || 'Scheme ' + (index + 1), value: scheme.id, group: 'Custom palettes',
        swatches: [scheme.background, scheme.text, scheme.accent, scheme.buttonText],
      })),
    ],
    product: products.map(product => ({ label: product.title, value: product.id })),
    collection: collections.map(collection => ({ label: collection.title, value: collection.handle })),
    page: pages.map(page => ({ label: page.title, value: page.handle })),
    url: pageDestinations.map(destination => ({ label: destination.title, value: destination.path || '/' })),
  };
  const blockDefinitions = [
    ...((selectedSectionDefinition?.blocks ?? []) as ContractBlockDefinition[]),
    ...(selected?.type === 'featured-products' && hasWishlist ? [{
      type: 'app-wishlist', name: 'Wishlist', limit: { max: 1 }, settings: [{ id: 'label', label: 'Button label', type: 'text', default: 'Save to wishlist' }],
    }] : []),
  ];
  function canAddBlock(definition: ContractBlockDefinition) {
    const blocks = selected?.blocks ?? [];
    return blocks.length < 100 && blocks.filter(block => block.type === definition.type).length < (definition.limit?.max ?? 100);
  }
  function addBlock(definition: ContractBlockDefinition) {
    if (!selected || !canAddBlock(definition)) return;
    const settings = Object.fromEntries(definition.settings.map(field => [field.id, field.default ?? ''])) as StorefrontBlock['settings'];
    const block: StorefrontBlock = { id: crypto.randomUUID(), type: definition.type, enabled: true, settings };
    update(sections.map(section => section.id === selected.id ? { ...section, blocks: [...(section.blocks ?? []), block] } : section));
    setSelectedBlockId(block.id);
    setBlockPickerOpen(false);
  }
  const settingLabelOverrides = new Map((selected ? propertyFields[selected.type] ?? [] : []).map((field) => [field.key, field]));
  const productProperties = selectedProduct && activePresentationKey && commerceSlot?.type === 'product' && (
    <ProductAppearanceFields target={selectedProduct} value={activePresentation} schemes={appearance.colorSchemes} sources={storefrontMetafieldSources(studio)} products={resources.product ?? []}
      onChange={value => changePagePresentation(activePresentationKey, value)} onClose={() => setSelectedProduct(undefined)}/>
  );
  const propertyPanel = productProperties || (selected && element && editableElements(selected.type).includes(element)
    ? <ElementInspector section={selected} current={element} select={inspectElement}
      device={styleDevice} setDevice={(next) => { setStyleDevice(next); setViewport(next); }}
      change={changeSetting} replace={(settings) => update(sections.map(item => item.id === selected.id ? { ...item, settings } : item))}/>
    : selected ? <div className="space-y-4">
    <div className="flex items-start justify-between"><div><p className="text-xs text-[#888]">{storefrontSectionCatalog.find((item) => item.type === selected.type)?.category}</p><h2 className="mt-1 text-base font-semibold">{storefrontSectionCatalog.find((item) => item.type === selected.type)?.name}</h2></div><button type="button" onClick={() => setPanel('add')} className="mr-2 flex items-center gap-1 rounded-md bg-[#ff9a7a] px-2 py-1.5 text-[10px] font-semibold"><Plus size={13} /> Add</button><button type="button" aria-label="Back to sections" onClick={() => { setPanel('sections'); setSelectedId(null); }} className="rounded-md p-1 text-[#777] hover:bg-gray-100"><X size={17} /></button></div>
    <form key={selected.id} className="flex gap-2" onSubmit={event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
      if (!name || library.length >= 30) return;
      changeLibrary([...library, { ...copySection(selected, crypto.randomUUID()), name, enabled: true }]);
      event.currentTarget.reset();
    }}>
      <input className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-white p-2 text-xs" aria-label="Saved design name" name="name" required maxLength={80} placeholder="Name this design"/>
      <button className="min-h-10 rounded-lg bg-gray-900 px-2 text-xs font-medium text-white disabled:opacity-50" disabled={library.length >= 30}>{library.length >= 30 ? 'Library full' : 'Save to library'}</button>
    </form>
    <DesignSwitcher section={selected} onChange={design => update(sections.map(item =>
      item.id === selected.id ? replaceDesign(item, design) : item))}/>
    <ElementPicker section={selected} select={inspectElement}/>
    <label className="flex items-center justify-between rounded-lg border border-[#e4e0dd] bg-white px-3 py-2 text-sm"><span>Show section</span><input type="checkbox" checked={selected.enabled} onChange={(event) => update(sections.map((item) => item.id === selected.id ? { ...item, enabled: event.target.checked } : item))} className="accent-[#ef8a6c]" /></label>
    {settingDefinitions.some((field) => field.id.startsWith('showOn')) && <details className="rounded-lg border border-[#e4e0dd] bg-white p-3">
      <summary className="cursor-pointer text-sm font-semibold">Responsive layout</summary>
      <p className="my-2 text-xs text-gray-600">Visibility follows the width of the storefront preview.</p>
      <ContractSettingFields definitions={settingDefinitions.filter((field) => field.id.startsWith('showOn') || field.id === 'swipeOnMobile')} values={selected.settings} labelOverrides={settingLabelOverrides} resources={resources} sources={[...themeSources, ...storefrontMetafieldSources(studio)]} onChange={changeSetting} />
    </details>}
    <ContractSettingFields definitions={settingDefinitions.filter((field) => !field.id.startsWith('showOn') && field.id !== 'swipeOnMobile')} values={selected.settings} labelOverrides={settingLabelOverrides} resources={resources} sources={[...themeSources, ...storefrontMetafieldSources(studio)]} onChange={changeSetting} />
    {(selected.type === 'featured-products' || selected.type === 'collection-grid') && selected.settings.cardLayout === '3d' && <p className="rounded-lg border border-[#e5e1de] bg-white p-3 text-[11px] leading-4 text-[#777]">Products with an uploaded GLB show an interactive 3D viewer. Other products keep their regular product photo. Upload or manage 3D models from <Link href="/products" className="font-semibold text-[#9a533e] underline">Products</Link>.</p>}
    {selected.type === 'footer' && <section className="space-y-5 border-t border-[#e8e4e1] pt-4">
      <div><h3 className="mb-2 text-xs font-semibold">Footer colors</h3><div className="grid grid-cols-2 gap-2"><label className="rounded-lg border border-[#e5e1de] bg-white p-2 text-[11px] font-medium">Background<span className="mt-1 flex items-center gap-2"><input type="color" value={String(selected.settings.background ?? '#181616')} onChange={(event) => changeSetting('background', event.target.value)} className="size-8 cursor-pointer rounded border border-[#ddd] bg-white p-0.5"/><span className="font-mono text-[10px] text-[#777]">{String(selected.settings.background ?? '#181616')}</span></span></label><label className="rounded-lg border border-[#e5e1de] bg-white p-2 text-[11px] font-medium">Text<span className="mt-1 flex items-center gap-2"><input type="color" value={String(selected.settings.color ?? '#fffafa')} onChange={(event) => changeSetting('color', event.target.value)} className="size-8 cursor-pointer rounded border border-[#ddd] bg-white p-0.5"/><span className="font-mono text-[10px] text-[#777]">{String(selected.settings.color ?? '#fffafa')}</span></span></label></div><p className="mt-2 text-[10px] leading-4 text-[#777]">These colors apply to the footer section and its text in the storefront preview.</p></div>
      <div><div className="mb-2"><h3 className="text-xs font-semibold">Social profiles</h3><p className="mt-1 text-[10px] leading-4 text-[#777]">Add profile links. Only platforms with a URL will appear in your footer.</p></div><div className="space-y-2">{SOCIAL_PLATFORMS.map((platform) => <label key={platform} className="flex items-center gap-3 rounded-lg border border-[#e5e1de] bg-white px-3 py-2"><SocialIcon platform={platform} size={19} label={`${platform} icon`} /><span className="w-[76px] shrink-0 text-xs font-medium capitalize">{platform === 'x' ? 'X' : platform}</span><input type="url" value={footerSocialUrl(platform)} onChange={(event) => changeFooterSocial(platform, event.target.value)} placeholder={`https://${platform === 'x' ? 'x.com' : `${platform}.com`}/yourprofile`} className="min-w-0 flex-1 border-0 bg-transparent px-1 py-1.5 text-xs outline-none placeholder:text-[#aaa] focus:ring-0" aria-label={`${platform} profile URL`} /></label>)}</div></div>
      <div><div className="mb-2"><h3 className="text-xs font-semibold">Payment icons</h3><p className="mt-1 text-[10px] leading-4 text-[#777]">Choose which payment marks to show in your footer.</p></div><div className="grid grid-cols-2 gap-2">{([{ id: 'visa', name: 'Visa' }, { id: 'mastercard', name: 'Mastercard' }, { id: 'amex', name: 'American Express' }, { id: 'paypal', name: 'PayPal' }, { id: 'apple-pay', name: 'Apple Pay' }, { id: 'google-pay', name: 'Google Pay' }] as const).map(({ id, name }) => { const checked = String(selected.settings.paymentBrands ?? '').split(',').map((brand) => brand.trim()).includes(id); return <label key={id} className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-xs font-medium transition ${checked ? 'border-[#ef8a6c] bg-[#fff7f4]' : 'border-[#e5e1de] bg-white hover:bg-[#faf8f7]'}`}><input type="checkbox" checked={checked} onChange={(event) => toggleFooterPayment(id, event.target.checked)} className="size-4 rounded accent-[#ef8a6c]"/><span>{name}</span></label>; })}</div></div>
    </section>}
    {selected.type === 'footer' && <><label className="flex items-center justify-between rounded-lg border border-[#e4e0dd] bg-white px-3 py-2 text-xs font-medium"><span>Powered by KwikPages</span><input type="checkbox" checked={selected.settings.showPoweredBy !== false} onChange={(event) => changeSetting('showPoweredBy', event.target.checked)} className="accent-[#ef8a6c]" /></label><p className="-mt-2 text-[10px] leading-4 text-[#777]">{canRemoveBranding ? 'You can hide KwikPages branding while your paid plan is active.' : 'KwikPages branding stays visible during the free trial. A paid plan is required to remove it.'}</p>{brandingPrompt && <div className="fixed inset-0 z-[120] grid place-items-center bg-[#201713]/45 p-4 backdrop-blur-[3px]" role="presentation" onClick={() => setBrandingPrompt(false)}><section role="dialog" aria-modal="true" aria-labelledby="branding-plan-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl border border-white bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#a94a2e]">Paid plan feature</p><h2 id="branding-plan-title" className="mt-2 text-xl font-semibold">Keep KwikPages branding visible</h2></div><button type="button" aria-label="Close" onClick={() => setBrandingPrompt(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100"><X size={17}/></button></div><p className="mt-3 text-sm leading-6 text-gray-600">Removing “Powered by KwikPages” is available on a paid plan. It will stay visible on your storefront during the trial, including after publishing.</p><Link href="/billing-plan" className="mt-5 flex justify-center rounded-lg bg-[#FFA07A] px-4 py-3 text-sm font-semibold text-[#3b251d] hover:bg-[#f28d68]">View paid plans</Link><button type="button" onClick={() => setBrandingPrompt(false)} className="mt-2 w-full rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">Got it</button></section></div>}</>}
    {blockDefinitions.length > 0 && !(selected.type === 'menu' && selected.settings.useMainMenu) && <section className="space-y-2 border-t border-[#e8e4e1] pt-4"><div className="flex items-center justify-between"><div><h3 className="text-xs font-semibold">{selected.type === 'menu' ? 'Menu links' : selected.type === 'fashion-categories' ? 'Shop Your Mood tiles' : 'Content blocks'}</h3><p className="mt-1 text-[10px] text-[#777]">Add and arrange individual {selected.type === 'menu' ? 'links' : selected.type === 'faq' ? 'questions' : selected.type === 'testimonials' ? 'quotes' : selected.type === 'fashion-categories' ? 'tiles' : 'benefits'}.</p></div><button type="button" disabled={!blockDefinitions.some(canAddBlock)} onClick={() => { setBlockQuery(''); setBlockPickerOpen(true); }} className="inline-flex items-center gap-1 rounded-md bg-[#ff9a7a] px-2 py-1.5 text-[10px] font-semibold disabled:opacity-40"><Plus size={12}/> {selected.type === 'menu' ? 'Add link' : selected.type === 'fashion-categories' ? 'Add tile' : 'Add block'}</button></div>
      {(selected.blocks ?? []).map((block, index) => {
        const definition = blockDefinitions.find((item) => item.type === block.type);
        if (!definition || (selectedBlockId && selectedBlockId !== block.id)) return null;
        const updateBlock = (patch: Partial<StorefrontBlock>) => update(sections.map((section) => section.id === selected.id ? { ...section, blocks: (section.blocks ?? []).map((item) => item.id === block.id ? { ...item, ...patch } : item) } : section));
        return <article key={block.id} draggable
          onDragStart={event => event.dataTransfer.setData('application/x-snapshop-block', block.id)}
          onDragOver={event => {
            if (event.dataTransfer.types.includes('application/x-snapshop-block')) event.preventDefault();
          }}
          onDrop={event => {
            const blocks = selected.blocks ?? [];
            const from = blocks.findIndex(item => item.id === event.dataTransfer.getData('application/x-snapshop-block'));
            const next = moveItem(blocks, from, index);
            if (next === blocks) return;
            event.preventDefault();
            update(sections.map(item => item.id === selected.id ? { ...item, blocks: next } : item));
          }} className="rounded-lg border border-[#e5e1de] bg-white p-3"><div className="mb-2 flex items-center justify-between gap-2"><label className="flex min-w-0 items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={block.enabled} onChange={(event) => updateBlock({ enabled: event.target.checked })} className="accent-[#ef8a6c]"/><span className="truncate">{definition.name} {index + 1}</span></label><div className="flex shrink-0 items-center"><button type="button" aria-label={`Move ${definition.name} up`} disabled={index === 0} onClick={() => update(sections.map((section) => { if (section.id !== selected.id) return section; const next = [...(section.blocks ?? [])]; [next[index - 1], next[index]] = [next[index]!, next[index - 1]!]; return { ...section, blocks: next }; }))} className="p-1 text-[#777] disabled:opacity-30"><ArrowUp size={13}/></button><button type="button" aria-label={`Move ${definition.name} down`} disabled={index === (selected.blocks?.length ?? 0) - 1} onClick={() => update(sections.map((section) => { if (section.id !== selected.id) return section; const next = [...(section.blocks ?? [])]; [next[index], next[index + 1]] = [next[index + 1]!, next[index]!]; return { ...section, blocks: next }; }))} className="p-1 text-[#777] disabled:opacity-30"><ArrowDown size={13}/></button><button type="button" aria-label={`Remove ${definition.name} ${index + 1}`} onClick={() => update(sections.map((section) => section.id === selected.id ? { ...section, blocks: (section.blocks ?? []).filter((item) => item.id !== block.id) } : section))} className="p-1 text-[#777] hover:text-red-600"><Trash2 size={13}/></button></div></div>{selected.type === 'menu' ? <MenuLinkFields settings={block.settings} destinations={pageDestinations}
            onChange={patch => updateBlock({ settings: { ...block.settings, ...patch } })} />
            : <ContractSettingFields definitions={definition.settings.map(field => block.type === 'mood-tile' && field.id === 'imageFocal' ? { ...field, type: 'focal_point' } : field)} values={block.settings} resources={resources} sources={[...themeSources, ...storefrontMetafieldSources(studio)]} onChange={(key, value) => updateBlock({ settings: { ...block.settings, [key]: value } })}/>}</article>;
      })}
    </section>}
    <ContractSettingFields definitions={[{ id: 'customCss', type: 'css', label: 'Section custom CSS', validation: { maxLength: 5000 } }]} values={selected.settings} onChange={changeSetting}/>
    {selected.type === 'hero' && <StorefrontMediaField label="Background video" mediaType="video" value={String(selected.settings.videoUrl ?? '')} onChange={(value) => changeSetting('videoUrl', value)}/>}
    {selected.type === 'video' && <><StorefrontMediaField label="Section video" mediaType="video" value={String(selected.settings.videoUrl ?? '')} onChange={(value) => changeSetting('videoUrl', value)}/><StorefrontMediaField label="Video poster image" value={String(selected.settings.posterUrl ?? '')} onChange={(value) => changeSetting('posterUrl', value)}/></>}
    {selected.type === 'image-gallery' && <StorefrontMediaField label="Gallery images" multiple value={String(selected.settings.images ?? '')} onChange={(value) => changeSetting('images', value)}/>}
    {selected.type === 'logo-showcase' && <StorefrontMediaField label="Brand and press logos" multiple value={String(selected.settings.imageUrls ?? '')} onChange={(value) => changeSetting('imageUrls', value)}/>}
    {selected.type === 'header' && <section className="space-y-3 rounded-xl border border-[#e4e0dd] bg-[#fffdfc] p-3">
      <div className="flex items-center justify-between"><div><h3 className="text-xs font-semibold">Header menu</h3><p className="mt-1 text-[10px] text-[#777]">Choose the label and page for each navigation link.</p></div><button type="button" onClick={() => setHeaderMenuItems((items) => [...items, { id: crypto.randomUUID(), label: 'New link', href: '/', type: 'home', children: [] }])} className="inline-flex items-center gap-1 rounded-md bg-[#ff9a7a] px-2 py-1.5 text-[10px] font-semibold"><Plus size={12}/> Add link</button></div>
      {headerMenuItems.length ? <div className="space-y-2">{headerMenuItems.map((item) => {
        const destinationExists = pageDestinations.some((destination) => destination.path === (item.href === '/' ? '' : item.href));
        return <div key={item.id} className="rounded-lg border border-[#e8e4e1] bg-white p-2.5"><div className="mb-2 flex gap-2"><input aria-label="Menu link label" value={item.label} onChange={(event) => updateHeaderMenuItem(item.id, { label: event.target.value })} className="min-w-0 flex-1 rounded-md border border-[#e5e1de] px-2 py-1.5 text-xs" placeholder="Dresses"/><button type="button" aria-label={`Remove ${item.label}`} onClick={() => setHeaderMenuItems((items) => items.filter((entry) => entry.id !== item.id))} className="rounded p-1.5 text-[#888] hover:bg-red-50 hover:text-red-600"><Trash2 size={14}/></button></div><select aria-label={`Destination for ${item.label}`} value={destinationExists ? (item.href === '/' ? '' : item.href) : '__custom'} onChange={(event) => { if (event.target.value !== '__custom') changeMenuDestination(item.id, event.target.value); }} className="w-full rounded-md border border-[#e5e1de] bg-white px-2 py-1.5 text-xs">{pageDestinations.map((destination) => <option key={`${destination.path}-${destination.title}`} value={destination.path}>{destination.title}</option>)}<option value="__custom">Custom link</option></select>{!destinationExists && <input aria-label={`Custom destination for ${item.label}`} value={item.href} onChange={(event) => changeMenuDestination(item.id, event.target.value)} placeholder="/collections/summer or https://example.com" className="mt-2 w-full rounded-md border border-[#e5e1de] px-2 py-1.5 text-xs"/>}</div>;
      })}</div> : <p className="rounded-lg bg-white px-3 py-4 text-center text-xs text-[#777]">No header links yet. Add links such as Dresses or Tops.</p>}
      <button type="button" onClick={saveHeaderMenu} disabled={isPending} className="w-full rounded-lg border border-[#e5e1de] bg-white px-3 py-2 text-xs font-semibold disabled:opacity-50">{isPending ? 'Saving…' : 'Save header menu'}</button><Link href="/settings/navigation" className="block text-center text-[10px] font-medium text-[#a6563c]">Open full menu settings</Link>
    </section>}
    {selected.type === 'slideshow' && (() => {
      const slideLines = String(selected.settings.slides ?? '').split('\n').filter(Boolean);
      const slideImages = slideLines.map((line) => line.split('|')[0]?.trim() ?? '').join('\n');
      const contents = slideLines.map((line) => line.split('|').slice(1).join('|').trim()).join('\n');
      const updateSlideImages = (value: string) => {
        const nextImages = value.split('\n').filter(Boolean); const next = nextImages.map((image, index) => `${image}|${slideLines[index]?.split('|').slice(1).join('|').trim() ?? ''}`);
        changeSetting('slides', next.join('\n'));
      };
      const updateSlideContents = (value: string) => {
        const nextContents = value.split('\n'); const count = Math.max(slideLines.length, nextContents.filter(Boolean).length);
        const next = Array.from({ length: count }, (_, index) => `${slideLines[index]?.split('|')[0]?.trim() ?? ''}|${nextContents[index] ?? ''}`);
        changeSetting('slides', next.join('\n'));
      };
      return <><StorefrontMediaField label="Slide images" multiple value={slideImages} onChange={updateSlideImages}/><label className="block text-xs font-medium">Slide text, one per image: heading | description | link<textarea rows={4} value={contents} onChange={(event) => updateSlideContents(event.target.value)} className={fieldClass}/></label></>;
    })()}
    <div className="flex gap-2 border-t border-[#e8e4e1] pt-3"><button type="button" onClick={() => duplicateSection(selected)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#ddd9d6] bg-white px-2 py-2 text-xs font-medium"><Copy size={14} /> Duplicate</button><button type="button" onClick={() => { if (!window.confirm('Remove this section from the page?')) return; const next = sections.filter((item) => item.id !== selected.id); update(next); setSelectedId(next[0]?.id ?? null); }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#f1d1c7] bg-white px-2 py-2 text-xs font-medium text-[#a74930]"><Trash2 size={14} /> Remove</button></div>
  </div> : null);

  const productLayout = activePresentationKey && commerceSlot?.type === 'product' && (
    <ProductTemplateEditor key={activePresentationKey} value={activePresentation?.productBlocks} reviewsAvailable={hasReviews} selected={selectedProduct} onSelect={selectProduct}
      onChange={productBlocks => changePagePresentation(activePresentationKey, { ...activePresentation, productBlocks })} />
  );
  function otherPageSections(position: PagePosition, list: StorefrontSection[]) {
    return <div className="space-y-1.5">
      {list.map(section => (
        <button key={section.id} type="button" className="block w-full rounded-lg border border-[#e7e3e0] bg-white px-3 py-2 text-left text-sm hover:bg-[#fff1ec]"
          onClick={() => selectPagePosition(position, section.id)}>
          {storefrontSectionCatalog.find(item => item.type === section.type)?.name ?? section.type}
        </button>
      ))}
      <button type="button" className="flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold hover:bg-[#fff1ec]"
        onClick={() => { selectPagePosition(position); setPanel('add'); }}><Plus size={14} aria-hidden="true" /> Add content section</button>
    </div>;
  }
  const sectionTree = <div className="space-y-3">
    <div className="flex items-center justify-between gap-2"><h2 className="text-base font-semibold">Page sections</h2><div className="flex gap-1.5">{!commerceSlot && <button type="button" onClick={() => setPuckOpen(true)} className="rounded-md border border-[#e3d8d1] bg-white px-2.5 py-1.5 text-xs font-semibold hover:bg-[#fff7f4]">Open Puck builder</button>}<button type="button" onClick={() => setPanel('add')} disabled={sections.length >= 30} className="flex items-center gap-1 rounded-md bg-[#ff9a7a] px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50"><Plus size={14} /> Add section</button></div></div>
    {!activePresentationKey && sections.length > 0 && <button type="button" className="w-full rounded-lg border border-gray-200 bg-white p-3 text-left text-xs" onClick={() => {
      if (!window.confirm('Clear the sections in this template? You can undo this change.')) return;
      update(sections.filter(section => sectionZone(section) !== 'template'));
      setSelectedId(null);
      setPanel('add');
    }}>Start with a blank canvas</button>}
    <p className="text-xs leading-5 text-[#7b7b7b]">Select a section to edit it. Drag sections or use the arrows to change their order.</p>
    {(['header', 'template', 'footer'] as const).filter(zone => !checkoutPage || zone === 'template').map(zone => <section key={zone} className="space-y-2">
      <h3 className="text-xs font-semibold text-[#595653]">{zone === 'header' ? 'Header' : zone === 'footer' ? 'Footer' : 'Template'}</h3>
      {zone === 'template' && editingAfterPage && otherPageSections('before', beforePage)}
      {zone === 'template' && productLayout}
      <ol className="space-y-1.5">{sections.map((section, index) => {
      if (sectionZone(section) !== zone) return null;
      const title = storefrontSectionCatalog.find((item) => item.type === section.type)?.name ?? section.type;
      return <li key={section.id} draggable onDragStart={() => setDragging(section.id)} onDragOver={(event) => event.preventDefault()} onDrop={() => moveDrop(section.id)} onDragEnd={() => setDragging(null)}>
        <div className={`flex items-center gap-1 rounded-lg border ${selectedId === section.id ? 'border-[#ed987e] bg-[#fff1ec]' : 'border-[#e7e3e0] bg-white'} ${!section.enabled ? 'opacity-50' : ''}`}>
          <button type="button" onClick={() => { setSelectedId(section.id); setPanel('sections'); }} className="min-w-0 flex-1 px-3 py-2.5 text-left text-sm"><span className="block truncate font-medium">{title}</span><span className="mt-0.5 block truncate text-[10px] text-[#888]">{String(section.settings.heading || section.settings.eyebrow || (section.type === 'rich-text' ? '' : section.settings.text) || '')}</span></button>
          <button type="button" aria-label={`${section.enabled ? 'Hide' : 'Show'} ${title}`} onClick={() => update(sections.map(item => item.id === section.id ? { ...item, enabled: !item.enabled } : item))} className="p-1 text-[#777]">{section.enabled ? <Eye size={14}/> : <EyeOff size={14}/>}</button>
          <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0 || sectionZone(sections[index - 1]!) !== zone} aria-label={`Move ${title} up`} className="p-1 text-[#777] disabled:opacity-30"><ArrowUp size={14} /></button><button type="button" onClick={() => moveSection(index, 1)} disabled={index === sections.length - 1 || sectionZone(sections[index + 1]!) !== zone} aria-label={`Move ${title} down`} className="mr-2 p-1 text-[#777] disabled:opacity-30"><ArrowDown size={14} /></button>
        </div>
        {!!section.blocks?.length && <ol className="ml-3 mt-1 space-y-1 border-l border-gray-200 pl-2">
          {section.blocks.map((block, blockIndex) => <li key={block.id} className="flex items-center gap-1 rounded border border-gray-200 bg-white" draggable
            onDragStart={event => { event.stopPropagation(); event.dataTransfer.setData('application/x-snapshop-block', block.id); }}
            onDragOver={event => { if (event.dataTransfer.types.includes('application/x-snapshop-block')) { event.stopPropagation(); event.preventDefault(); } }}
            onDrop={event => {
              if (!event.dataTransfer.types.includes('application/x-snapshop-block')) return;
              event.stopPropagation(); event.preventDefault();
              const blocks = section.blocks ?? [];
              const next = moveItem(blocks, blocks.findIndex(item => item.id === event.dataTransfer.getData('application/x-snapshop-block')), blockIndex);
              if (next !== blocks) update(sections.map(item => item.id === section.id ? { ...item, blocks: next } : item));
            }}>
            <button type="button" aria-current={selectedBlockId === block.id || undefined} className="min-w-0 flex-1 truncate p-2 text-left text-xs aria-current:bg-[#fff1ec]" onClick={() => { setSelectedId(section.id); setSelectedBlockId(block.id); }}>
              {String(block.settings.label || block.settings.question || (selectedManifest?.contract.sections[section.type]?.blocks as ContractBlockDefinition[] | undefined)?.find(item => item.type === block.type)?.name || block.type)}
            </button>
            <button type="button" className="p-2 text-gray-600" aria-label={(block.enabled ? 'Hide ' : 'Show ') + block.type}
              onClick={() => update(sections.map(item => item.id === section.id ? { ...item, blocks: item.blocks?.map(child => child.id === block.id ? { ...child, enabled: !child.enabled } : child) } : item))}>
              {block.enabled ? <Eye size={13}/> : <EyeOff size={13}/>}
            </button>
          </li>)}
        </ol>}
      </li>;
    })}</ol>{zone === 'template' && !editingAfterPage && previewPath && otherPageSections('after', afterPage)}
      {zone === 'template' && productLayout && <button type="button" className="w-full rounded-md border border-[#e7e3e0] bg-white py-2 text-xs font-semibold" onClick={() => {
        selectPagePosition('after');
        setPanel('add');
      }}>+ Add section below product</button>}
    </section>)}
  </div>;

  const showProperties = panel === 'sections' && Boolean(selected || productProperties);
  const uploads = <>
    {imageUpload && selected?.type === 'hero' && <div className="mt-5">{imageUpload}</div>}
    {logoUpload && selected?.type === 'header' && <div className="mt-5">{logoUpload}</div>}
  </>;
  return <div data-tools-open={toolsOpen && !fullPreview} data-collapsed={sidebarCollapsed} className="ssc-editor-shell fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#f3f1ef] text-[#17191c]">
    <header className="ssc-editor-topbar z-20 flex h-[64px] shrink-0 items-center gap-4 bg-[#25272a] px-4 text-white shadow-md">
      <Link href="/" aria-label="KwikPages home" className="flex shrink-0 items-center gap-2.5 border-r border-white/20 pr-5"><KwikPagesLogo onDark /></Link>
      <Link href="/online-store" aria-label="Back to dashboard" className="ssc-back flex shrink-0 items-center gap-2 text-sm font-medium text-white/85 hover:text-white"><ArrowLeft size={17} /> <span>Back to dashboard</span></Link>
      <div ref={pagePicker} className="ssc-page-picker relative flex min-w-0 flex-1 items-center justify-center gap-3"><span className="max-w-40 truncate text-xs text-white/55">{storeName}</span><span className="text-white/25">/</span><button type="button" aria-expanded={pagePickerOpen} aria-haspopup="listbox" onClick={() => { setToolsOpen(false); setPagePickerOpen((open) => !open); }} className="flex max-w-56 items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-sm hover:bg-white/10"><span className="truncate">{currentPageTitle}</span><ChevronDown size={15} className={pagePickerOpen ? 'rotate-180 transition-transform' : 'transition-transform'} /></button>
        {pagePickerOpen && <div role="listbox" aria-label="Choose storefront page" className="absolute left-1/2 top-[calc(100%+8px)] z-50 max-h-[min(70vh,560px)] w-80 -translate-x-1/2 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 text-gray-900 shadow-2xl"><input role="searchbox" autoFocus value={pagePickerQuery} onChange={(event) => setPagePickerQuery(event.target.value)} placeholder="Find a page" aria-label="Find a page" className="mb-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#ef8a6c]"/><div className="space-y-0.5">{pagePickerItems.filter((item) => item.title.toLowerCase().includes(pagePickerQuery.toLowerCase())).map((item) => <button role="option" aria-selected={currentPageTitle === item.title} key={`${item.path}:${item.title}`} type="button" onClick={() => previewStorePage(item.path, item.title)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${currentPageTitle === item.title ? 'bg-[#fff1ec] font-semibold' : 'hover:bg-gray-50'}`}><span className="truncate">{item.title}</span><span className="ml-2 shrink-0 text-[10px] text-gray-400">{item.icon}</span></button>)}{pagePickerItems.filter((item) => item.title.toLowerCase().includes(pagePickerQuery.toLowerCase())).length === 0 && <p className="px-3 py-5 text-center text-xs text-gray-500">No matching storefront pages.</p>}</div><p className="mt-2 border-t border-gray-100 px-3 pt-2 text-[10px] leading-4 text-gray-500">Choose a page or template to edit its sections.</p></div>}
      </div>
      <div className="ssc-viewport-buttons ml-auto flex items-center gap-1 border-r border-white/20 pr-3">{viewportButton('desktop', 'Desktop', Monitor)}{viewportButton('tablet', 'Tablet', Tablet)}{viewportButton('mobile', 'Mobile', Smartphone)}</div>
      <div className="ssc-history-buttons flex items-center gap-1 border-r border-white/20 pr-3"><button type="button" onClick={undo} disabled={!history.length} title="Undo (Ctrl/⌘ Z)" aria-label="Undo (Ctrl/⌘ Z)" className="grid size-8 place-items-center text-white/75 disabled:text-white/30"><Undo2 size={17} /></button><button type="button" onClick={redo} disabled={!future.length} title="Redo (Ctrl/⌘ Shift Z)" aria-label="Redo (Ctrl/⌘ Shift Z)" className="grid size-8 place-items-center text-white/75 disabled:text-white/30"><Redo2 size={17} /></button></div>
      <span role="status" className="hidden max-w-44 truncate text-xs text-white/75 xl:block">{isPending ? 'Saving…' : notice || (saved ? 'Saved draft' : 'Unsaved changes')}</span>
      <span className="hidden rounded border border-white/25 px-2 py-1 text-xs lg:inline">{saved && publishedVersion === editorVersion ? 'Live' : 'Draft'}</span>
      <div className="ssc-preview-tools flex items-center gap-1">
      <button type="button" aria-label="Select elements in preview" aria-pressed={inspectorEnabled && !fullPreview} disabled={fullPreview} onClick={() => setInspectorEnabled(value => !value)} className="grid size-8 place-items-center rounded hover:bg-white/10 aria-pressed:bg-white/20 disabled:opacity-40"><MousePointer2 size={16}/></button>
      <button type="button" aria-label={fullPreview ? 'Exit fullscreen preview' : 'Fullscreen preview'} aria-pressed={fullPreview} onClick={() => setFullPreview(value => !value)} className="grid size-8 place-items-center rounded hover:bg-white/10">{fullPreview ? <Minimize size={16}/> : <Maximize size={16}/>}</button>
      <details className="relative">
        <summary aria-label="Editor actions" className="grid size-8 cursor-pointer list-none place-items-center rounded hover:bg-white/10"><MoreHorizontal size={19}/></summary>
        <div className="absolute right-0 z-50 mt-2 grid w-52 gap-1 rounded-lg bg-white p-2 text-sm text-gray-900 shadow-lg">
          <button type="button" className="rounded p-2 text-left hover:bg-gray-100" onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); setShortcutsOpen(true); }}>Keyboard shortcuts</button>
          <Link className="rounded p-2 hover:bg-gray-100" href="/online-store/code">Edit theme code</Link>
          <button type="button" className="rounded p-2 text-left hover:bg-gray-100" onClick={event => { event.currentTarget.closest('details')?.removeAttribute('open'); setPanel('studio'); setStudioPanel('translations'); setToolsOpen(true); setSidebarCollapsed(false); }}>Edit default theme content</button>
          <Link className="rounded p-2 hover:bg-gray-100" href="/settings/checkout">Checkout settings</Link>
          <Link className="rounded p-2 hover:bg-gray-100" href="/help/edit-and-publish-themes">Theme editor documentation</Link>
          {publishedVersion != null && <a className="rounded p-2 hover:bg-gray-100" href={storeUrl} target="_blank" rel="noreferrer">View live store</a>}
        </div>
      </details>
      </div>
      {publishedVersion != null ? <a href={storeUrl} target="_blank" rel="noopener noreferrer" aria-label="Open published store in new tab" title="Open store" className="ssc-editor-open-store grid size-9 place-items-center rounded-md text-white/75 hover:bg-white/10"><Eye size={17} /></a> : <button type="button" aria-label="Preview draft store" aria-pressed={fullPreview} onClick={() => { setFullPreview(value => !value); setToolsOpen(false); }} className="ssc-editor-open-store grid size-9 place-items-center rounded-md text-white/75 hover:bg-white/10"><Eye size={17}/></button>}
      <button type="button" onClick={saveDraft} disabled={isPending || saved} data-editor-save title="Save draft (Ctrl/⌘ S)" className="rounded-lg border border-white/25 px-3 py-2 text-sm font-medium hover:bg-white/10 disabled:opacity-45">Save</button>
      <button type="button" onClick={publish} disabled={isPending} className="rounded-lg bg-[#ff9a7a] px-3.5 py-2 text-sm font-semibold text-[#242629] hover:bg-[#ffad93] disabled:opacity-60">{isPending ? 'Working…' : 'Publish'}</button>
    </header>
    {shortcutsOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={() => setShortcutsOpen(false)}>
      <section role="dialog" aria-modal="true" aria-labelledby="shortcut-heading" onClick={event => event.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl">
        <button type="button" aria-label="Close keyboard shortcuts" autoFocus onClick={() => setShortcutsOpen(false)} className="float-right p-1"><X size={18}/></button>
        <h2 id="shortcut-heading" className="mb-3 font-semibold">Keyboard shortcuts</h2>
        <dl className="grid grid-cols-2 gap-2 text-sm"><dt>Save draft</dt><dd>Ctrl / ? + S</dd><dt>Undo</dt><dd>Ctrl / ? + Z</dd><dt>Redo</dt><dd>Ctrl / ? + Shift + Z</dd><dt>Exit fullscreen</dt><dd>Esc</dd></dl>
      </section>
    </div>}
    {blockPickerOpen && <div className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4" onClick={() => setBlockPickerOpen(false)}>
      <section aria-modal="true" role="dialog" aria-labelledby="block-picker-title" className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl" onClick={event => event.stopPropagation()}>
        <button type="button" aria-label="Close block picker" className="float-right p-1" onClick={() => setBlockPickerOpen(false)}><X size={18}/></button>
        <h2 id="block-picker-title" className="font-semibold">Add a block</h2>
        <input autoFocus type="search" aria-label="Search blocks" placeholder="Search blocks" value={blockQuery} onChange={event => setBlockQuery(event.target.value)} className={fieldClass}/>
        <div className="mt-2 grid gap-1">
          {blockDefinitions.filter(definition => definition.name.toLowerCase().includes(blockQuery.trim().toLowerCase())).map(definition => <button key={definition.type} type="button" disabled={!canAddBlock(definition)} className="rounded p-2 text-left text-sm hover:bg-[#fff1ec] disabled:opacity-40" onClick={() => addBlock(definition)}>{definition.name}</button>)}
        </div>
      </section>
    </div>}
    {toolsOpen && notice && <p role="status" className="max-h-16 overflow-y-auto bg-white px-4 py-2 text-xs lg:hidden">{notice}</p>}
    <div data-full-preview={fullPreview} className="ssc-workbench flex min-h-0 flex-1 data-[full-preview=true]:[&>nav]:hidden data-[full-preview=true]:[&>aside]:hidden">
      <nav className="ssc-editor-rail z-10 flex w-[84px] shrink-0 flex-col items-center gap-1.5 bg-[#202225] py-3 text-white" aria-label="Editor tools">{navItems.map(({ id, label, Icon }) => <button key={id} type="button" onClick={() => { setPagePickerOpen(false);
        setToolsOpen(window.matchMedia('(max-width: 1023px)').matches && (panel !== id || !toolsOpen));
        setSidebarCollapsed(window.matchMedia('(min-width: 1024px)').matches && panel === id && !sidebarCollapsed);
        if (id === 'history') openHistory(); else { setPanel(id); if (id !== 'sections') setSelectedId(null); } }} aria-pressed={panel === id} aria-controls="editor-panel" className={`flex min-h-[62px] w-[68px] flex-col items-center justify-center gap-1.5 rounded-xl ${panel === id ? 'bg-[#ff9a7a] text-[#242629]' : 'text-white/75 hover:bg-white/10'}`}><Icon size={19} /><span className="text-[10px] font-medium">{label}</span></button>)}<Link href="/online-store/code" className="flex min-h-[62px] w-[68px] flex-col items-center justify-center gap-1.5 rounded-xl text-white/75 hover:bg-white/10"><Code2 size={19} /><span className="text-[10px] font-medium">Code</span></Link></nav>
      <aside id="editor-panel" aria-label="Editor settings" className="ssc-editor-sidebar z-10 w-[min(350px,34vw)] shrink-0 overflow-y-auto border-r border-[#e5e1de] bg-[#fbfaf9] px-4 py-5">
        <button type="button" className="ssc-close-panel float-right grid size-11 place-items-center rounded-lg bg-white" aria-label="Close panel" onClick={() => { setToolsOpen(false); setSidebarCollapsed(true); }}><X size={18}/></button>
        <div className="mb-5"><h1 className="text-[19px] font-semibold tracking-tight">{panel === 'sections' ? selected ? 'Edit section' : 'Edit store' : panel === 'add' ? 'Elements' : panel === 'theme' ? 'Theme' : panel === 'pages' ? 'Pages' : panel === 'apps' ? 'Apps' : panel === 'filters' ? 'Catalog filters' : panel === 'studio' ? 'Theme content' : panel === 'cart' ? 'Cart' : panel === 'history' ? 'Version history' : 'Settings'}</h1><p className="mt-1 text-xs leading-5 text-[#717477]">{panel === 'filters' ? 'Choose the filter layout and options shown on product and collection pages.' : panel === 'sections' ? 'Select, arrange, and customize your storefront sections.' : 'Manage your online store.'}</p></div>
        {panel === 'sections' && activePresentationKey && <div className={productProperties ? 'mb-4 hidden space-y-3 xl:block' : 'mb-4 space-y-3'}>
          {checkoutPage && <Link href="/settings/checkout" className="block rounded-lg border border-[#e5e1de] bg-white px-3 py-2 text-xs font-medium underline-offset-4 hover:underline">Manage checkout fields and payment flow</Link>}
          <PageAppearanceFields key={activePresentationKey} value={activePresentation} schemes={appearance.colorSchemes} product={commerceSlot?.type === 'product'}
            catalog={Boolean(previewPath && /^\/(products$|collections\/|search$)/.test(previewPath)) || commerceSlot?.type === 'collection'}
            onChange={value => changePagePresentation(activePresentationKey, value)}/>
        </div>}
        {panel === 'sections' && <>
          <div className={showProperties ? 'hidden xl:block' : undefined}>{sectionTree}</div>
          {showProperties && <div className="xl:hidden">{propertyPanel}{!productProperties && uploads}</div>}
        </>}
        {panel === 'add' && <ElementLibrary onRemove={id => changeLibrary(library.filter(item => item.id !== id))} available={availableDesigns} sections={sections} onInsert={addDesign} onBack={() => setPanel('sections')}
            preview={design => <StorefrontCanvas embedded sections={[design.saved ?? { id: 'preview', type: design.type, enabled: true, settings: design.settings }]}
              storeName={storeName} products={products} collections={collections} pages={pages}
              policies={policyLinks.filter(item => item.visible)} menuItems={headerMenuItems}
              contact={contact} base={'/shop/' + encodeURIComponent(storeSlug)} theme={designValue.split(':')[0]}
              themeLayout={designValue.split(':')[1]} appearance={appearance} interactive />}/>}
        {panel === 'theme' && <div className="space-y-3"><div className="rounded-xl border border-[#e5e1de] bg-white p-4"><p className="text-xs text-[#777]">Storefront theme</p><label className="mt-2 block text-xs font-medium">Pretty N’ Pink layout<select value={designValue} onChange={(event) => changeDesign(event.target.value)} className={fieldClass}>{fashionLayouts.map((layout) => <option key={layout.value} value={`fashion-snapshop:${layout.value}`}>{layout.label}</option>)}</select></label><p className="mt-2 text-xs leading-5 text-[#777]">Pretty N’ Pink runs on the shared KwikPages storefront engine. Its sections, catalog, product pages, cart and checkout use the same platform services.</p><div className="mt-4 space-y-3">
          {appearanceGroups.map(group => <details key={group.name} className="rounded-lg border border-[#e5e1de] bg-white p-3" open={group.name === 'Typography' || undefined}>
            <summary className="cursor-pointer text-sm font-semibold">{group.name}</summary>
            <div className="mt-3"><ContractSettingFields definitions={group.fields} values={appearanceFields} onChange={(key, value) => changeAppearance(key as keyof StorefrontAppearance, value)}/></div>
            {group.name === 'Logo and favicon' && logoUpload && <div className="mt-3">{logoUpload}</div>}
            {group.name === 'Colors' && <div className="mt-3"><ColorSchemes appearance={appearance} change={value => changeAppearance('colorSchemes', value)}/></div>}
          </details>)}
        </div>{selectedManifest && <p className="mt-2 text-[11px] font-semibold text-[#7c4d3d]">{selectedManifest.features.join(' · ')}</p>}<button type="button" onClick={saveDraft} disabled={isPending || (!designDirty && saved)} className="mt-3 w-full rounded-lg bg-[#ff9a7a] px-3 py-2 text-sm font-semibold disabled:opacity-45">Save theme settings</button></div>{customCodeActive && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">Published Liquid or CSS overrides the visual section renderer on the live storefront. Review the theme code before publishing these layout changes.</p>}<Link href="/online-store/code" className="block rounded-lg border border-[#ddd9d6] bg-white px-3 py-2 text-center text-sm font-medium">Edit theme code</Link></div>}
        {panel === 'theme' && <section className="ssc-appearance-card rounded-xl p-4"><div><h2 className="text-sm font-semibold">Header design</h2><p className="mt-1 text-[11px] leading-4 text-[#777]">Choose how your shared storefront header is arranged on every shopping page.</p></div><button type="button" onClick={openAnnouncementSettings} className="mt-3 w-full rounded-lg border border-[#e5e1de] bg-white px-3 py-2.5 text-left text-xs font-semibold hover:bg-[#fff7f4]">{sections.some((section) => section.type === 'announcement') ? 'Edit announcement bar' : 'Add announcement bar'}<span className="mt-1 block text-[10px] font-normal text-[#777]">Announcement text, colors, alignment, and scrolling</span></button><label className="mt-3 block text-xs font-medium">Desktop layout<select value={appearance.headerLayout} onChange={(event) => changeAppearance('headerLayout', event.target.value as StorefrontAppearance['headerLayout'])} className={fieldClass}><option value="logo-left">Logo left</option><option value="logo-center">Logo centered</option><option value="stacked">Logo above navigation</option></select></label><label className="mt-3 block text-xs font-medium">Header height <span className="float-right text-[#777]">{appearance.headerHeight}px</span><input type="range" min="56" max="104" step="4" value={appearance.headerHeight} onChange={(event) => changeAppearance('headerHeight', Number(event.target.value))} className="ssc-editor-range mt-2 w-full"/></label><div className="mt-3 grid grid-cols-2 gap-2">{([{ key: 'headerBorder', label: 'Bottom border' }, { key: 'showSearch', label: 'Search icon' }, { key: 'showBag', label: 'Shopping bag' }, { key: 'showAccount', label: 'Account icon' }] as const).map(({ key, label }) => <label key={key} className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#e5e1de] bg-white px-3 py-2.5 text-xs font-medium">{label}<input type="checkbox" checked={appearance[key]} onChange={(event) => changeAppearance(key, event.target.checked)} className="size-4 rounded accent-[#ef8a6c]"/></label>)}</div><div className="mt-4 rounded-lg border border-[#e9e3df] bg-white px-3 py-2 text-[10px] leading-4 text-[#777]">Mobile logo alignment and side menu position are edited in the Header section. The selected desktop layout and icon options apply across storefront pages.</div></section>}
        {panel === 'pages' && <div className="space-y-4"><div><h2 className="mb-2 text-[10px] font-semibold uppercase tracking-[.14em] text-[#888]">Storefront templates</h2><input role="searchbox" value={pagePickerQuery} onChange={(event) => setPagePickerQuery(event.target.value)} placeholder="Search pages and products" aria-label="Search pages and products" className={fieldClass}/><div className="mt-2 space-y-1">{pagePickerItems.filter((item) => item.title.toLowerCase().includes(pagePickerQuery.toLowerCase())).map((item) => <button key={`${item.path}:${item.title}`} type="button" onClick={() => previewStorePage(item.path, item.title)} className={`block w-full rounded-lg border px-3 py-2.5 text-left text-xs font-medium ${currentPageTitle === item.title ? 'border-[#ed987e] bg-[#fff1ec]' : 'border-[#e5e1de] bg-white hover:bg-gray-50'}`}>{item.title}<span className="mt-1 block text-[10px] font-normal text-[#888]">{item.path ? 'Edit page template' : 'Editable homepage layout'}</span></button>)}</div></div><div className="border-t border-[#e5e1de] pt-3"><h2 className="mb-2 text-[10px] font-semibold uppercase tracking-[.14em] text-[#888]">Custom content pages</h2><div className="space-y-1">{contentPages.map((page) => <button key={page.handle} type="button" onClick={() => selectPage(page)} className={`block w-full rounded-lg border px-3 py-2.5 text-left text-xs font-medium ${currentPageHandle === page.handle ? 'border-[#ed987e] bg-[#fff1ec]' : 'border-[#e5e1de] bg-white hover:bg-gray-50'}`}>{page.title}<span className="mt-1 block text-[10px] font-normal text-[#888]">{page.published ? 'Published' : 'Draft'} · visual editor</span></button>)}</div></div>
          {policyLinks.length > 0 && <section className="mt-4 border-t border-[#e5e1de] pt-3"><h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#717477]">Footer policies</h2><div className="space-y-1">{policyLinks.map((policy) => <div key={policy.id} className="flex items-center justify-between rounded-lg border border-[#e5e1de] bg-white px-3 py-2"><span className="min-w-0 truncate text-sm">{policy.title}</span><button type="button" onClick={() => togglePolicyLink(policy)} disabled={isPending} aria-label={`${policy.visible ? 'Hide' : 'Show'} ${policy.title} in footer`} title={policy.visible ? 'Hide from footer' : 'Show in footer'} className="ml-2 rounded p-1.5 text-[#555] hover:bg-[#f3f1ef] disabled:opacity-50">{policy.visible ? <Eye size={16} /> : <EyeOff size={16} />}</button></div>)}</div><p className="mt-2 text-[11px] text-[#888]">Use the eye to show or hide each published policy link in your storefront footer.</p></section>}
          <Link href="/content" className="mt-3 block rounded-lg border border-[#ddd9d6] bg-white px-3 py-2 text-center text-sm font-medium">Manage content pages</Link><Link href="/settings/policies" className="block rounded-lg border border-[#ddd9d6] bg-white px-3 py-2 text-center text-sm font-medium">Manage policies</Link></div>}
        {panel === 'cart' && <div className="space-y-4">
          <div><h2 className="text-base font-semibold">Cart behavior</h2><p className="mt-1 text-xs leading-5 text-[#777]">These settings are shared across this theme and its storefront pages.</p></div>
          <label className="block text-xs font-medium">Cart display<select value={cartDraft.mode} onChange={(event) => changeCartSetting('mode', event.target.value as StorefrontCartSettings['mode'])} className={fieldClass}><option value="page">Dedicated page</option><option value="drawer">Slide-in drawer</option><option value="popout">Pop-out panel</option></select></label>
          {cartDraft.mode === 'drawer' && <label className="block text-xs font-medium">Drawer position<select value={cartDraft.drawerPosition} onChange={(event) => changeCartSetting('drawerPosition', event.target.value as StorefrontCartSettings['drawerPosition'])} className={fieldClass}><option value="right">Right</option><option value="left">Left</option></select></label>}
          {cartDraft.mode !== 'page' && <label className="block text-xs font-medium">Open animation<select value={cartDraft.openAnimation} onChange={(event) => changeCartSetting('openAnimation', event.target.value as StorefrontCartSettings['openAnimation'])} className={fieldClass}><option value="slide">Slide</option><option value="fade">Fade</option><option value="none">None</option></select></label>}
          {cartDraft.mode !== 'page' && <label className="flex items-center justify-between rounded-lg border border-[#e4e0dd] bg-white px-3 py-2 text-xs font-medium">Show page overlay<input type="checkbox" checked={cartDraft.overlay} onChange={(event) => changeCartSetting('overlay', event.target.checked)} className="accent-[#ef8a6c]" /></label>}
          {[
            ['autoOpenAfterAdd', 'Open cart after adding a product'], ['continueShopping', 'Show continue shopping'],
            ['showRecommendations', 'Recommend other products'], ['showQuantityControls', 'Show quantity controls'],
          ].map(([key, label]) => <label key={key} className="flex items-center justify-between rounded-lg border border-[#e4e0dd] bg-white px-3 py-2 text-xs font-medium">{label}<input type="checkbox" checked={Boolean(cartDraft[key as keyof StorefrontCartSettings])} onChange={(event) => changeCartSetting(key as keyof StorefrontCartSettings, event.target.checked as never)} className="accent-[#ef8a6c]" /></label>)}
          <ContractSettingFields definitions={[
            { id: 'showCartNote', label: 'Show order note', type: 'checkbox' },
            { id: 'showVendor', label: 'Show vendor', type: 'checkbox' },
            { id: 'showFreeShippingProgress', label: 'Show free shipping progress', type: 'checkbox' },
            { id: 'freeShippingThresholdCents', label: 'Free shipping threshold in minor currency units', type: 'number', min: 0, max: 100000000, step: 1, visible_if: { setting: 'showFreeShippingProgress', equals: true } },
          ]} values={{ ...cartDraft }} onChange={(key, value) => {
            if (key === 'freeShippingThresholdCents' && typeof value === 'number') changeCartSetting(key, Math.round(Math.max(0, Math.min(100000000, value))));
            if ((key === 'showCartNote' || key === 'showVendor' || key === 'showFreeShippingProgress') && typeof value === 'boolean') changeCartSetting(key, value);
          }}/>
          <label className="block text-xs font-medium">Checkout button style<select value={cartDraft.checkoutButtonStyle} onChange={(event) => changeCartSetting('checkoutButtonStyle', event.target.value as StorefrontCartSettings['checkoutButtonStyle'])} className={fieldClass}><option value="primary">Filled</option><option value="outline">Outline</option></select></label>
          <label className="flex items-center justify-between rounded-lg border border-[#f2b5a1] bg-[#fff5f1] px-3 py-3 text-xs font-semibold">Show PayPal at checkout<input type="checkbox" checked={cartDraft.showPayPalCheckout} onChange={(event) => changeCartSetting('showPayPalCheckout', event.target.checked)} className="accent-[#ef8a6c]" /></label>
          <p className="-mt-1 text-[11px] leading-4 text-[#777]">Customers see PayPal after you connect your PayPal account in Settings → Payments and enable checkout there. Card fields appear only when PayPal approves them.</p>
          <p className="rounded-lg bg-[#f1efed] p-3 text-xs leading-5 text-[#686868]">Checkout applies discount codes and the shipping and tax rates configured for your store.</p>
        </div>}
        {panel === 'history' && <div className="space-y-3"><div><h2 className="text-sm font-semibold">Version history</h2><p className="mt-1 text-xs leading-5 text-[#777]">Saved drafts, published versions, and restored snapshots for this theme.</p></div>{isPending && revisions.length === 0 ? <p className="rounded-lg border border-[#e5e1de] bg-white p-3 text-xs text-[#777]">Loading versions…</p> : revisions.length === 0 ? <p className="rounded-lg border border-[#e5e1de] bg-white p-3 text-xs text-[#777]">No saved versions yet. Save a draft to start version history.</p> : revisions.map((revision) => <article key={revision.id} className="rounded-xl border border-[#e5e1de] bg-white p-3"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold">Version {revision.revision_number}</span><span className="rounded-full bg-[#f3f1ef] px-2 py-1 text-[10px] capitalize text-[#666]">{revision.revision_type}</span></div><p className="mt-1 text-xs text-[#555]">{revision.description}</p><p className="mt-1 text-[10px] text-[#888]">{new Date(revision.created_at).toLocaleString()}</p><button type="button" onClick={() => restoreRevision(revision.id)} disabled={!saved || isPending} className="mt-3 w-full rounded-lg border border-[#e5e1de] px-3 py-2 text-xs font-medium hover:bg-[#faf8f6] disabled:cursor-not-allowed disabled:opacity-50">Restore as draft</button></article>)}</div>}
        {panel === 'apps' && <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
          <h2 className="text-sm font-semibold">App embeds</h2>
          {hasWishlist ? <><label className="flex items-center justify-between gap-2 text-xs">Wishlist launcher<input type="checkbox" checked={wishlistEmbed} onChange={event => changeWishlistEmbed(event.target.checked)}/></label><p className="text-xs text-gray-600">Add the Wishlist app block to a featured products section so shoppers can save products.</p></>
            : <p className="text-xs text-gray-600">Install Wishlist to enable its storefront launcher and product block.</p>}
          <Link href="/apps/installed" className="inline-block text-xs font-medium text-[#b75539]">Manage installed apps</Link>
        </div>}
        {panel === 'studio' && <div className="space-y-4">
          <label className="block text-xs font-medium">Theme content<select className={fieldClass} value={studioPanel} onChange={event => setStudioPanel(event.target.value as typeof studioPanel)}>
            <option value="templates">Template assignments</option><option value="metafields">Metafields</option><option value="translations">Translations</option><option value="blogs">Blogs</option>
          </select></label>
          {studioPanel === 'translations' && <label className="block text-xs font-medium">Preview locale<select className={fieldClass} value={previewLocale} onChange={event => setPreviewLocale(event.target.value)}>
            {[...new Set(['en', ...Object.keys(studio.translations)])].sort().map(locale => <option key={locale} value={locale}>{locale}</option>)}
          </select></label>}
          <ThemeStudioSettings panel={studioPanel} studio={studio} resources={{ store: [{ label: storeName, value: 'store' }],
            product: products.map(item => ({ label: item.title, value: item.id })), collection: collections.map(item => ({ label: item.title, value: item.handle })),
            page: pages.map(item => ({ label: item.title, value: item.handle })),
          }} change={changeStudio} openTemplate={(key, label) => selectPage({ handle: key, title: label })}/>
        </div>}
        {panel === 'filters' && <section className="space-y-4"><div className="rounded-xl border border-[#e5e1de] bg-white p-3"><label className="block text-xs font-semibold">Filter layout<select value={catalogFilters.layout} onChange={(event) => changeCatalogFilters({ ...catalogFilters, layout: event.target.value as CatalogFilterSettings['layout'] })} className={fieldClass}><option value="collapsible">Collapsible filter bar</option><option value="inline">Inline filter toolbar</option><option value="sidebar">Sidebar filters</option></select></label><p className="mt-2 text-[10px] leading-4 text-[#777]">This layout applies to the Products page and every collection page.</p></div><div className="rounded-xl border border-[#e5e1de] bg-white p-3"><h2 className="text-xs font-semibold">Visible filters</h2><p className="mb-3 mt-1 text-[10px] leading-4 text-[#777]">Turn options on or off, then use the arrows to reorder visible filters.</p><div className="space-y-2">{catalogFilterKeys.map((key) => { const labels: Record<CatalogFilterKey, string> = { vendor: 'Brand / vendor', type: 'Product type', category: 'Category / tag', availability: 'Availability', size: 'Size', color: 'Color', price: 'Price range' }; const enabled = catalogFilters.filters.includes(key); const visibleIndex = catalogFilters.filters.indexOf(key); return <div key={key} className="flex items-center justify-between gap-2 rounded-lg border border-[#ece8e5] px-2.5 py-2"><label className="flex min-w-0 items-center gap-2 text-xs font-medium"><input type="checkbox" checked={enabled} onChange={(event) => changeCatalogFilters({ ...catalogFilters, filters: event.target.checked ? [...catalogFilters.filters, key] : catalogFilters.filters.filter((item) => item !== key) })} className="accent-[#ef8a6c]"/><span>{labels[key]}</span></label><span className="flex shrink-0"><button type="button" aria-label={`Move ${labels[key]} up`} disabled={visibleIndex <= 0} onClick={() => { const next = [...catalogFilters.filters]; const at = next.indexOf(key); if (at > 0) [next[at - 1], next[at]] = [next[at]!, next[at - 1]!]; changeCatalogFilters({ ...catalogFilters, filters: next }); }} className="px-1 text-xs text-gray-500 disabled:opacity-30">↑</button><button type="button" aria-label={`Move ${labels[key]} down`} disabled={visibleIndex < 0 || visibleIndex >= catalogFilters.filters.length - 1} onClick={() => { const next = [...catalogFilters.filters]; const at = next.indexOf(key); if (at >= 0 && at < next.length - 1) [next[at], next[at + 1]] = [next[at + 1]!, next[at]!]; changeCatalogFilters({ ...catalogFilters, filters: next }); }} className="px-1 text-xs text-gray-500 disabled:opacity-30">↓</button></span></div>; })}</div></div><label className="flex items-center justify-between rounded-lg border border-[#e5e1de] bg-white px-3 py-2 text-xs font-medium">Show sorting options<input type="checkbox" checked={catalogFilters.showSort} onChange={(event) => changeCatalogFilters({ ...catalogFilters, showSort: event.target.checked })} className="accent-[#ef8a6c]" /></label><div className="rounded-lg bg-[#f1efed] p-3 text-[10px] leading-4 text-[#666]">Products, collections, and product details are powered by the Pretty N’ Pink storefront engine. Filter settings are saved with the theme and appear after publishing.</div></section>}
        {panel === 'settings' && <div className="space-y-2">{[['', 'Store details'], ['brand', 'Brand'], ['domains', 'Domains'], ['policies', 'Policies'], ['locations', 'Locations']].map(([slug, label]) => <Link key={label} href={slug ? `/settings/${slug}` : '/settings'} className="block rounded-lg border border-[#e5e1de] bg-white px-3 py-2.5 text-sm font-medium">{label}</Link>)}</div>}
      </aside>
      {paidWidgetPrompt && <div className="fixed inset-0 z-[130] grid place-items-center bg-[#201713]/45 p-4 backdrop-blur-[3px]" role="presentation" onClick={() => setPaidWidgetPrompt(false)}><section role="dialog" aria-modal="true" aria-labelledby="ratings-plan-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl border border-white bg-white p-6 shadow-2xl"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#a94a2e]">Paid plan feature</p><h2 id="ratings-plan-title" className="mt-2 text-xl font-semibold">Add product ratings</h2></div><button type="button" aria-label="Close" onClick={() => setPaidWidgetPrompt(false)} className="rounded-full p-2 text-gray-500 hover:bg-gray-100"><X size={17}/></button></div><p className="mt-3 text-sm leading-6 text-gray-600">The product ratings widget is available on a paid plan. Once enabled, you can edit the rating, review count, and customer review text for product pages.</p><Link href="/billing-plan" className="mt-5 flex justify-center rounded-lg bg-[#FFA07A] px-4 py-3 text-sm font-semibold text-[#3b251d] hover:bg-[#f28d68]">View paid plans</Link><button type="button" onClick={() => setPaidWidgetPrompt(false)} className="mt-2 w-full rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">Got it</button></section></div>}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#e9e7e5] p-3 md:p-4"><div className="mb-2 flex items-center justify-between px-1 text-xs text-[#66696d]"><span role="status" className="inline-flex min-w-0 items-center gap-1.5"><span className={`size-1.5 rounded-full ${saved ? 'bg-emerald-500' : 'bg-amber-500'}`} />{notice || (saved ? `Draft v${editorVersion} saved` : 'Previewing unsaved changes')}</span><span className="hidden sm:inline">{viewport[0]!.toUpperCase() + viewport.slice(1)} preview</span></div>{commerceSlot?.type === 'product' && previewPath && currentPageHandle && <label className="mb-2 flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs">Preview product
        <select className="max-w-52 rounded border border-gray-200 bg-white p-1" value={draftProductItem?.id ?? ''} onChange={event => setProductSample({ template: currentPageHandle, id: event.target.value })}>
          {products.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </label>}{currentPageHandle?.startsWith('article:') && blogArticles.length > 0 && !previewPath && <label className="mb-2 flex items-center gap-2 rounded border border-gray-200 bg-white px-2 text-xs">Preview article<select className="p-2" value={articlePreview?.handle ?? ''} onChange={event => setContextId(event.target.value)}>{blogArticles.map(page => <option key={page.handle} value={page.handle}>{page.title}</option>)}</select></label>}{commerceSlot && !previewPath && <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs">
        {(commerceSlot.type === 'product' || commerceSlot.type === 'collection') && <label className="flex items-center gap-2">Preview with
          <select className="max-w-52 rounded border border-gray-200 bg-white p-1" value={contextProduct?.id ?? contextCollection?.handle ?? ''} onChange={event => setContextId(event.target.value)}>
            {(commerceSlot.type === 'product' ? resources.product : resources.collection)?.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
            {!contextProduct && !contextCollection && <option value="">No published items</option>}
          </select>
        </label>}
        <span>Changes apply to this template.</span>
        <button type="button" className="rounded-lg bg-brand-500 px-3 py-2 font-semibold" onClick={() => { setPanel('add'); setToolsOpen(true); setSidebarCollapsed(false); }}>Add element</button>
      </div>}{customCodeActive && !previewPath && <p className="mb-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">The live storefront uses published custom theme code. This canvas previews the visual section layout.</p>}<div data-device={viewport} className="ssc-editor-preview-stage flex min-h-0 flex-1 items-start justify-center overflow-auto rounded-xl border border-[#dedbd8] bg-white p-2 shadow-[0_5px_24px_rgba(25,25,25,.10)]">
          <div ref={previewRef} data-device={viewport} className="ssc-editor-device-preview bg-white">
            <div className="ssc-editor-preview-screen">
              <iframe ref={previewIframeRef} onLoad={({ currentTarget }) => {
                  hidePreviewScrollbar(currentTarget);
                  currentTarget.contentWindow?.postMessage({ channel: previewChannel, type: 'request-ready' }, window.location.origin);
                }} title={`${currentPageTitle} draft preview`} src="/theme-editor-preview" className="ssc-editor-preview-frame block w-full border-0"/>
            </div>
          </div></div></main>
      {showProperties && !fullPreview && !sidebarCollapsed && <aside aria-label={productProperties ? "Product settings" : "Section settings"} className="hidden w-[min(320px,25vw)] shrink-0 overflow-y-auto border-l border-[#e5e1de] bg-[#fbfaf9] p-4 xl:block">{propertyPanel}{!productProperties && uploads}</aside>}
      {puckOpen && <PuckSectionComposer sections={sections.filter(section => sectionZone(section) === 'template')} onClose={() => setPuckOpen(false)} onApply={(next) => { const layout = withSharedSections(next, sections); if (layout.length > 30 || (commerceSlot && next.some(section => !commerceSlot.allowed.includes(section.type)))) { setNotice('This template cannot use the proposed layout.'); return; } update(layout); setNotice('Puck layout applied. Save to keep these changes.'); setPanel('sections'); }}/>} 
    </div>
  </div>;
}
