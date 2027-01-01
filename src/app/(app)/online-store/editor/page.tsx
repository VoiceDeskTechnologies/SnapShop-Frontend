import { isPageLayoutKey, type PagePresentations } from '@/lib/storefront-page-layout';
import { ErrorState, describeApiError } from '@/components/ui/ui';
import { removeStorefrontHero, removeStorefrontLogo } from '@/app/actions';
import { StorefrontImageUpload } from '@/components/storefront/storefront-image-upload';
import { ThemeStudioSchema, resolveCommerceSlot } from '@snapshop/theme-contract';
import type { EditorInstalledApp } from '@/lib/editor-apps';
import { VisualEditor } from './visual-editor';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';
import { getStorefrontUrl } from '@/lib/storefront-url';
import { defaultStorefrontAppearance, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import { createDefaultStorefrontSections, createFashionThemeSections, sectionZone, withSharedSections, type StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { defaultCatalogFilterSettings, resolveCatalogFilterSettings } from '@/lib/catalog-filter-settings';
import type { CanvasProduct } from '@/components/storefront/storefront-canvas';

interface StorefrontState {
  draft: { headline: string; description: string; design?: StorefrontDesign; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; catalogFilters?: unknown; heroImageId?: string; heroImageAlt?: string; logoImageId?: string; logoImageAlt?: string; announcement?: { text: string; motion: 'still' | 'scroll' }; sections?: StorefrontSection[]; pageSections?: Record<string, StorefrontSection[]> };
  published_at: string | null;
}
interface ProductList { items: { id: string; handle: string; title: string; vendor?: string | null; product_type: 'physical' | 'digital'; price_cents: number | null; image_id: string | null; tags: string[]; variants?: CanvasProduct['variants'] }[] }
interface ContentList { items: { handle: string; title: string; body: string; published_title: string | null; published_at: string | null }[] }
interface PolicyList { items: { id: string; handle: string; title: string; published_title: string | null; published_body: string | null; published_at: string | null; show_in_footer: boolean }[] }
interface ContactDetails { contact: { email: string | null; phone: string | null; address: string | null; show_on_storefront?: boolean } }
interface ThemeCode { items: { path: string; published: string | null }[] }
interface ThemeEditorConfig { installedApps?: EditorInstalledApp[]; storefrontApps?: string[]; theme: { id: string; slug: string; version: string }; config: { contractVersion: number; themeId: string; themeVersion: string; settings: Record<string, unknown>; templates: Record<string, { name?: string; sections: StorefrontSection[] }>; sectionGroups: Record<string, { sections: StorefrontSection[] }>; appEmbeds: unknown[]; sourceVersion: number; metadata: { migrationWarnings?: string[]; legacySnapshot?: unknown } } | null; version: number; publishedVersion: number | null; publishedAt: string | null; migrationWarnings: string[]; migrationIssues?: { message: string }[] }

export default async function OnlineStorePage({ searchParams }: { searchParams: Promise<{ preview?: string; panel?: string; app?: string; installed?: string }> }) {
  const { preview, panel, app, installed } = await searchParams;
  const { store } = await getContext();
  const [res, productRes, pageRes, policyRes, contactRes, codeRes, menuRes, collectionRes, editorRes, billingAccessRes, checkoutRes] = await Promise.all([
    api<StorefrontState>(`/stores/${store.id}/storefront`),
    api<ProductList>(`/stores/${store.id}/products?status=active&limit=100&includeVariants=true`),
    api<ContentList>(`/stores/${store.id}/pages`),
    api<PolicyList>(`/stores/${store.id}/policies`),
    api<ContactDetails>(`/stores/${store.id}/settings/contact`),
    api<ThemeCode>(`/stores/${store.id}/theme-code`),
    api<{ items: { id: string; name: string; location: string; is_primary: boolean; items: string | { id: string; label: string; href: string; type: 'home'|'product'|'collection'|'category'|'page'|'blog'|'article'|'external'|'custom'; children: unknown[] }[] }[] }>(`/stores/${store.id}/navigation-menus`),
    api<{ items: { id: string; handle: string; title: string; description: string; status: string; image_asset_id?: string | null }[] }>(`/stores/${store.id}/collections`),
    api<ThemeEditorConfig>(`/stores/${store.id}/theme-editor/config`),
    api<{ hasPaidPlan: boolean }>(`/stores/${store.id}/billing/access`),
    api<{ values: Record<string, string | boolean> }>(`/stores/${store.id}/settings/checkout`),
  ]);
  if (!res.ok) return <ErrorState message={describeApiError(res.status, res.error)} />;
  const base = `/shop/${encodeURIComponent(store.slug)}`;
  const storeUrl = getStorefrontUrl(store.slug);
  const editorConfig = editorRes.ok ? editorRes.data : null;
  const focusedApp = panel === 'apps' && editorConfig?.installedApps?.find(item => item.slug === app);
  const canRemoveBranding = billingAccessRes.ok && billingAccessRes.data.hasPaidPlan;
  const design = (editorConfig?.config?.settings.design as StorefrontDesign | undefined) ?? res.data.draft.design ?? { theme: 'fashion-snapshop', layout: 'bold-streetwear' };
  const defaultSections = design?.theme === 'fashion-snapshop'
    ? createFashionThemeSections(res.data.draft.headline, res.data.draft.description, design.layout, res.data.draft.announcement)
    : createDefaultStorefrontSections(res.data.draft.headline, res.data.draft.description, res.data.draft.announcement);
  let sections = editorConfig?.config?.templates.home?.sections ?? res.data.draft.sections ?? defaultSections;
  const groups = editorConfig?.config?.sectionGroups;
  const top = groups?.header?.sections ?? sections.filter(section => sectionZone(section) === 'header');
  const bottom = groups?.footer?.sections ?? sections.filter(section => sectionZone(section) === 'footer');
  sections = withSharedSections(sections, [...top, ...bottom]);
  sections = sections.map((section) => {
    if (section.type === 'footer' && !canRemoveBranding) section = { ...section, settings: { ...section.settings, showPoweredBy: true } };
    if (section.type === 'header') {
      const logoUrl = res.data.draft.logoImageId ? `/online-store/editor/media/${encodeURIComponent(res.data.draft.logoImageId)}` : '';
      section = { ...section, settings: { ...section.settings, logoUrl, logoAlt: res.data.draft.logoImageAlt || section.settings.logoAlt || store.name } };
    }
    if (section.type !== 'hero') return section;
    const imageUrl = section.settings.imageUrl;
    if (typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')) {
      return { ...section, settings: { ...section.settings, imageUrl: res.data.draft.heroImageId ? `/online-store/editor/media/${encodeURIComponent(res.data.draft.heroImageId)}` : '' } };
    }
    if (!imageUrl && res.data.draft.heroImageId) return { ...section, settings: { ...section.settings, imageUrl: `/online-store/editor/media/${encodeURIComponent(res.data.draft.heroImageId)}` } };
    return section;
  });
  const products = productRes.ok ? productRes.data.items.map((product) => ({
    id: product.handle,
    merchantId: product.id,
    title: product.title,
    vendor: product.vendor,
    price: product.price_cents === null ? 'Price unavailable' : formatMoney(product.price_cents, store.currency.trim()),
    priceCents: product.price_cents,
    href: `${base}/products/${encodeURIComponent(product.handle)}`,
    image: product.image_id ? `/products/${encodeURIComponent(product.id)}/images/${encodeURIComponent(product.image_id)}` : undefined,
    variants: product.variants,
    tags: product.tags,
    productType: product.product_type,
  })) : [];
  const contentPages = pageRes.ok ? pageRes.data.items.map((item) => ({ handle: item.handle, title: item.title, body: item.body, published: Boolean(item.published_at) })) : [];
  const pages = pageRes.ok ? pageRes.data.items.filter((item) => item.published_at).map((item) => ({ handle: item.handle, title: item.published_title ?? item.title })) : [];
  const headerMenu = menuRes.ok ? menuRes.data.items.find((menu) => menu.is_primary && menu.location === 'main') ?? menuRes.data.items.find((menu) => menu.location === 'main') : undefined;
  let headerMenuItems = headerMenu?.items ?? [];
  if (typeof headerMenuItems === 'string') { try { headerMenuItems = JSON.parse(headerMenuItems) as typeof headerMenuItems; } catch { headerMenuItems = []; } }
  const collections = collectionRes.ok ? collectionRes.data.items.filter((item) => item.status === 'active').map(({ id, handle, title, description, image_asset_id }) => ({
    merchantId: id, handle, title, description,
    image: image_asset_id ? `/collections/${encodeURIComponent(id)}/image/${encodeURIComponent(image_asset_id)}` : undefined,
  })) : [];
  const configuredPageLayouts = editorConfig?.config ? Object.fromEntries(Object.entries(editorConfig.config.templates).filter(([key]) => key.startsWith('page:')).map(([key, value]) => [key.slice(5), value.sections])) : {};
  const studio = ThemeStudioSchema.safeParse(editorConfig?.config?.settings.themeStudio ?? {});
  const commerceLayouts = Object.fromEntries(Object.entries(editorConfig?.config?.templates ?? {})
    .filter(([key]) => isPageLayoutKey(key) || resolveCommerceSlot(key) || /^(blog|article):/.test(key) || key === 'password')
    .map(([key, template]) => [key, template.sections]));
  const sharedAnnouncementIds = new Set(top.filter(section => section.type === 'announcement').map(section => section.id));
  const pageSectionLayouts = Object.fromEntries(Object.entries({ ...res.data.draft.pageSections, ...configuredPageLayouts, ...commerceLayouts }).map(([handle, layouts]) => [handle, layouts.map((section) => {
    if (section.type === 'announcement' && !sharedAnnouncementIds.has(section.id)) section = { ...section, settings: { ...section.settings, sectionZone: 'template' } };
    if (section.type === 'footer' && !canRemoveBranding) section = { ...section, settings: { ...section.settings, showPoweredBy: true } };
    if (section.type !== 'hero') return section;
    const imageUrl = section.settings.imageUrl;
    if (typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')) return { ...section, settings: { ...section.settings, imageUrl: res.data.draft.heroImageId ? `/online-store/editor/media/${encodeURIComponent(res.data.draft.heroImageId)}` : '' } };
    if (!imageUrl && res.data.draft.heroImageId) return { ...section, settings: { ...section.settings, imageUrl: `/online-store/editor/media/${encodeURIComponent(res.data.draft.heroImageId)}` } };
    return section;
  })]));
  const policies = policyRes.ok ? policyRes.data.items.filter((item) => item.published_at).map((item) => ({ id: item.id, handle: item.handle, title: item.published_title ?? item.title, body: item.published_body ?? '', visible: item.show_in_footer })) : [];
  const contact = contactRes.ok && contactRes.data.contact.show_on_storefront ? contactRes.data.contact : null;
  const customCodeActive = codeRes.ok && codeRes.data.items.some((file) => file.published !== null);
  const imageUpload = <StorefrontImageUpload title="Banner image" usage="hero" currentImageUrl={res.data.draft.heroImageId ? `/online-store/editor/media/${encodeURIComponent(res.data.draft.heroImageId)}` : undefined} currentAlt={res.data.draft.heroImageAlt ?? ''} removeAction={removeStorefrontHero} />;
  const logoUpload = <StorefrontImageUpload title="Store logo" usage="logo" currentImageUrl={res.data.draft.logoImageId ? `/online-store/editor/media/${encodeURIComponent(res.data.draft.logoImageId)}` : undefined} currentAlt={res.data.draft.logoImageAlt ?? store.name} removeAction={removeStorefrontLogo} />;
  return <VisualEditor initialPagePresentation={editorConfig?.config?.settings.pagePresentation as PagePresentations | undefined} initialPreviewPath={typeof preview === 'string' ? preview : undefined} countryCode={store.country?.trim()} checkoutValues={checkoutRes.ok ? checkoutRes.data.values : undefined} initialStudio={studio.success ? studio.data : undefined} activeStorefrontApps={editorConfig?.storefrontApps} installedApps={editorConfig?.installedApps} initialAppsPanel={panel === 'apps'} focusedAppSlug={focusedApp ? focusedApp.slug : undefined} showInstallConfirmation={installed === '1'} initialAppEmbeds={editorConfig?.config?.appEmbeds} initialLibrary={editorConfig?.config?.sectionGroups.merchantLibrary?.sections} canRemoveBranding={canRemoveBranding} canUsePaidWidgets={canRemoveBranding} catalogFilterSettings={resolveCatalogFilterSettings(res.data.draft.catalogFilters ?? defaultCatalogFilterSettings)} initialAppearance={{ ...defaultStorefrontAppearance, ...res.data.draft.appearance }} uploadedHeroImageId={res.data.draft.heroImageId} uploadedLogoImageId={res.data.draft.logoImageId} uploadedLogoImageAlt={res.data.draft.logoImageAlt} initialMenuItems={headerMenuItems as never} collections={collections} initialEditorVersion={editorConfig?.version ?? 0} initialPublishedVersion={editorConfig?.publishedVersion ?? (res.data.published_at ? 0 : null)} storeName={store.name} storeSlug={store.slug} storeUrl={storeUrl} currency={store.currency.trim()} customCodeActive={customCodeActive} design={design} cartSettings={{ ...defaultStorefrontCartSettings, ...res.data.draft.cartSettings }} initialSections={sections} homeLayoutSaved={Boolean(res.data.draft.sections)} pageSectionLayouts={pageSectionLayouts} headline={res.data.draft.headline} description={res.data.draft.description} products={products} pages={pages} contentPages={contentPages} policies={policies} contact={contact} imageUpload={imageUpload} logoUpload={logoUpload} />;
}
