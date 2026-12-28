<<<<<<< HEAD
'use client';

import type { ThemeStudio } from '@snapshop/theme-contract';
import { useStorefrontThemeStrings } from '@/lib/use-storefront-theme-strings';
import { WishlistProductButton } from './storefront-wishlist';
import { storefrontVideoEmbed } from '@/lib/storefront-video';
import { resolveThemeSources } from '@/lib/theme-sources';
import { richTextHtml } from '@/lib/theme-rich-text';
import { scopedThemeCss } from '@/lib/scoped-theme-css';
import Image from 'next/image';
import { Eye, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { editableElements, elementRules, type ElementKey } from '@/lib/storefront-elements';
import { useId, useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/format';
import { PlatformIcon, PaymentMethodIcons, SocialIcon, parseSocialProfile, type PaymentBrand, type SocialPlatform } from '@/components/icons/icon-system';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { ShoppingBagToggle, useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { ScrollingAnnouncement } from './scrolling-announcement';
import { resolveStorefrontHref, starterMenuLinks } from '@/lib/store-navigation';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';
import { ProductModelViewer } from './product-model-viewer';

function safeHref(value: unknown, fallback: string) {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const href = value.trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) && !href.startsWith('//') ? href : fallback;
}

function safeImage(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const url = value.trim();
  return /^(https?:\/\/|\/)/i.test(url) && !url.startsWith('//') ? url : '';
}

function parseSocialProfiles(value: unknown) {
  if (typeof value !== 'string') return [];
  return value.split('\n').flatMap((line) => {
    const [rawPlatform, rawUrl] = line.split('|').map((item) => item.trim());
    if (!rawPlatform || !rawUrl) return [];
    const profile = parseSocialProfile(rawPlatform, rawUrl);
    return profile ? [profile] : [];
  });
}

export interface CanvasProduct {
  id: string; title: string; price: string; vendor?: string | null; priceCents?: number | null; href: string; image?: string; imageAlt?: string; modelUrl?: string; tags?: string[]; productType?: 'physical' | 'digital';
  variants?: { id: string; title: string; priceCents: number; available: number; options?: Record<string, string> }[];
}
const EDITOR_MOCK_PRODUCTS: CanvasProduct[] = [
  { id: 'editor-demo-cutout-dress', title: 'Cutout Bodycon Dress', price: '$49.00', href: '/products/editor-demo-cutout-dress', image: '/theme-assets/editor-mock/dress-rose.svg', imageAlt: 'Illustrated rose dress', tags: ['Dresses', 'New arrivals'] },
  { id: 'editor-demo-street-tee', title: 'Everyday Street Tee', price: '$29.00', href: '/products/editor-demo-street-tee', image: '/theme-assets/editor-mock/tee-charcoal.svg', imageAlt: 'Illustrated charcoal T-shirt', tags: ['Tops', 'Menswear'] },
  { id: 'editor-demo-striped-tee', title: 'Weekend Stripe Tee', price: '$32.00', href: '/products/editor-demo-striped-tee', image: '/theme-assets/editor-mock/tee-amber.svg', imageAlt: 'Illustrated amber striped T-shirt', tags: ['Tops'] },
  { id: 'editor-demo-coral-tee', title: 'Essential Coral Tee', price: '$28.00', href: '/products/editor-demo-coral-tee', image: '/theme-assets/editor-mock/tee-coral.svg', imageAlt: 'Illustrated coral T-shirt', tags: ['Tops'] },
  { id: 'editor-demo-denim', title: 'Wide Leg Denim', price: '$58.00', href: '/products/editor-demo-denim', image: '/theme-assets/editor-mock/trousers-denim.svg', imageAlt: 'Illustrated denim trousers', tags: ['Bottoms', 'New arrivals'] },
  { id: 'editor-demo-matching-set', title: 'Ruched Two Piece Set', price: '$59.00', href: '/products/editor-demo-matching-set', image: '/theme-assets/editor-mock/tee-teal.svg', imageAlt: 'Illustrated teal outfit top', tags: ['Matching sets', 'Dresses'] },
  { id: 'editor-demo-handbag', title: 'Mini Everyday Bag', price: '$42.00', href: '/products/editor-demo-handbag', image: '/theme-assets/editor-mock/handbag.svg', imageAlt: 'Illustrated tan handbag', tags: ['Accessories'] },
  { id: 'editor-demo-sneakers', title: 'Classic Street Sneakers', price: '$74.00', href: '/products/editor-demo-sneakers', image: '/theme-assets/editor-mock/sneaker.svg', imageAlt: 'Illustrated coral and white sneaker', tags: ['Shoes'] },
];
export interface CanvasCollection { handle: string; title: string; image?: string }
const EDITOR_MOCK_COLLECTIONS: CanvasCollection[] = [
  { handle: 'new-arrivals', title: 'New Arrivals', image: EDITOR_MOCK_PRODUCTS[0]!.image },
  { handle: 'dresses', title: 'Dresses', image: EDITOR_MOCK_PRODUCTS[3]!.image },
  { handle: 'tops', title: 'Tops', image: EDITOR_MOCK_PRODUCTS[1]!.image },
  { handle: 'menswear', title: 'Menswear', image: EDITOR_MOCK_PRODUCTS[1]!.image },
  { handle: 'accessories', title: 'Accessories', image: EDITOR_MOCK_PRODUCTS[4]!.image },
  { handle: 'shoes', title: 'Shoes', image: EDITOR_MOCK_PRODUCTS[5]!.image },
];
export interface CanvasMenuItem { id: string; label: string; href: string; type?: string; children?: CanvasMenuItem[] }

export function ProductQuickView({ product, base, onClose }: { product: CanvasProduct; base: string; onClose: () => void }) {
  const bag = useShoppingBag();
  const variants = product.variants ?? [];
  const initialVariant = variants.find((variant) => variant.available > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  const selected = variants.find((variant) => variant.id === selectedId) ?? initialVariant;
  const available = selected?.available ?? 99;
  const optionNames = Array.from(new Set(variants.flatMap((variant) => Object.keys(variant.options ?? {}))));
  const hasOptionGroups = optionNames.length > 0;
  const selectedOptionValues = selected?.options ?? {};

  function selectOption(name: string, value: string) {
    const match = variants.find((variant) => variant.available > 0
      && variant.options?.[name] === value
      && optionNames.every((option) => option === name || variant.options?.[option] === selectedOptionValues[option]));
    const next = match ?? variants.find((variant) => variant.available > 0 && variant.options?.[name] === value);
    if (next) { setSelectedId(next.id); setQuantity(1); setNotice(''); }
  }

  function addSelected(thenCheckout = false) {
    if (!bag || product.priceCents == null || available < quantity) return;
    const id = selected?.id ? `${product.id}::${selected.id}` : product.id;
    bag.update(id, quantity);
    if (thenCheckout) {
      if (bag.storeSlug.startsWith('theme-preview-')) { bag.setOpen(true); onClose(); return; }
      const next = { ...(bag.quantities ?? {}), [id]: Math.min(99, (bag.quantities?.[id] ?? 0) + quantity) };
      const items = Object.entries(next).map(([itemId, amount]) => {
        const variantId = itemId.match(/::([0-9a-f-]{36})$/i)?.[1];
        return variantId ? { variantId, quantity: amount } : { productHandle: itemId, quantity: amount };
      });
      void fetch(`/api/storefront/${encodeURIComponent(bag.storeSlug)}/cart`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }), credentials: 'same-origin' }).finally(() => window.location.assign(`/shop/${encodeURIComponent(bag.storeSlug)}/shipping`));
    }
    else setNotice(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your bag.`);
  }

  return <div className="ssc-quick-view-backdrop" role="presentation" onClick={onClose}><section className="ssc-quick-view-modal" role="dialog" aria-modal="true" aria-label={`Quick view ${product.title}`} onClick={(event) => event.stopPropagation()}><button type="button" className="ssc-quick-view-close" aria-label="Close quick view" onClick={onClose}><X size={20} /></button><div className="ssc-quick-view-modal-image">{product.image && <Image src={product.image} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 90vw, 40vw" />}</div><div className="ssc-quick-view-modal-copy"><p className="ssc-quick-view-eyebrow">Quick view</p><h2>{product.title}</h2><strong>{selected ? formatMoney(selected.priceCents, bag?.currency ?? 'USD') : product.price}</strong>{hasOptionGroups ? optionNames.map((name) => <label className="ssc-quick-view-option" key={name}>{name}<select value={selectedOptionValues[name] ?? ''} onChange={(event) => selectOption(name, event.target.value)}>{Array.from(new Set(variants.map((variant) => variant.options?.[name]).filter((value): value is string => Boolean(value)))).map((value) => <option key={value} value={value}>{value}</option>)}</select></label>) : variants.length > 1 ? <label className="ssc-quick-view-option">Option<select value={selected?.id ?? ''} onChange={(event) => { setSelectedId(event.target.value); setQuantity(1); }}>{variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.title}</option>)}</select></label> : null}<label className="ssc-quick-view-option">Quantity<span className="ssc-quick-view-quantity"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><output>{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= Math.min(99, available)} onClick={() => setQuantity((value) => Math.min(99, available, value + 1))}>+</button></span></label><p className="ssc-quick-view-stock">{available > 0 ? (available <= 5 ? `Only ${available} available` : 'In stock') : 'Sold out'}</p><div className="ssc-quick-view-actions"><button type="button" className="ssc-quick-add" disabled={!bag || product.priceCents == null || available < 1} onClick={() => addSelected()}><ShoppingBag size={16} /><span>Add to cart</span></button><button type="button" className="ssc-quick-view-checkout" disabled={!bag || product.priceCents == null || available < 1} onClick={() => addSelected(true)}>Checkout</button></div>{notice && <p className="ssc-quick-view-notice" role="status">{notice}</p>}<Link className="ssc-quick-view-details" href={product.href} onClick={onClose}>View product details</Link></div></section></div>;
}

export function StorefrontCanvas({
  embedded = false, slotOffset = 0, sections, storeName, products, pages, policies, menuItems = [], collections = [], base, theme = 'default', interactive = false, preview = interactive, selectedId, selectedElement, onSelect,
  contact, themeLayout, sourceValues, translations, locale, wishlistAvailable, appearance = defaultStorefrontAppearance,
}: {
  embedded?: boolean; slotOffset?: number; sections: StorefrontSection[]; storeName: string; products: CanvasProduct[];
  pages: { handle: string; title: string }[]; policies: { handle: string; title: string }[];
  collections?: CanvasCollection[];
  menuItems?: CanvasMenuItem[];
  base: string; theme?: string; interactive?: boolean; preview?: boolean; selectedId?: string | null; selectedElement?: ElementKey | null; onSelect?: (id: string, element?: ElementKey) => void;
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  themeLayout?: string;
  sourceValues?: Record<string, string | number | boolean>; translations?: ThemeStudio['translations']; locale?: string; wishlistAvailable?: boolean;
  appearance?: StorefrontAppearance;
}) {
  const strings = useStorefrontThemeStrings(translations, locale);
  const Root = embedded ? 'div' : 'main';
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const canvasSelector = '[data-canvas="' + scope + '"]';
  const rules = [
    elementRules(scope, sections),
    scopedThemeCss(appearance.customCss, canvasSelector),
    ...sections.flatMap((section, index) => section.enabled && section.settings.customCss
      ? [scopedThemeCss(section.settings.customCss, canvasSelector + ' > [data-slot="' + (index + slotOffset) + '"]')] : []),
  ].filter(Boolean).join('\n');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const query = searchText.trim().toLowerCase();
  const suggestions = query && appearance.predictiveSearch ? products.filter(product => product.title.toLowerCase().includes(query)).slice(0, 5) : [];
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [slideIndices, setSlideIndices] = useState<Record<string, number>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<CanvasProduct | null>(null);
  const previewProducts = preview && products.length === 0 ? EDITOR_MOCK_PRODUCTS : products;
  const previewCollections = preview && collections.length === 0 ? EDITOR_MOCK_COLLECTIONS : collections;
  const bag = useShoppingBag();
  const appearanceStyle = {
    '--ssc-custom-text': appearance.textColor,
    '--ssc-custom-background': appearance.backgroundColor,
    '--ssc-custom-accent': appearance.accentColor,
    '--ssc-custom-button-text': appearance.buttonTextColor,
    '--ssc-custom-body-font': appearance.bodyFont === 'serif' ? "Georgia, 'Times New Roman', serif" : appearance.bodyFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : appearance.bodyFont === 'mono' ? "'Courier New', monospace" : "Arial, Helvetica, sans-serif",
    '--ssc-custom-heading-font': appearance.headingFont === 'serif' ? "Georgia, 'Times New Roman', serif" : appearance.headingFont === 'display' ? "Impact, 'Arial Narrow', sans-serif" : appearance.headingFont === 'grotesk' ? "'Arial Black', Arial, sans-serif" : appearance.headingFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : appearance.headingFont === 'mono' ? "'Courier New', monospace" : "Arial, Helvetica, sans-serif",
    '--ssc-custom-body-size': `${appearance.bodySize}px`,
    '--ssc-custom-heading-scale': String(appearance.headingScale / 100),
    '--ssc-merchant-letter-spacing': appearance.letterSpacing !== undefined ? appearance.letterSpacing + 'px' : undefined,
    '--ssc-merchant-line-height': appearance.lineHeight !== undefined ? appearance.lineHeight / 100 : undefined,
    '--ssc-merchant-page-width': appearance.pageWidth !== undefined ? appearance.pageWidth + 'px' : undefined,
    '--ssc-merchant-grid-gap': appearance.gridGap !== undefined ? appearance.gridGap + 'px' : undefined,
    '--ssc-merchant-section-spacing': appearance.sectionSpacing !== undefined ? appearance.sectionSpacing + 'px' : undefined,
    '--ssc-merchant-button-border': appearance.buttonBorder !== undefined ? appearance.buttonBorder + 'px' : undefined,
    '--ssc-merchant-card-radius': appearance.cardRadius !== undefined ? appearance.cardRadius + 'px' : undefined,
    '--ssc-merchant-card-shadow': appearance.cardShadow !== undefined ? '0 6px 18px rgb(0 0 0 / ' + appearance.cardShadow + '%)' : undefined,
    '--ssc-merchant-card-ratio': appearance.cardAspectRatio === 'portrait' ? '4 / 5' : appearance.cardAspectRatio === 'square' ? '1' : undefined,
    '--ssc-custom-button-radius': `${appearance.buttonRadius}px`,
  } as CSSProperties;
  const headerLinks = menuItems.length ? menuItems : [{ id: 'shop', label: 'Shop', href: '/products' }, { id: 'collections', label: 'Collections', href: '/collections' }, ...pages.slice(0, 4).map((page) => ({ id: page.handle, label: page.title, href: `/pages/${page.handle}` }))];
  const menuHref = (href: string) => resolveStorefrontHref(href, base);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = sections.flatMap(section => {
      if (!section.enabled || section.type !== 'slideshow' || section.settings.autoRotate === false) return [];
      const count = String(section.settings.slides || '').split('\n').filter(Boolean).length;
      if (count < 2) return [];
      const duration = Math.min(30, Math.max(2, Number(section.settings.slideDuration) || 6));
      return [window.setInterval(() => setSlideIndices(values => ({ ...values, [section.id]: ((values[section.id] ?? 0) + 1) % count })), duration * 1000)];
    });
    return () => timers.forEach(timer => window.clearInterval(timer));
  }, [sections]);
  useEffect(() => {
    const receiveAppearance = (event: MessageEvent) => {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.type !== 'snapshop-editor-appearance') return;
      const next = event.data.appearance as Partial<StorefrontAppearance> | undefined;
      if (!next) return;
      const root = document.documentElement;
      const bodyFonts: Record<StorefrontAppearance['bodyFont'], string> = {
        sans: 'Arial, Helvetica, sans-serif', serif: "Georgia, 'Times New Roman', serif",
        rounded: "'Trebuchet MS', Arial, sans-serif", mono: "'Courier New', monospace",
      };
      const headingFonts: Record<StorefrontAppearance['headingFont'], string> = {
        serif: "Georgia, 'Times New Roman', serif", sans: 'Arial, Helvetica, sans-serif',
        display: "Impact, 'Arial Narrow', sans-serif", grotesk: "'Arial Black', Arial, sans-serif",
        rounded: "'Trebuchet MS', Arial, sans-serif", mono: "'Courier New', monospace",
      };
      if (next.textColor) root.style.setProperty('--ssc-custom-text', next.textColor);
      if (next.backgroundColor) root.style.setProperty('--ssc-custom-background', next.backgroundColor);
      if (next.accentColor) root.style.setProperty('--ssc-custom-accent', next.accentColor);
      if (next.buttonTextColor) root.style.setProperty('--ssc-custom-button-text', next.buttonTextColor);
      if (next.bodyFont) root.style.setProperty('--ssc-custom-body-font', bodyFonts[next.bodyFont]);
      if (next.headingFont) root.style.setProperty('--ssc-custom-heading-font', headingFonts[next.headingFont]);
      if (typeof next.bodySize === 'number') root.style.setProperty('--ssc-custom-body-size', `${next.bodySize}px`);
      if (typeof next.headingScale === 'number') root.style.setProperty('--ssc-custom-heading-scale', String(next.headingScale / 100));
      if (typeof next.buttonRadius === 'number') root.style.setProperty('--ssc-custom-button-radius', `${next.buttonRadius}px`);
      if (next.buttonStyle) root.dataset.buttonStyle = next.buttonStyle;
      if (next.headerLayout) root.dataset.headerLayout = next.headerLayout;
      if (typeof next.headerHeight === 'number') root.style.setProperty('--ssc-custom-header-height', `${next.headerHeight}px`);
      for (const header of document.querySelectorAll<HTMLElement>('.ssc-header')) {
        if (next.headerLayout) header.dataset.headerLayout = next.headerLayout;
        if (typeof next.headerHeight === 'number') header.style.minHeight = `${next.headerHeight}px`;
        if (typeof next.headerBorder === 'boolean') header.dataset.headerBorder = String(next.headerBorder);
        if (typeof next.showSearch === 'boolean') header.dataset.showSearch = String(next.showSearch);
        if (typeof next.showBag === 'boolean') header.dataset.showBag = String(next.showBag);
        if (typeof next.showAccount === 'boolean') header.dataset.showAccount = String(next.showAccount);
      }
      root.dataset.editorAppearancePreview = 'true';
    };
    window.addEventListener('message', receiveAppearance);
    return () => window.removeEventListener('message', receiveAppearance);
  }, []);
  const select = (event: MouseEvent<HTMLElement>, id: string) => {
    if (!interactive) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('button,input,textarea,select,summary,video,audio,model-viewer')) return;
    if (target instanceof HTMLElement && target.closest('a')) event.preventDefault();
    const key = target instanceof Element ? target.closest<HTMLElement>('[data-element]')?.dataset.element : undefined;
    const section = sections.find(item => item.id === id);
    event.stopPropagation();
    onSelect?.(id, section && editableElements(section.type).find(item => item === key));
  };
  const sourceContext = { 'store.name': storeName, ...sourceValues };
  const displaySections = sections.map(section => {
    const settings = resolveThemeSources(section.settings, sourceContext);
    return settings === section.settings ? section : { ...section, settings };
  });
  const render = (section: StorefrontSection) => {
    if (!section.enabled) return null;
    const part = (key: ElementKey) => ({
      'data-element': key,
      'data-editing': interactive && selectedId === section.id && selectedElement === key || undefined,
      tabIndex: interactive ? 0 : undefined,
    });
    const s = section.settings;
    if (section.blocks?.length) section = { ...section, blocks: section.blocks.map(block => ({ ...block, settings: resolveThemeSources(block.settings, sourceContext) })) };
    const scheme = appearance.colorSchemes?.find(item => item.id === s.colorScheme);
    const focalPoint = (typeof s.imageFocal === 'string' ? s.imageFocal.split(' ') : [s.imageFocalX ?? 50, s.imageFocalY ?? 50]).map(value => Math.min(100, Math.max(0, Number(value) || 0)) + '%').join(' ');
    const style = { backgroundImage: typeof s.backgroundGradient === 'string' && /^(linear|radial)-gradient\(/i.test(s.backgroundGradient) ? s.backgroundGradient : undefined, backgroundColor: scheme?.background ?? (typeof s.background === 'string' ? s.background : undefined), color: scheme?.text ?? (typeof s.color === 'string' ? s.color : undefined), '--ssc-custom-background': scheme?.background, '--ssc-custom-text': scheme?.text, '--ssc-custom-accent': scheme?.accent, '--ssc-custom-button-text': scheme?.buttonText } as CSSProperties;
    switch (section.type) {
      case 'announcement': {
        if (!s.text) return null;
        const scrolling = s.motion === 'scroll';
        const content = scrolling ? <ScrollingAnnouncement text={String(s.text)} /> : String(s.text);
        const href = safeHref(s.link, '');
        return <div className={scrolling ? 'ssc-announcement ssc-announcement-scroll' : 'ssc-announcement'} style={{
          ...style, textAlign: s.align === 'left' || s.align === 'right' ? s.align : 'center',
          minHeight: `${Math.min(96, Math.max(28, Number(s.height) || 42))}px`,
          ['--ssc-scroll-duration' as string]: `${Math.min(1000, Math.max(1, Number(s.speed) || 18))}s`,
        }}><p>{href ? <a href={href}>{content}</a> : content}</p></div>;
      }
      case 'menu': {
        const links = s.useMainMenu
          ? headerLinks
          : section.blocks?.filter(block => block.enabled && block.type === 'link').map(block => ({
              label: String(block.settings.label || '').trim(), href: String(block.settings.href || '').trim(),
            })) ?? starterMenuLinks;
        const visible = links.filter(link => link.label && safeHref(link.href, ''));
        if (!visible.length) return preview ? <div className="ssc-empty">Add a menu link to get started.</div> : null;
        return <nav aria-label="Page navigation" className="ssc-page-menu" style={style} data-align={s.align}>
          <div>{visible.map((link, index) =>
            <Link key={index} href={menuHref(link.href)}>{link.label}</Link>)}</div>
        </nav>;
      }
      case 'header': { const links = headerLinks; return <header className="ssc-header" data-nav-alignment={s.navAlignment === 'left' || s.navAlignment === 'center' ? s.navAlignment : 'right'} data-mobile-alignment={s.mobileAlignment === 'left' || s.mobileAlignment === 'right' ? s.mobileAlignment : 'center'} data-mobile-menu-side={s.mobileMenuSide === 'right' ? 'right' : 'left'} data-header-layout={appearance.headerLayout} data-show-search={appearance.showSearch} data-show-bag={appearance.showBag} data-show-account={appearance.showAccount} data-header-border={appearance.headerBorder} style={{ ...style, minHeight: `${appearance.headerHeight}px`, position: s.sticky ? 'sticky' : undefined, top: s.sticky ? 0 : undefined, zIndex: s.sticky ? 4 : undefined }}><Link href={base} className="ssc-brand">{safeImage(s.logoUrl) || safeImage(appearance.mobileLogoUrl) ? <picture>
        {safeImage(appearance.mobileLogoUrl) && <source media="(max-width: 760px)" srcSet={safeImage(appearance.mobileLogoUrl)}/>}
        {safeImage(s.logoUrl) ? <img src={safeImage(s.logoUrl)} alt={String(s.logoAlt || storeName)} style={{ maxHeight: 48, maxWidth: appearance.logoWidth ?? 180, objectFit: 'contain' }}/>
          : <><img className="ssc-mobile-only-logo" src={safeImage(appearance.mobileLogoUrl)} alt={String(s.logoAlt || storeName)} style={{ maxWidth: appearance.logoWidth ?? 180, maxHeight: 48 }}/><span className="ssc-desktop-brand-name">{storeName}</span></>}
        </picture> : storeName}</Link><nav aria-label="Store navigation">{links.map((item) => <Link key={item.id} href={menuHref(item.href)}>{item.label}</Link>)}</nav><div className="ssc-header-actions"><button type="button" aria-label={strings.searchPlaceholder} onClick={() => { setSearchOpen((open) => !open); setSearchText(''); }}><PlatformIcon glyph={Search} size={19} /></button>{bag ? <ShoppingBagToggle /> : <a href={`${base}#products`} aria-label="Shopping bag">Bag</a>}<a href={`${base}#store-contact`} aria-label="Store contact"><PlatformIcon glyph={UserRound} size={19} /></a><button type="button" className="ssc-mobile-menu-toggle" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <PlatformIcon glyph={X} size={19} /> : <PlatformIcon glyph={Menu} size={19} />}</button></div><nav className="ssc-mobile-nav" data-open={mobileMenuOpen} aria-label="Mobile store navigation">{links.map((item) => <Link key={item.id} href={menuHref(item.href)} onClick={() => setMobileMenuOpen(false)}>{item.label}</Link>)}</nav>{searchOpen && <form className="ssc-search" action={`${base}/search`}><PlatformIcon glyph={Search} size={17} /><input autoFocus name="q" value={searchText} placeholder={strings.searchPlaceholder} aria-label={strings.searchPlaceholder} onChange={(event) => setSearchText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} /><button type="submit" aria-label="See results"><PlatformIcon glyph={Search} size={17} /></button>{query && !appearance.predictiveSearch && <span>{products.filter(item => item.title.toLowerCase().includes(query)).length} matching products</span>}
    {suggestions.length > 0 && <ul className="ssc-search-suggestions" aria-label="Product suggestions">{suggestions.map(item => <li key={item.id}><Link href={item.href} onClick={() => setSearchOpen(false)}>
      <span>{item.title}{appearance.searchShowVendor && item.vendor && <small>{item.vendor}</small>}</span>
      {appearance.searchShowPrice && <small>{item.price}</small>}
    </Link></li>)}</ul>}</form>}</header>; }
      case 'hero': {
        const image = safeImage(s.imageUrl);
        const video = safeImage(s.videoUrl);
        return <section className={`ssc-hero ssc-align-${s.align === 'center' ? 'center' : 'left'}${image || video ? ' ssc-hero-has-image' : ''}`} style={{ ...style, minHeight: `${Math.min(900, Math.max(300, Number(s.height) || 440))}px` }}>{video ? <div className="ssc-hero-image"><video className="ssc-hero-video" src={video} poster={safeImage(s.videoPosterUrl) || image || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={`${String(s.heading || storeName)} background video`} /></div> : image && <div className="ssc-hero-image"><img {...part('imageUrl')} src={image} alt={String(s.imageAlt || '')} style={{ objectPosition: focalPoint }} /></div>}<div className="ssc-hero-copy">{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h1 {...part('heading')}>{String(s.heading || storeName)}</h1>{s.text && <p {...part('text')}>{String(s.text)}</p>}<a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText || 'Shop products')} <span aria-hidden="true">→</span></a></div></section>;
      }
      case 'slideshow': {
        const slides = String(s.slides || '').split('\n').map((line) => line.split('|').map((value) => value.trim())).filter((parts) => parts.some(Boolean));
        if (!slides.length) return preview ? <section className="ssc-slideshow ssc-empty">Add slides using image URL | heading | text | link.</section> : null;
        const index = (slideIndices[section.id] ?? 0) % slides.length;
        const [image, heading, text, link] = slides[index]!;
        return <section className="ssc-slideshow" style={style} onTouchStart={(event) => { event.currentTarget.dataset.touchStartX = String(event.touches[0]?.clientX ?? 0); }} onTouchEnd={(event) => { const start = Number(event.currentTarget.dataset.touchStartX ?? 0); const delta = (event.changedTouches[0]?.clientX ?? start) - start; if (Math.abs(delta) > 55) setSlideIndices((value) => ({ ...value, [section.id]: (index + (delta < 0 ? 1 : -1) + slides.length) % slides.length })); }}>{safeImage(image) && <img src={safeImage(image)} alt="" />}{(heading || text) && <div className="ssc-slideshow-copy">{heading && <h2>{heading}</h2>}{text && <p>{text}</p>}{link && <a className="ssc-button" href={safeHref(link, `${base}#products`)}>Explore <span aria-hidden="true">→</span></a>}</div>}<div className="ssc-slide-controls"><button type="button" aria-label="Previous slide" onClick={() => setSlideIndices((value) => ({ ...value, [section.id]: (index - 1 + slides.length) % slides.length }))}>←</button><span>{index + 1} / {slides.length}</span><button type="button" aria-label="Next slide" onClick={() => setSlideIndices((value) => ({ ...value, [section.id]: (index + 1) % slides.length }))}>→</button></div></section>;
      }
      case 'featured-products':
      case 'collection-grid': {
        const count = Math.min(24, Math.max(1, Number(s.count) || 8));
        const columns = Math.min(6, Math.max(1, Number(s.columns) || 4));
        const cardLayout = s.cardLayout === 'editorial' || s.cardLayout === 'compact' || s.cardLayout === '3d' ? s.cardLayout : 'standard';
        const alignment = s.alignment === 'center' || s.alignment === 'right' ? s.alignment : 'left';
        const tag = String(s.tag || '').trim().toLowerCase();
        const inCollection = section.type !== 'collection-grid' || !tag || previewProducts.some((item) => item.tags?.some((itemTag) => itemTag.toLowerCase() === tag))
          ? previewProducts.filter((product) => section.type !== 'collection-grid' || !tag || product.tags?.some((itemTag) => itemTag.toLowerCase() === tag))
          : [];
        const wishlist = wishlistAvailable && section.blocks?.find(block => block.type === 'app-wishlist' && block.enabled);
        const chosen = String(s.productHandles ?? '').split('\n').filter(Boolean);
        const ordered = chosen.length ? chosen.flatMap(handle => inCollection.find(product => product.id === handle) ?? []) : inCollection;
        const matchingProducts = ordered.filter((product) => product.title.toLowerCase().includes(searchText.toLowerCase()));
        return <section id="products" className={`ssc-products ssc-products-${cardLayout}`} data-alignment={alignment} data-preview-mock={preview && products.length === 0 ? 'true' : undefined} style={style}><div className="ssc-section-heading"><h2 {...part('heading')}>{String(s.heading || 'Products')}</h2><a href={`${base}#products`}>{strings.viewAll} <span aria-hidden="true">→</span></a></div>{matchingProducts.length === 0 ? <p className="ssc-empty">{products.length === 0 ? 'Products you activate in your catalog will appear here.' : tag ? `No active products use the “${tag}” tag yet.` : 'No products match your search.'}</p> : <div className="ssc-product-grid" role="region" aria-label={String(s.heading || "Products")} tabIndex={0} style={{ ['--ssc-columns' as string]: columns }}>{matchingProducts.slice(0, count).map((product) => <article key={product.id}><div className={`ssc-product-image${cardLayout === '3d' && product.modelUrl ? ' ssc-product-image-3d' : ''}`}>{cardLayout === '3d' && product.modelUrl ? <ProductModelViewer src={product.modelUrl} alt={`Interactive 3D model of ${product.title}`} /> : product.image ? <Image src={product.image} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 65vw, 24vw" /> : <span aria-hidden="true">◇</span>}{theme === 'paperform' && product.productType === 'digital' && <span className="ssc-digital-badge">Digital</span>}{!(cardLayout === '3d' && product.modelUrl) && <Link className="ssc-product-image-link" href={product.href} aria-label={`View ${product.title}`} />}{!interactive && <button type="button" className="ssc-quick-view" aria-label={`Quick view ${product.title}`} onClick={() => setQuickViewProduct(product)}><Eye size={19} /></button>}</div><div className="ssc-product-meta"><Link href={product.href}>{product.title}</Link><span>{appearance.showCurrencyCode && bag && product.priceCents != null ? new Intl.NumberFormat('en', { style: 'currency', currency: bag.currency, currencyDisplay: 'code' }).format(product.priceCents / 100) : product.price}</span></div>{bag && !interactive && appearance.quickAdd !== false && <button type="button" className="ssc-quick-add" disabled={product.priceCents == null} onClick={() => bag.update(product.id, 1)}><ShoppingBag size={16} aria-hidden="true" /><span>{strings.quickAdd}</span></button>}{wishlist && <WishlistProductButton base={base} preview={preview} product={product} label={String(wishlist.settings.label || 'Save to wishlist')}/>} {quickViewProduct?.id === product.id && <ProductQuickView product={quickViewProduct} base={base} onClose={() => setQuickViewProduct(null)} />}</article>)}</div>}</section>;
      }
      case 'collection-list': {
        const tags = Array.from(new Map(previewProducts.flatMap((product) => (product.tags ?? []).map((tag) => [tag.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100), tag] as const)).filter(([handle]) => handle)).entries()).slice(0, Math.min(12, Math.max(1, Number(s.count) || 6)));
        const chosen = String(s.collectionHandles ?? '').split('\n').filter(Boolean);
        const ordered = chosen.length ? chosen.flatMap(handle => previewCollections.find(collection => collection.handle === handle) ?? []) : previewCollections;
        const shownCollections = ordered.slice(0, Math.min(12, Math.max(1, Number(s.count) || 6)));
        return <section className="ssc-collections" data-preview-mock={preview && collections.length === 0 ? 'true' : undefined} style={style}><div className="ssc-section-heading"><h2 {...part('heading')}>{String(s.heading || 'Shop categories')}</h2></div>{shownCollections.length ? <div className="ssc-collection-list ssc-collection-cards" role="region" aria-label={String(s.heading || "Collections")} tabIndex={0}>{shownCollections.map((collection, index) => <Link key={collection.handle} href={`${base}/collections/${encodeURIComponent(collection.handle)}`} className="ssc-preview-collection">{collection.image && <img src={safeImage(collection.image)} alt="" loading="lazy"/>}<span>{String(index + 1).padStart(2, '0')}</span><strong>{collection.title}</strong><span aria-hidden="true">↗</span></Link>)}</div> : tags.length ? <div className="ssc-collection-list">{tags.map(([handle, title], index) => <Link key={handle} href={`${base}/collections/${encodeURIComponent(handle)}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{title}</strong><span aria-hidden="true">↗</span></Link>)}</div> : <p className="ssc-empty">Product categories will appear here from tags on your active products.</p>}</section>;
      }
      case 'fashion-categories': {
        const categories = String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]);
        return categories.length ? <section id="collections" className="ssc-fashion-categories" data-preview-mock={preview && collections.length === 0 ? 'true' : undefined} style={style}><h2>{String(s.heading || 'Shop by category')}</h2><div>{categories.map(([title, rawImage, rawHandle], index) => <Link key={`${title}-${index}`} href={menuHref(`/collections/${encodeURIComponent(rawHandle || String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`)}><img src={safeImage(rawImage) || ''} alt="" loading="lazy"/><span><strong>{title}</strong><small>Shop now <span aria-hidden="true">→</span></small></span></Link>)}</div></section> : preview ? <section className="ssc-fashion-categories ssc-empty">Add a category per line: title | image URL | optional product tag.</section> : null;
      }
      case 'rich-text': return <section className="ssc-rich-text" style={style}><div className={`ssc-copy ssc-copy-${s.align === 'left' ? 'left' : 'center'}`}>{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h2 {...part('heading')}>{String(s.heading || '')}</h2><div {...part('text')} className="ssc-formatted-copy" dangerouslySetInnerHTML={{ __html: richTextHtml(String(s.text || '')) }}/></div></section>;
      case 'image-text': return <section className={`ssc-image-text${safeImage(s.imageUrl) ? '' : ' ssc-image-text-no-image'}`} style={style}>{(safeImage(s.imageUrl) || preview) && <div className="ssc-image-text-media">{safeImage(s.imageUrl) ? <img {...part('imageUrl')} src={safeImage(s.imageUrl)} alt={String(s.imageAlt || '')} style={{ objectPosition: focalPoint }} /> : <span>Add an image URL in section settings</span>}</div>}<div className="ssc-image-text-copy"><h2 {...part('heading')}>{String(s.heading || '')}</h2><p {...part('text')}>{String(s.text || '')}</p>{s.buttonText && <a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText)} <span aria-hidden="true">→</span></a>}</div></section>;
      case 'video': {
        const hosted = safeImage(s.videoUrl);
        const external = storefrontVideoEmbed(String(s.externalVideoUrl ?? ''));
        if (!hosted && !external) return preview ? <section className="ssc-video ssc-empty">Add a hosted video or a YouTube or Vimeo URL.</section> : null;
        return <section className="ssc-video" style={style}><div><h2 {...part('heading')}>{String(s.heading || '')}</h2>{s.text && <p {...part('text')}>{String(s.text)}</p>}</div>
          {hosted ? <video controls playsInline preload="metadata" autoPlay={s.videoAutoPlay === true} muted={s.videoMuted === true || s.videoAutoPlay === true} loop={s.videoLoop === true} poster={safeImage(s.posterUrl) || undefined} src={hosted}/>
            : <iframe className="aspect-video w-full border-0" title={String(s.heading || 'Store video')} src={external!} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy"/>}
        </section>;
      }
      case 'image-gallery': {
        const images = String(s.images || '').split('\n').map((item) => safeImage(item.trim())).filter(Boolean);
        return images.length ? <section className="ssc-gallery" style={style}>{s.heading && <h2 {...part('heading')}>{String(s.heading)}</h2>}<div>{images.map((image, i) => <img key={`${i}-${image}`} src={image} alt="" loading="lazy" />)}</div></section> : preview ? <section className="ssc-gallery ssc-empty">Add public image URLs in section settings.</section> : null;
      }
      case 'benefits': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'benefit');
        const items = blocks.length ? blocks.map((block) => String(block.settings.text ?? '').trim()).filter(Boolean) : String(s.items || '').split('\n').map((item) => item.trim()).filter(Boolean);
        if (!items.length || items.every((item) => item.toLowerCase().startsWith('add '))) return preview ? <section className="ssc-benefits" style={style}><h2>{String(s.heading)}</h2><p className="ssc-empty">Add your store benefits in the section settings.</p></section> : null;
        return <section className="ssc-benefits" style={style}><h2>{String(s.heading)}</h2><div>{items.map((item, i) => <p key={blocks[i]?.id ?? `${i}-${item}`}><span aria-hidden="true">?</span>{item}</p>)}</div></section>;
      }
      case 'faq': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'question');
        const items = blocks.length ? blocks.map((block) => ({ id: block.id, question: String(block.settings.question ?? '').trim(), answer: String(block.settings.answer ?? '').trim() })).filter((item) => item.question && item.answer) : String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).map(([question, answer], i) => ({ id: `${i}-${question}`, question, answer }));
        return items.length ? <section className="ssc-faq" style={style}><h2>{String(s.heading)}</h2><div>{items.map(({ id, question, answer }) => <details key={id}><summary>{question}</summary><p>{answer}</p></details>)}</div></section> : preview ? <section className="ssc-faq ssc-empty">Add questions and answers in the section settings.</section> : null;
      }
      case 'testimonials': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'quote');
        const items = blocks.length ? blocks.map((block) => ({ id: block.id, quote: String(block.settings.quote ?? '').trim(), name: String(block.settings.name ?? '').trim() })).filter((item) => item.quote && item.name) : String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).map(([quote, name], i) => ({ id: `${i}-${name}`, quote, name }));
        return items.length ? <section className="ssc-testimonials" style={style}><h2>{String(s.heading)}</h2><div>{items.map(({ id, quote, name }) => <blockquote key={id}><p>?{quote}?</p><cite>{name}</cite></blockquote>)}</div></section> : preview ? <section className="ssc-testimonials ssc-empty">Add customer quotes you have permission to publish.</section> : null;
      }
      case 'product-ratings': return preview ? <section className="ssc-reviews ssc-editor-reviews" style={style}><p className="ssc-eyebrow">PAID PRODUCT WIDGET</p><h2>{String(s.heading || 'Product ratings')}</h2><p>Star rating and customer reviews appear on your product pages.</p></section> : null;
      case 'promotional-banner': return <section className="ssc-promo" style={style}>{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h2 {...part('heading')}>{String(s.heading)}</h2>{s.text && <p {...part('text')}>{String(s.text)}</p>}<a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText || 'Learn more')} <span aria-hidden="true">→</span></a></section>;
      case 'logo-showcase': {
        const entries = String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0]).map(([label, image]) => ({ label: label!, image: safeImage(image) }));
        const scrolling = s.motion === 'scroll';
        if (!entries.length) return preview ? <section className="ssc-logo-showcase ssc-empty">Add one name per line, or name | logo image URL.</section> : null;
        const items = scrolling ? [...entries, ...entries] : entries;
        return <section className="ssc-logo-showcase" data-motion={scrolling ? 'scroll' : 'still'} style={{ ...style, ['--ssc-marquee-duration' as string]: `${Math.min(90, Math.max(8, Number(s.speed) || 24))}s` }}><h2>{String(s.heading || 'As seen on')}</h2><div className="ssc-logo-marquee"><div className="ssc-logo-track">{items.map((item, index) => <span key={`${item.label}-${index}`} aria-hidden={scrolling && index >= entries.length}>{item.image ? <img src={item.image} alt={scrolling && index >= entries.length ? '' : item.label} loading="lazy" /> : item.label}</span>)}</div></div></section>;
      }
      case 'socials': {
        const items = parseSocialProfiles(s.items);
        return items.length ? <section className="ssc-socials" style={style}><h2>{String(s.heading || 'Follow along')}</h2><nav aria-label="Social media profiles">{items.map(({ platform, url }) => <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${platform} profile`} title={platform}><SocialIcon platform={platform as SocialPlatform} className="ssc-social-icon" label={`${platform} logo`} /><span>{platform}</span></a>)}</nav></section> : preview ? <section className="ssc-socials ssc-empty">Add social profiles as platform | URL, one per line.</section> : null;
      }
      case 'footer': {
        const socials = parseSocialProfiles(s.socialProfiles);
        const paymentBrands = String(s.paymentBrands ?? '').split(',').map((item) => item.trim()).filter((item): item is PaymentBrand => ['visa','mastercard','amex','paypal','apple-pay','google-pay'].includes(item));
        const alignment = (value: unknown) => value === 'center' || value === 'right' ? value : 'left';
        return <footer id="store-contact" className="ssc-footer" style={style}><div className="ssc-footer-main"><div><Link href={base} className="ssc-brand">{storeName}</Link>{s.heading && <p>{String(s.heading)}</p>}</div><nav className={`ssc-footer-links ssc-footer-links-${alignment(s.policyAlignment)}`} aria-label="Store pages and policies">{pages.map((page) => <Link key={page.handle} href={`${base}/pages/${encodeURIComponent(page.handle)}`}>{page.title}</Link>)}{policies.map((policy) => <Link key={policy.handle} href={`${base}/policies/${encodeURIComponent(policy.handle)}`}>{policy.title}</Link>)}</nav>{contact && (contact.email || contact.phone || contact.address) && <div className="ssc-contact"><h2>Contact</h2>{contact.email && <a href={`mailto:${encodeURIComponent(contact.email)}`}>{contact.email}</a>}{contact.phone && <p>{contact.phone}</p>}{contact.address && <p>{contact.address}</p>}</div>}{s.showNewsletter !== false && <div className={`ssc-footer-newsletter ssc-footer-newsletter-${alignment(s.newsletterAlignment ?? 'right')}`}><h2>{String(s.newsletterHeading || 'Join our email list')}</h2><p>{String(s.newsletterText || 'Get store updates and special offers.')}</p><form onSubmit={async (event) => { event.preventDefault(); setNewsletterMessage(''); const form = event.currentTarget; const email = String(new FormData(form).get('email') ?? ''); if (bag?.storeSlug.startsWith('theme-preview-')) { setNewsletterMessage('Newsletter signup is available on published stores.'); return; } const response = await fetch(`/api/storefront/${encodeURIComponent(bag?.storeSlug ?? '')}/newsletter`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) }); setNewsletterMessage(response.ok ? 'You’re on the list. Thanks for joining!' : 'We could not sign you up right now. Please try again.'); if (response.ok) form.reset(); }}><label className="sr-only" htmlFor={`footer-email-${section.id}`}>Email address</label><input id={`footer-email-${section.id}`} type="email" name="email" autoComplete="email" placeholder="Enter your email" required/><button type="submit">Join</button></form>{newsletterMessage && <p role="status">{newsletterMessage}</p>}</div>}</div><div className="ssc-footer-meta">{socials.length > 0 && <nav className="ssc-footer-socials" aria-label="Social media profiles">{socials.map(({ platform, url }) => <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${platform} profile`} title={platform}><SocialIcon platform={platform} size={18} label={`${platform} logo`}/></a>)}</nav>}{paymentBrands.length > 0 && <PaymentMethodIcons enabledBrands={paymentBrands} className={`ssc-footer-payments ssc-footer-payments-${alignment(s.paymentAlignment ?? 'center')}`}/>}</div><div className="ssc-footer-bottom"><p className="ssc-copyright">© {new Date().getFullYear()} {storeName}</p>{s.showPoweredBy !== false && <div className={`ssc-powered-by-wrap ssc-powered-by-${alignment(s.poweredByAlignment ?? 'right')}`}><a className="ssc-powered-by" href="https://snapshop.com" target="_blank" rel="noopener noreferrer">Powered by SnapShop</a></div>}</div></footer>;
      }
    }
  };

  const themeId = theme.startsWith('home-') ? 'hyperion' : theme;
  const themeClass = theme === 'atelier-beauty' ? 'ssc-theme-beauty ssc-theme-atelier-beauty' : `ssc-theme-${themeId}`;
  return <>{safeImage(appearance.faviconUrl) && <link rel="icon" href={safeImage(appearance.faviconUrl)}/>} {rules && <style>{rules}</style>}<Root data-canvas={scope} data-hover-zoom={appearance.hoverZoom || undefined} data-theme-layout={themeLayout} data-custom-appearance="true" data-button-style={appearance.buttonStyle} style={appearanceStyle} className={`ssc-storefront ${themeClass} ${theme}${interactive ? ' ssc-interactive' : ''}`}>{displaySections.map((section, index) => section.enabled && <div data-slot={index + slotOffset} key={section.id} data-section-id={section.id}
    data-hide-tablet={section.settings.showOnTablet === false || undefined}
    data-hide-desktop={section.settings.showOnDesktop === false || undefined}
    data-mobile-grid={section.settings.swipeOnMobile === false || undefined} data-section-label={storefrontSectionName(section.type)} onClickCapture={(event) => {
    // Next Link navigates in its own click handler before bubbling reaches select().
    // Cancel links during editing so a click selects the section instead of leaving the editor.
    if (interactive && event.target instanceof HTMLElement && event.target.closest('a')) event.preventDefault();
  }} onClick={(event) => select(event, section.id)} className={`ssc-section-wrap${interactive && selectedId === section.id ? ' ssc-selected' : ''}${interactive ? ' ssc-selectable' : ''}${section.settings.showOnMobile === false ? ' ssc-hide-mobile' : ''}`} tabIndex={interactive ? 0 : undefined} onKeyDown={(event) => { if (interactive && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); const key = event.target instanceof HTMLElement ? event.target.dataset.element : undefined; onSelect?.(section.id, editableElements(section.type).find(item => item === key)); } }} aria-label={interactive ? `Select ${section.type} section` : undefined}>{render(section)}</div>)}</Root></>;
}

function storefrontSectionName(type: string) {
  return type.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

=======
'use client';

import { storefrontVideoEmbed } from '@/lib/storefront-video';
import { resolveThemeSources } from '@/lib/theme-sources';
import { richTextHtml } from '@/lib/theme-rich-text';
import { scopedThemeCss } from '@/lib/scoped-theme-css';
import Image from 'next/image';
import { Eye, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { editableElements, elementRules, type ElementKey } from '@/lib/storefront-elements';
import { useId, useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import Link from 'next/link';
import { formatMoney } from '@/lib/format';
import { PlatformIcon, PaymentMethodIcons, SocialIcon, parseSocialProfile, type PaymentBrand, type SocialPlatform } from '@/components/icons/icon-system';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { ShoppingBagToggle, useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { ScrollingAnnouncement } from './scrolling-announcement';
import { resolveStorefrontHref, starterMenuLinks } from '@/lib/store-navigation';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';
import { ProductModelViewer } from './product-model-viewer';

function safeHref(value: unknown, fallback: string) {
  if (typeof value !== 'string' || !value.trim()) return fallback;
  const href = value.trim();
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) && !href.startsWith('//') ? href : fallback;
}

function safeImage(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const url = value.trim();
  return /^(https?:\/\/|\/)/i.test(url) && !url.startsWith('//') ? url : '';
}

function parseSocialProfiles(value: unknown) {
  if (typeof value !== 'string') return [];
  return value.split('\n').flatMap((line) => {
    const [rawPlatform, rawUrl] = line.split('|').map((item) => item.trim());
    if (!rawPlatform || !rawUrl) return [];
    const profile = parseSocialProfile(rawPlatform, rawUrl);
    return profile ? [profile] : [];
  });
}

export interface CanvasProduct {
  id: string; title: string; price: string; vendor?: string | null; priceCents?: number | null; href: string; image?: string; imageAlt?: string; modelUrl?: string; tags?: string[]; productType?: 'physical' | 'digital';
  variants?: { id: string; title: string; priceCents: number; available: number; options?: Record<string, string> }[];
}
const EDITOR_MOCK_PRODUCTS: CanvasProduct[] = [
  { id: 'editor-demo-cutout-dress', title: 'Cutout Bodycon Dress', price: '$49.00', href: '/products/editor-demo-cutout-dress', image: '/theme-assets/editor-mock/dress-rose.svg', imageAlt: 'Illustrated rose dress', tags: ['Dresses', 'New arrivals'] },
  { id: 'editor-demo-street-tee', title: 'Everyday Street Tee', price: '$29.00', href: '/products/editor-demo-street-tee', image: '/theme-assets/editor-mock/tee-charcoal.svg', imageAlt: 'Illustrated charcoal T-shirt', tags: ['Tops', 'Menswear'] },
  { id: 'editor-demo-striped-tee', title: 'Weekend Stripe Tee', price: '$32.00', href: '/products/editor-demo-striped-tee', image: '/theme-assets/editor-mock/tee-amber.svg', imageAlt: 'Illustrated amber striped T-shirt', tags: ['Tops'] },
  { id: 'editor-demo-coral-tee', title: 'Essential Coral Tee', price: '$28.00', href: '/products/editor-demo-coral-tee', image: '/theme-assets/editor-mock/tee-coral.svg', imageAlt: 'Illustrated coral T-shirt', tags: ['Tops'] },
  { id: 'editor-demo-denim', title: 'Wide Leg Denim', price: '$58.00', href: '/products/editor-demo-denim', image: '/theme-assets/editor-mock/trousers-denim.svg', imageAlt: 'Illustrated denim trousers', tags: ['Bottoms', 'New arrivals'] },
  { id: 'editor-demo-matching-set', title: 'Ruched Two Piece Set', price: '$59.00', href: '/products/editor-demo-matching-set', image: '/theme-assets/editor-mock/tee-teal.svg', imageAlt: 'Illustrated teal outfit top', tags: ['Matching sets', 'Dresses'] },
  { id: 'editor-demo-handbag', title: 'Mini Everyday Bag', price: '$42.00', href: '/products/editor-demo-handbag', image: '/theme-assets/editor-mock/handbag.svg', imageAlt: 'Illustrated tan handbag', tags: ['Accessories'] },
  { id: 'editor-demo-sneakers', title: 'Classic Street Sneakers', price: '$74.00', href: '/products/editor-demo-sneakers', image: '/theme-assets/editor-mock/sneaker.svg', imageAlt: 'Illustrated coral and white sneaker', tags: ['Shoes'] },
];
export interface CanvasCollection { handle: string; title: string; image?: string }
const EDITOR_MOCK_COLLECTIONS: CanvasCollection[] = [
  { handle: 'new-arrivals', title: 'New Arrivals', image: EDITOR_MOCK_PRODUCTS[0]!.image },
  { handle: 'dresses', title: 'Dresses', image: EDITOR_MOCK_PRODUCTS[3]!.image },
  { handle: 'tops', title: 'Tops', image: EDITOR_MOCK_PRODUCTS[1]!.image },
  { handle: 'menswear', title: 'Menswear', image: EDITOR_MOCK_PRODUCTS[1]!.image },
  { handle: 'accessories', title: 'Accessories', image: EDITOR_MOCK_PRODUCTS[4]!.image },
  { handle: 'shoes', title: 'Shoes', image: EDITOR_MOCK_PRODUCTS[5]!.image },
];
export interface CanvasMenuItem { id: string; label: string; href: string; type?: string; children?: CanvasMenuItem[] }

export function ProductQuickView({ product, base, onClose }: { product: CanvasProduct; base: string; onClose: () => void }) {
  const bag = useShoppingBag();
  const variants = product.variants ?? [];
  const initialVariant = variants.find((variant) => variant.available > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState(initialVariant?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  const selected = variants.find((variant) => variant.id === selectedId) ?? initialVariant;
  const available = selected?.available ?? 99;
  const optionNames = Array.from(new Set(variants.flatMap((variant) => Object.keys(variant.options ?? {}))));
  const hasOptionGroups = optionNames.length > 0;
  const selectedOptionValues = selected?.options ?? {};

  function selectOption(name: string, value: string) {
    const match = variants.find((variant) => variant.available > 0
      && variant.options?.[name] === value
      && optionNames.every((option) => option === name || variant.options?.[option] === selectedOptionValues[option]));
    const next = match ?? variants.find((variant) => variant.available > 0 && variant.options?.[name] === value);
    if (next) { setSelectedId(next.id); setQuantity(1); setNotice(''); }
  }

  function addSelected(thenCheckout = false) {
    if (!bag || product.priceCents == null || available < quantity) return;
    const id = selected?.id ? `${product.id}::${selected.id}` : product.id;
    bag.update(id, quantity);
    if (thenCheckout) {
      if (bag.storeSlug.startsWith('theme-preview-')) { bag.setOpen(true); onClose(); return; }
      const next = { ...(bag.quantities ?? {}), [id]: Math.min(99, (bag.quantities?.[id] ?? 0) + quantity) };
      const items = Object.entries(next).map(([itemId, amount]) => {
        const variantId = itemId.match(/::([0-9a-f-]{36})$/i)?.[1];
        return variantId ? { variantId, quantity: amount } : { productHandle: itemId, quantity: amount };
      });
      void fetch(`/api/storefront/${encodeURIComponent(bag.storeSlug)}/cart`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }), credentials: 'same-origin' }).finally(() => window.location.assign(`/shop/${encodeURIComponent(bag.storeSlug)}/shipping`));
    }
    else setNotice(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your bag.`);
  }

  return <div className="ssc-quick-view-backdrop" role="presentation" onClick={onClose}><section className="ssc-quick-view-modal" role="dialog" aria-modal="true" aria-label={`Quick view ${product.title}`} onClick={(event) => event.stopPropagation()}><button type="button" className="ssc-quick-view-close" aria-label="Close quick view" onClick={onClose}><X size={20} /></button><div className="ssc-quick-view-modal-image">{product.image && <Image src={product.image} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 90vw, 40vw" />}</div><div className="ssc-quick-view-modal-copy"><p className="ssc-quick-view-eyebrow">Quick view</p><h2>{product.title}</h2><strong>{selected ? formatMoney(selected.priceCents, bag?.currency ?? 'USD') : product.price}</strong>{hasOptionGroups ? optionNames.map((name) => <label className="ssc-quick-view-option" key={name}>{name}<select value={selectedOptionValues[name] ?? ''} onChange={(event) => selectOption(name, event.target.value)}>{Array.from(new Set(variants.map((variant) => variant.options?.[name]).filter((value): value is string => Boolean(value)))).map((value) => <option key={value} value={value}>{value}</option>)}</select></label>) : variants.length > 1 ? <label className="ssc-quick-view-option">Option<select value={selected?.id ?? ''} onChange={(event) => { setSelectedId(event.target.value); setQuantity(1); }}>{variants.map((variant) => <option key={variant.id} value={variant.id}>{variant.title}</option>)}</select></label> : null}<label className="ssc-quick-view-option">Quantity<span className="ssc-quick-view-quantity"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button><output>{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= Math.min(99, available)} onClick={() => setQuantity((value) => Math.min(99, available, value + 1))}>+</button></span></label><p className="ssc-quick-view-stock">{available > 0 ? (available <= 5 ? `Only ${available} available` : 'In stock') : 'Sold out'}</p><div className="ssc-quick-view-actions"><button type="button" className="ssc-quick-add" disabled={!bag || product.priceCents == null || available < 1} onClick={() => addSelected()}><ShoppingBag size={16} /><span>Add to cart</span></button><button type="button" className="ssc-quick-view-checkout" disabled={!bag || product.priceCents == null || available < 1} onClick={() => addSelected(true)}>Checkout</button></div>{notice && <p className="ssc-quick-view-notice" role="status">{notice}</p>}<Link className="ssc-quick-view-details" href={product.href} onClick={onClose}>View product details</Link></div></section></div>;
}

export function StorefrontCanvas({
  embedded = false, slotOffset = 0, sections, storeName, products, pages, policies, menuItems = [], collections = [], base, theme = 'default', interactive = false, preview = interactive, selectedId, selectedElement, onSelect,
  contact, themeLayout, sourceValues, appearance = defaultStorefrontAppearance,
}: {
  embedded?: boolean; slotOffset?: number; sections: StorefrontSection[]; storeName: string; products: CanvasProduct[];
  pages: { handle: string; title: string }[]; policies: { handle: string; title: string }[];
  collections?: CanvasCollection[];
  menuItems?: CanvasMenuItem[];
  base: string; theme?: string; interactive?: boolean; preview?: boolean; selectedId?: string | null; selectedElement?: ElementKey | null; onSelect?: (id: string, element?: ElementKey) => void;
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  themeLayout?: string;
  sourceValues?: Record<string, string | number | boolean>;
  appearance?: StorefrontAppearance;
}) {
  const Root = embedded ? 'div' : 'main';
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const canvasSelector = '[data-canvas="' + scope + '"]';
  const rules = [
    elementRules(scope, sections),
    scopedThemeCss(appearance.customCss, canvasSelector),
    ...sections.flatMap((section, index) => section.enabled && section.settings.customCss
      ? [scopedThemeCss(section.settings.customCss, canvasSelector + ' > [data-slot="' + (index + slotOffset) + '"]')] : []),
  ].filter(Boolean).join('\n');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const query = searchText.trim().toLowerCase();
  const suggestions = query && appearance.predictiveSearch ? products.filter(product => product.title.toLowerCase().includes(query)).slice(0, 5) : [];
  const [newsletterMessage, setNewsletterMessage] = useState('');
  const [slideIndices, setSlideIndices] = useState<Record<string, number>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<CanvasProduct | null>(null);
  const previewProducts = preview && products.length === 0 ? EDITOR_MOCK_PRODUCTS : products;
  const previewCollections = preview && collections.length === 0 ? EDITOR_MOCK_COLLECTIONS : collections;
  const bag = useShoppingBag();
  const appearanceStyle = {
    '--ssc-custom-text': appearance.textColor,
    '--ssc-custom-background': appearance.backgroundColor,
    '--ssc-custom-accent': appearance.accentColor,
    '--ssc-custom-button-text': appearance.buttonTextColor,
    '--ssc-custom-body-font': appearance.bodyFont === 'serif' ? "Georgia, 'Times New Roman', serif" : appearance.bodyFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : appearance.bodyFont === 'mono' ? "'Courier New', monospace" : "Arial, Helvetica, sans-serif",
    '--ssc-custom-heading-font': appearance.headingFont === 'serif' ? "Georgia, 'Times New Roman', serif" : appearance.headingFont === 'display' ? "Impact, 'Arial Narrow', sans-serif" : appearance.headingFont === 'grotesk' ? "'Arial Black', Arial, sans-serif" : appearance.headingFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : appearance.headingFont === 'mono' ? "'Courier New', monospace" : "Arial, Helvetica, sans-serif",
    '--ssc-custom-body-size': `${appearance.bodySize}px`,
    '--ssc-custom-heading-scale': String(appearance.headingScale / 100),
    '--ssc-merchant-letter-spacing': appearance.letterSpacing !== undefined ? appearance.letterSpacing + 'px' : undefined,
    '--ssc-merchant-line-height': appearance.lineHeight !== undefined ? appearance.lineHeight / 100 : undefined,
    '--ssc-merchant-page-width': appearance.pageWidth !== undefined ? appearance.pageWidth + 'px' : undefined,
    '--ssc-merchant-grid-gap': appearance.gridGap !== undefined ? appearance.gridGap + 'px' : undefined,
    '--ssc-merchant-section-spacing': appearance.sectionSpacing !== undefined ? appearance.sectionSpacing + 'px' : undefined,
    '--ssc-merchant-button-border': appearance.buttonBorder !== undefined ? appearance.buttonBorder + 'px' : undefined,
    '--ssc-merchant-card-radius': appearance.cardRadius !== undefined ? appearance.cardRadius + 'px' : undefined,
    '--ssc-merchant-card-shadow': appearance.cardShadow !== undefined ? '0 6px 18px rgb(0 0 0 / ' + appearance.cardShadow + '%)' : undefined,
    '--ssc-merchant-card-ratio': appearance.cardAspectRatio === 'portrait' ? '4 / 5' : appearance.cardAspectRatio === 'square' ? '1' : undefined,
    '--ssc-custom-button-radius': `${appearance.buttonRadius}px`,
  } as CSSProperties;
  const headerLinks = menuItems.length ? menuItems : [{ id: 'shop', label: 'Shop', href: '/products' }, { id: 'collections', label: 'Collections', href: '/collections' }, ...pages.slice(0, 4).map((page) => ({ id: page.handle, label: page.title, href: `/pages/${page.handle}` }))];
  const menuHref = (href: string) => resolveStorefrontHref(href, base);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = sections.flatMap(section => {
      if (!section.enabled || section.type !== 'slideshow' || section.settings.autoRotate === false) return [];
      const count = String(section.settings.slides || '').split('\n').filter(Boolean).length;
      if (count < 2) return [];
      const duration = Math.min(30, Math.max(2, Number(section.settings.slideDuration) || 6));
      return [window.setInterval(() => setSlideIndices(values => ({ ...values, [section.id]: ((values[section.id] ?? 0) + 1) % count })), duration * 1000)];
    });
    return () => timers.forEach(timer => window.clearInterval(timer));
  }, [sections]);
  useEffect(() => {
    const receiveAppearance = (event: MessageEvent) => {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.type !== 'snapshop-editor-appearance') return;
      const next = event.data.appearance as Partial<StorefrontAppearance> | undefined;
      if (!next) return;
      const root = document.documentElement;
      const bodyFonts: Record<StorefrontAppearance['bodyFont'], string> = {
        sans: 'Arial, Helvetica, sans-serif', serif: "Georgia, 'Times New Roman', serif",
        rounded: "'Trebuchet MS', Arial, sans-serif", mono: "'Courier New', monospace",
      };
      const headingFonts: Record<StorefrontAppearance['headingFont'], string> = {
        serif: "Georgia, 'Times New Roman', serif", sans: 'Arial, Helvetica, sans-serif',
        display: "Impact, 'Arial Narrow', sans-serif", grotesk: "'Arial Black', Arial, sans-serif",
        rounded: "'Trebuchet MS', Arial, sans-serif", mono: "'Courier New', monospace",
      };
      if (next.textColor) root.style.setProperty('--ssc-custom-text', next.textColor);
      if (next.backgroundColor) root.style.setProperty('--ssc-custom-background', next.backgroundColor);
      if (next.accentColor) root.style.setProperty('--ssc-custom-accent', next.accentColor);
      if (next.buttonTextColor) root.style.setProperty('--ssc-custom-button-text', next.buttonTextColor);
      if (next.bodyFont) root.style.setProperty('--ssc-custom-body-font', bodyFonts[next.bodyFont]);
      if (next.headingFont) root.style.setProperty('--ssc-custom-heading-font', headingFonts[next.headingFont]);
      if (typeof next.bodySize === 'number') root.style.setProperty('--ssc-custom-body-size', `${next.bodySize}px`);
      if (typeof next.headingScale === 'number') root.style.setProperty('--ssc-custom-heading-scale', String(next.headingScale / 100));
      if (typeof next.buttonRadius === 'number') root.style.setProperty('--ssc-custom-button-radius', `${next.buttonRadius}px`);
      if (next.buttonStyle) root.dataset.buttonStyle = next.buttonStyle;
      if (next.headerLayout) root.dataset.headerLayout = next.headerLayout;
      if (typeof next.headerHeight === 'number') root.style.setProperty('--ssc-custom-header-height', `${next.headerHeight}px`);
      for (const header of document.querySelectorAll<HTMLElement>('.ssc-header')) {
        if (next.headerLayout) header.dataset.headerLayout = next.headerLayout;
        if (typeof next.headerHeight === 'number') header.style.minHeight = `${next.headerHeight}px`;
        if (typeof next.headerBorder === 'boolean') header.dataset.headerBorder = String(next.headerBorder);
        if (typeof next.showSearch === 'boolean') header.dataset.showSearch = String(next.showSearch);
        if (typeof next.showBag === 'boolean') header.dataset.showBag = String(next.showBag);
        if (typeof next.showAccount === 'boolean') header.dataset.showAccount = String(next.showAccount);
      }
      root.dataset.editorAppearancePreview = 'true';
    };
    window.addEventListener('message', receiveAppearance);
    return () => window.removeEventListener('message', receiveAppearance);
  }, []);
  const select = (event: MouseEvent<HTMLElement>, id: string) => {
    if (!interactive) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('button,input,textarea,select,summary,video,audio,model-viewer')) return;
    if (target instanceof HTMLElement && target.closest('a')) event.preventDefault();
    const key = target instanceof Element ? target.closest<HTMLElement>('[data-element]')?.dataset.element : undefined;
    const section = sections.find(item => item.id === id);
    event.stopPropagation();
    onSelect?.(id, section && editableElements(section.type).find(item => item === key));
  };
  const render = (section: StorefrontSection) => {
    if (!section.enabled) return null;
    const part = (key: ElementKey) => ({
      'data-element': key,
      'data-editing': interactive && selectedId === section.id && selectedElement === key || undefined,
      tabIndex: interactive ? 0 : undefined,
    });
    const sourceContext = { 'store.name': storeName, ...sourceValues };
    const s = resolveThemeSources(section.settings, sourceContext);
    if (section.blocks?.length) section = { ...section, blocks: section.blocks.map(block => ({ ...block, settings: resolveThemeSources(block.settings, sourceContext) })) };
    const scheme = appearance.colorSchemes?.find(item => item.id === s.colorScheme);
    const focalPoint = (typeof s.imageFocal === 'string' ? s.imageFocal.split(' ') : [s.imageFocalX ?? 50, s.imageFocalY ?? 50]).map(value => Math.min(100, Math.max(0, Number(value) || 0)) + '%').join(' ');
    const style = { backgroundImage: typeof s.backgroundGradient === 'string' && /^(linear|radial)-gradient\(/i.test(s.backgroundGradient) ? s.backgroundGradient : undefined, backgroundColor: scheme?.background ?? (typeof s.background === 'string' ? s.background : undefined), color: scheme?.text ?? (typeof s.color === 'string' ? s.color : undefined), '--ssc-custom-background': scheme?.background, '--ssc-custom-text': scheme?.text, '--ssc-custom-accent': scheme?.accent, '--ssc-custom-button-text': scheme?.buttonText } as CSSProperties;
    switch (section.type) {
      case 'announcement': {
        if (!s.text) return null;
        const scrolling = s.motion === 'scroll';
        const content = scrolling ? <ScrollingAnnouncement text={String(s.text)} /> : String(s.text);
        const href = safeHref(s.link, '');
        return <div className={scrolling ? 'ssc-announcement ssc-announcement-scroll' : 'ssc-announcement'} style={{
          ...style, textAlign: s.align === 'left' || s.align === 'right' ? s.align : 'center',
          minHeight: `${Math.min(96, Math.max(28, Number(s.height) || 42))}px`,
          ['--ssc-scroll-duration' as string]: `${Math.min(1000, Math.max(1, Number(s.speed) || 18))}s`,
        }}><p>{href ? <a href={href}>{content}</a> : content}</p></div>;
      }
      case 'menu': {
        const links = s.useMainMenu
          ? headerLinks
          : section.blocks?.filter(block => block.enabled && block.type === 'link').map(block => ({
              label: String(block.settings.label || '').trim(), href: String(block.settings.href || '').trim(),
            })) ?? starterMenuLinks;
        const visible = links.filter(link => link.label && safeHref(link.href, ''));
        if (!visible.length) return preview ? <div className="ssc-empty">Add a menu link to get started.</div> : null;
        return <nav aria-label="Page navigation" className="ssc-page-menu" style={style} data-align={s.align}>
          <div>{visible.map((link, index) =>
            <Link key={index} href={menuHref(link.href)}>{link.label}</Link>)}</div>
        </nav>;
      }
      case 'header': { const links = headerLinks; return <header className="ssc-header" data-nav-alignment={s.navAlignment === 'left' || s.navAlignment === 'center' ? s.navAlignment : 'right'} data-mobile-alignment={s.mobileAlignment === 'left' || s.mobileAlignment === 'right' ? s.mobileAlignment : 'center'} data-mobile-menu-side={s.mobileMenuSide === 'right' ? 'right' : 'left'} data-header-layout={appearance.headerLayout} data-show-search={appearance.showSearch} data-show-bag={appearance.showBag} data-show-account={appearance.showAccount} data-header-border={appearance.headerBorder} style={{ ...style, minHeight: `${appearance.headerHeight}px`, position: s.sticky ? 'sticky' : undefined, top: s.sticky ? 0 : undefined, zIndex: s.sticky ? 4 : undefined }}><Link href={base} className="ssc-brand">{safeImage(s.logoUrl) || safeImage(appearance.mobileLogoUrl) ? <picture>
        {safeImage(appearance.mobileLogoUrl) && <source media="(max-width: 760px)" srcSet={safeImage(appearance.mobileLogoUrl)}/>}
        {safeImage(s.logoUrl) ? <img src={safeImage(s.logoUrl)} alt={String(s.logoAlt || storeName)} style={{ maxHeight: 48, maxWidth: appearance.logoWidth ?? 180, objectFit: 'contain' }}/>
          : <><img className="ssc-mobile-only-logo" src={safeImage(appearance.mobileLogoUrl)} alt={String(s.logoAlt || storeName)} style={{ maxWidth: appearance.logoWidth ?? 180, maxHeight: 48 }}/><span className="ssc-desktop-brand-name">{storeName}</span></>}
        </picture> : storeName}</Link><nav aria-label="Store navigation">{links.map((item) => <Link key={item.id} href={menuHref(item.href)}>{item.label}</Link>)}</nav><div className="ssc-header-actions"><button type="button" aria-label="Search products" onClick={() => { setSearchOpen((open) => !open); setSearchText(''); }}><PlatformIcon glyph={Search} size={19} /></button>{bag ? <ShoppingBagToggle /> : <a href={`${base}#products`} aria-label="Shopping bag">Bag</a>}<a href={`${base}#store-contact`} aria-label="Store contact"><PlatformIcon glyph={UserRound} size={19} /></a><button type="button" className="ssc-mobile-menu-toggle" aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)}>{mobileMenuOpen ? <PlatformIcon glyph={X} size={19} /> : <PlatformIcon glyph={Menu} size={19} />}</button></div><nav className="ssc-mobile-nav" data-open={mobileMenuOpen} aria-label="Mobile store navigation">{links.map((item) => <Link key={item.id} href={menuHref(item.href)} onClick={() => setMobileMenuOpen(false)}>{item.label}</Link>)}</nav>{searchOpen && <form className="ssc-search" action={`${base}/search`}><PlatformIcon glyph={Search} size={17} /><input autoFocus name="q" value={searchText} placeholder="Search products" aria-label="Search products" onChange={(event) => setSearchText(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false); }} /><button type="submit" aria-label="See results"><PlatformIcon glyph={Search} size={17} /></button>{query && !appearance.predictiveSearch && <span>{products.filter(item => item.title.toLowerCase().includes(query)).length} matching products</span>}
    {suggestions.length > 0 && <ul className="ssc-search-suggestions" aria-label="Product suggestions">{suggestions.map(item => <li key={item.id}><Link href={item.href} onClick={() => setSearchOpen(false)}>
      <span>{item.title}{appearance.searchShowVendor && item.vendor && <small>{item.vendor}</small>}</span>
      {appearance.searchShowPrice && <small>{item.price}</small>}
    </Link></li>)}</ul>}</form>}</header>; }
      case 'hero': {
        const image = safeImage(s.imageUrl);
        const video = safeImage(s.videoUrl);
        return <section className={`ssc-hero ssc-align-${s.align === 'center' ? 'center' : 'left'}${image || video ? ' ssc-hero-has-image' : ''}`} style={{ ...style, minHeight: `${Math.min(900, Math.max(300, Number(s.height) || 440))}px` }}>{video ? <div className="ssc-hero-image"><video className="ssc-hero-video" src={video} poster={safeImage(s.videoPosterUrl) || image || undefined} autoPlay muted loop playsInline preload="metadata" aria-label={`${String(s.heading || storeName)} background video`} /></div> : image && <div className="ssc-hero-image"><img {...part('imageUrl')} src={image} alt={String(s.imageAlt || '')} style={{ objectPosition: focalPoint }} /></div>}<div className="ssc-hero-copy">{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h1 {...part('heading')}>{String(s.heading || storeName)}</h1>{s.text && <p {...part('text')}>{String(s.text)}</p>}<a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText || 'Shop products')} <span aria-hidden="true">→</span></a></div></section>;
      }
      case 'slideshow': {
        const slides = String(s.slides || '').split('\n').map((line) => line.split('|').map((value) => value.trim())).filter((parts) => parts.some(Boolean));
        if (!slides.length) return preview ? <section className="ssc-slideshow ssc-empty">Add slides using image URL | heading | text | link.</section> : null;
        const index = (slideIndices[section.id] ?? 0) % slides.length;
        const [image, heading, text, link] = slides[index]!;
        return <section className="ssc-slideshow" style={style} onTouchStart={(event) => { event.currentTarget.dataset.touchStartX = String(event.touches[0]?.clientX ?? 0); }} onTouchEnd={(event) => { const start = Number(event.currentTarget.dataset.touchStartX ?? 0); const delta = (event.changedTouches[0]?.clientX ?? start) - start; if (Math.abs(delta) > 55) setSlideIndices((value) => ({ ...value, [section.id]: (index + (delta < 0 ? 1 : -1) + slides.length) % slides.length })); }}>{safeImage(image) && <img src={safeImage(image)} alt="" />}{(heading || text) && <div className="ssc-slideshow-copy">{heading && <h2>{heading}</h2>}{text && <p>{text}</p>}{link && <a className="ssc-button" href={safeHref(link, `${base}#products`)}>Explore <span aria-hidden="true">→</span></a>}</div>}<div className="ssc-slide-controls"><button type="button" aria-label="Previous slide" onClick={() => setSlideIndices((value) => ({ ...value, [section.id]: (index - 1 + slides.length) % slides.length }))}>←</button><span>{index + 1} / {slides.length}</span><button type="button" aria-label="Next slide" onClick={() => setSlideIndices((value) => ({ ...value, [section.id]: (index + 1) % slides.length }))}>→</button></div></section>;
      }
      case 'featured-products':
      case 'collection-grid': {
        const count = Math.min(24, Math.max(1, Number(s.count) || 8));
        const columns = Math.min(6, Math.max(1, Number(s.columns) || 4));
        const cardLayout = s.cardLayout === 'editorial' || s.cardLayout === 'compact' || s.cardLayout === '3d' ? s.cardLayout : 'standard';
        const alignment = s.alignment === 'center' || s.alignment === 'right' ? s.alignment : 'left';
        const tag = String(s.tag || '').trim().toLowerCase();
        const inCollection = section.type !== 'collection-grid' || !tag || previewProducts.some((item) => item.tags?.some((itemTag) => itemTag.toLowerCase() === tag))
          ? previewProducts.filter((product) => section.type !== 'collection-grid' || !tag || product.tags?.some((itemTag) => itemTag.toLowerCase() === tag))
          : [];
        const chosen = String(s.productHandles ?? '').split('\n').filter(Boolean);
        const ordered = chosen.length ? chosen.flatMap(handle => inCollection.find(product => product.id === handle) ?? []) : inCollection;
        const matchingProducts = ordered.filter((product) => product.title.toLowerCase().includes(searchText.toLowerCase()));
        return <section id="products" className={`ssc-products ssc-products-${cardLayout}`} data-alignment={alignment} data-preview-mock={preview && products.length === 0 ? 'true' : undefined} style={style}><div className="ssc-section-heading"><h2 {...part('heading')}>{String(s.heading || 'Products')}</h2><a href={`${base}#products`}>View all <span aria-hidden="true">→</span></a></div>{matchingProducts.length === 0 ? <p className="ssc-empty">{products.length === 0 ? 'Products you activate in your catalog will appear here.' : tag ? `No active products use the “${tag}” tag yet.` : 'No products match your search.'}</p> : <div className="ssc-product-grid" role="region" aria-label={String(s.heading || "Products")} tabIndex={0} style={{ ['--ssc-columns' as string]: columns }}>{matchingProducts.slice(0, count).map((product) => <article key={product.id}><div className={`ssc-product-image${cardLayout === '3d' && product.modelUrl ? ' ssc-product-image-3d' : ''}`}>{cardLayout === '3d' && product.modelUrl ? <ProductModelViewer src={product.modelUrl} alt={`Interactive 3D model of ${product.title}`} /> : product.image ? <Image src={product.image} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 65vw, 24vw" /> : <span aria-hidden="true">◇</span>}{theme === 'paperform' && product.productType === 'digital' && <span className="ssc-digital-badge">Digital</span>}{!(cardLayout === '3d' && product.modelUrl) && <Link className="ssc-product-image-link" href={product.href} aria-label={`View ${product.title}`} />}{!interactive && <button type="button" className="ssc-quick-view" aria-label={`Quick view ${product.title}`} onClick={() => setQuickViewProduct(product)}><Eye size={19} /></button>}</div><div className="ssc-product-meta"><Link href={product.href}>{product.title}</Link><span>{appearance.showCurrencyCode && bag && product.priceCents != null ? new Intl.NumberFormat('en', { style: 'currency', currency: bag.currency, currencyDisplay: 'code' }).format(product.priceCents / 100) : product.price}</span></div>{bag && !interactive && appearance.quickAdd !== false && <button type="button" className="ssc-quick-add" disabled={product.priceCents == null} onClick={() => bag.update(product.id, 1)}><ShoppingBag size={16} aria-hidden="true" /><span>Quick add</span></button>}{quickViewProduct?.id === product.id && <ProductQuickView product={quickViewProduct} base={base} onClose={() => setQuickViewProduct(null)} />}</article>)}</div>}</section>;
      }
      case 'collection-list': {
        const tags = Array.from(new Map(previewProducts.flatMap((product) => (product.tags ?? []).map((tag) => [tag.toLowerCase().normalize('NFKD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100), tag] as const)).filter(([handle]) => handle)).entries()).slice(0, Math.min(12, Math.max(1, Number(s.count) || 6)));
        const chosen = String(s.collectionHandles ?? '').split('\n').filter(Boolean);
        const ordered = chosen.length ? chosen.flatMap(handle => previewCollections.find(collection => collection.handle === handle) ?? []) : previewCollections;
        const shownCollections = ordered.slice(0, Math.min(12, Math.max(1, Number(s.count) || 6)));
        return <section className="ssc-collections" data-preview-mock={preview && collections.length === 0 ? 'true' : undefined} style={style}><div className="ssc-section-heading"><h2 {...part('heading')}>{String(s.heading || 'Shop categories')}</h2></div>{shownCollections.length ? <div className="ssc-collection-list ssc-collection-cards" role="region" aria-label={String(s.heading || "Collections")} tabIndex={0}>{shownCollections.map((collection, index) => <Link key={collection.handle} href={`${base}/collections/${encodeURIComponent(collection.handle)}`} className="ssc-preview-collection">{collection.image && <img src={safeImage(collection.image)} alt="" loading="lazy"/>}<span>{String(index + 1).padStart(2, '0')}</span><strong>{collection.title}</strong><span aria-hidden="true">↗</span></Link>)}</div> : tags.length ? <div className="ssc-collection-list">{tags.map(([handle, title], index) => <Link key={handle} href={`${base}/collections/${encodeURIComponent(handle)}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{title}</strong><span aria-hidden="true">↗</span></Link>)}</div> : <p className="ssc-empty">Product categories will appear here from tags on your active products.</p>}</section>;
      }
      case 'fashion-categories': {
        const categories = String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]);
        return categories.length ? <section id="collections" className="ssc-fashion-categories" data-preview-mock={preview && collections.length === 0 ? 'true' : undefined} style={style}><h2>{String(s.heading || 'Shop by category')}</h2><div>{categories.map(([title, rawImage, rawHandle], index) => <Link key={`${title}-${index}`} href={menuHref(`/collections/${encodeURIComponent(rawHandle || String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`)}><img src={safeImage(rawImage) || ''} alt="" loading="lazy"/><span><strong>{title}</strong><small>Shop now <span aria-hidden="true">→</span></small></span></Link>)}</div></section> : preview ? <section className="ssc-fashion-categories ssc-empty">Add a category per line: title | image URL | optional product tag.</section> : null;
      }
      case 'rich-text': return <section className="ssc-rich-text" style={style}><div className={`ssc-copy ssc-copy-${s.align === 'left' ? 'left' : 'center'}`}>{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h2 {...part('heading')}>{String(s.heading || '')}</h2><div {...part('text')} className="ssc-formatted-copy" dangerouslySetInnerHTML={{ __html: richTextHtml(String(s.text || '')) }}/></div></section>;
      case 'image-text': return <section className={`ssc-image-text${safeImage(s.imageUrl) ? '' : ' ssc-image-text-no-image'}`} style={style}>{(safeImage(s.imageUrl) || preview) && <div className="ssc-image-text-media">{safeImage(s.imageUrl) ? <img {...part('imageUrl')} src={safeImage(s.imageUrl)} alt={String(s.imageAlt || '')} style={{ objectPosition: focalPoint }} /> : <span>Add an image URL in section settings</span>}</div>}<div className="ssc-image-text-copy"><h2 {...part('heading')}>{String(s.heading || '')}</h2><p {...part('text')}>{String(s.text || '')}</p>{s.buttonText && <a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText)} <span aria-hidden="true">→</span></a>}</div></section>;
      case 'video': {
        const hosted = safeImage(s.videoUrl);
        const external = storefrontVideoEmbed(String(s.externalVideoUrl ?? ''));
        if (!hosted && !external) return preview ? <section className="ssc-video ssc-empty">Add a hosted video or a YouTube or Vimeo URL.</section> : null;
        return <section className="ssc-video" style={style}><div><h2 {...part('heading')}>{String(s.heading || '')}</h2>{s.text && <p {...part('text')}>{String(s.text)}</p>}</div>
          {hosted ? <video controls playsInline preload="metadata" autoPlay={s.videoAutoPlay === true} muted={s.videoMuted === true || s.videoAutoPlay === true} loop={s.videoLoop === true} poster={safeImage(s.posterUrl) || undefined} src={hosted}/>
            : <iframe className="aspect-video w-full border-0" title={String(s.heading || 'Store video')} src={external!} referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy"/>}
        </section>;
      }
      case 'image-gallery': {
        const images = String(s.images || '').split('\n').map((item) => safeImage(item.trim())).filter(Boolean);
        return images.length ? <section className="ssc-gallery" style={style}>{s.heading && <h2 {...part('heading')}>{String(s.heading)}</h2>}<div>{images.map((image, i) => <img key={`${i}-${image}`} src={image} alt="" loading="lazy" />)}</div></section> : preview ? <section className="ssc-gallery ssc-empty">Add public image URLs in section settings.</section> : null;
      }
      case 'benefits': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'benefit');
        const items = blocks.length ? blocks.map((block) => String(block.settings.text ?? '').trim()).filter(Boolean) : String(s.items || '').split('\n').map((item) => item.trim()).filter(Boolean);
        if (!items.length || items.every((item) => item.toLowerCase().startsWith('add '))) return preview ? <section className="ssc-benefits" style={style}><h2>{String(s.heading)}</h2><p className="ssc-empty">Add your store benefits in the section settings.</p></section> : null;
        return <section className="ssc-benefits" style={style}><h2>{String(s.heading)}</h2><div>{items.map((item, i) => <p key={blocks[i]?.id ?? `${i}-${item}`}><span aria-hidden="true">?</span>{item}</p>)}</div></section>;
      }
      case 'faq': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'question');
        const items = blocks.length ? blocks.map((block) => ({ id: block.id, question: String(block.settings.question ?? '').trim(), answer: String(block.settings.answer ?? '').trim() })).filter((item) => item.question && item.answer) : String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).map(([question, answer], i) => ({ id: `${i}-${question}`, question, answer }));
        return items.length ? <section className="ssc-faq" style={style}><h2>{String(s.heading)}</h2><div>{items.map(({ id, question, answer }) => <details key={id}><summary>{question}</summary><p>{answer}</p></details>)}</div></section> : preview ? <section className="ssc-faq ssc-empty">Add questions and answers in the section settings.</section> : null;
      }
      case 'testimonials': {
        const blocks = (section.blocks ?? []).filter((block) => block.enabled && block.type === 'quote');
        const items = blocks.length ? blocks.map((block) => ({ id: block.id, quote: String(block.settings.quote ?? '').trim(), name: String(block.settings.name ?? '').trim() })).filter((item) => item.quote && item.name) : String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]).map(([quote, name], i) => ({ id: `${i}-${name}`, quote, name }));
        return items.length ? <section className="ssc-testimonials" style={style}><h2>{String(s.heading)}</h2><div>{items.map(({ id, quote, name }) => <blockquote key={id}><p>?{quote}?</p><cite>{name}</cite></blockquote>)}</div></section> : preview ? <section className="ssc-testimonials ssc-empty">Add customer quotes you have permission to publish.</section> : null;
      }
      case 'product-ratings': return preview ? <section className="ssc-reviews ssc-editor-reviews" style={style}><p className="ssc-eyebrow">PAID PRODUCT WIDGET</p><h2>{String(s.heading || 'Product ratings')}</h2><p>Star rating and customer reviews appear on your product pages.</p></section> : null;
      case 'promotional-banner': return <section className="ssc-promo" style={style}>{s.eyebrow && <p {...part('eyebrow')} className="ssc-eyebrow">{String(s.eyebrow)}</p>}<h2 {...part('heading')}>{String(s.heading)}</h2>{s.text && <p {...part('text')}>{String(s.text)}</p>}<a {...part('buttonText')} className="ssc-button" href={safeHref(s.buttonUrl, `${base}#products`)}>{String(s.buttonText || 'Learn more')} <span aria-hidden="true">→</span></a></section>;
      case 'logo-showcase': {
        const entries = String(s.items || '').split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0]).map(([label, image]) => ({ label: label!, image: safeImage(image) }));
        const scrolling = s.motion === 'scroll';
        if (!entries.length) return preview ? <section className="ssc-logo-showcase ssc-empty">Add one name per line, or name | logo image URL.</section> : null;
        const items = scrolling ? [...entries, ...entries] : entries;
        return <section className="ssc-logo-showcase" data-motion={scrolling ? 'scroll' : 'still'} style={{ ...style, ['--ssc-marquee-duration' as string]: `${Math.min(90, Math.max(8, Number(s.speed) || 24))}s` }}><h2>{String(s.heading || 'As seen on')}</h2><div className="ssc-logo-marquee"><div className="ssc-logo-track">{items.map((item, index) => <span key={`${item.label}-${index}`} aria-hidden={scrolling && index >= entries.length}>{item.image ? <img src={item.image} alt={scrolling && index >= entries.length ? '' : item.label} loading="lazy" /> : item.label}</span>)}</div></div></section>;
      }
      case 'socials': {
        const items = parseSocialProfiles(s.items);
        return items.length ? <section className="ssc-socials" style={style}><h2>{String(s.heading || 'Follow along')}</h2><nav aria-label="Social media profiles">{items.map(({ platform, url }) => <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${platform} profile`} title={platform}><SocialIcon platform={platform as SocialPlatform} className="ssc-social-icon" label={`${platform} logo`} /><span>{platform}</span></a>)}</nav></section> : preview ? <section className="ssc-socials ssc-empty">Add social profiles as platform | URL, one per line.</section> : null;
      }
      case 'footer': {
        const socials = parseSocialProfiles(s.socialProfiles);
        const paymentBrands = String(s.paymentBrands ?? '').split(',').map((item) => item.trim()).filter((item): item is PaymentBrand => ['visa','mastercard','amex','paypal','apple-pay','google-pay'].includes(item));
        const alignment = (value: unknown) => value === 'center' || value === 'right' ? value : 'left';
        return <footer id="store-contact" className="ssc-footer" style={style}><div className="ssc-footer-main"><div><Link href={base} className="ssc-brand">{storeName}</Link>{s.heading && <p>{String(s.heading)}</p>}</div><nav className={`ssc-footer-links ssc-footer-links-${alignment(s.policyAlignment)}`} aria-label="Store pages and policies">{pages.map((page) => <Link key={page.handle} href={`${base}/pages/${encodeURIComponent(page.handle)}`}>{page.title}</Link>)}{policies.map((policy) => <Link key={policy.handle} href={`${base}/policies/${encodeURIComponent(policy.handle)}`}>{policy.title}</Link>)}</nav>{contact && (contact.email || contact.phone || contact.address) && <div className="ssc-contact"><h2>Contact</h2>{contact.email && <a href={`mailto:${encodeURIComponent(contact.email)}`}>{contact.email}</a>}{contact.phone && <p>{contact.phone}</p>}{contact.address && <p>{contact.address}</p>}</div>}{s.showNewsletter !== false && <div className={`ssc-footer-newsletter ssc-footer-newsletter-${alignment(s.newsletterAlignment ?? 'right')}`}><h2>{String(s.newsletterHeading || 'Join our email list')}</h2><p>{String(s.newsletterText || 'Get store updates and special offers.')}</p><form onSubmit={async (event) => { event.preventDefault(); setNewsletterMessage(''); const form = event.currentTarget; const email = String(new FormData(form).get('email') ?? ''); if (bag?.storeSlug.startsWith('theme-preview-')) { setNewsletterMessage('Newsletter signup is available on published stores.'); return; } const response = await fetch(`/api/storefront/${encodeURIComponent(bag?.storeSlug ?? '')}/newsletter`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) }); setNewsletterMessage(response.ok ? 'You’re on the list. Thanks for joining!' : 'We could not sign you up right now. Please try again.'); if (response.ok) form.reset(); }}><label className="sr-only" htmlFor={`footer-email-${section.id}`}>Email address</label><input id={`footer-email-${section.id}`} type="email" name="email" autoComplete="email" placeholder="Enter your email" required/><button type="submit">Join</button></form>{newsletterMessage && <p role="status">{newsletterMessage}</p>}</div>}</div><div className="ssc-footer-meta">{socials.length > 0 && <nav className="ssc-footer-socials" aria-label="Social media profiles">{socials.map(({ platform, url }) => <a key={platform} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visit our ${platform} profile`} title={platform}><SocialIcon platform={platform} size={18} label={`${platform} logo`}/></a>)}</nav>}{paymentBrands.length > 0 && <PaymentMethodIcons enabledBrands={paymentBrands} className={`ssc-footer-payments ssc-footer-payments-${alignment(s.paymentAlignment ?? 'center')}`}/>}</div><div className="ssc-footer-bottom"><p className="ssc-copyright">© {new Date().getFullYear()} {storeName}</p>{s.showPoweredBy !== false && <div className={`ssc-powered-by-wrap ssc-powered-by-${alignment(s.poweredByAlignment ?? 'right')}`}><a className="ssc-powered-by" href="https://snapshop.com" target="_blank" rel="noopener noreferrer">Powered by SnapShop</a></div>}</div></footer>;
      }
    }
  };

  const themeId = theme.startsWith('home-') ? 'hyperion' : theme;
  const themeClass = theme === 'atelier-beauty' ? 'ssc-theme-beauty ssc-theme-atelier-beauty' : `ssc-theme-${themeId}`;
  return <>{safeImage(appearance.faviconUrl) && <link rel="icon" href={safeImage(appearance.faviconUrl)}/>} {rules && <style>{rules}</style>}<Root data-canvas={scope} data-hover-zoom={appearance.hoverZoom || undefined} data-theme-layout={themeLayout} data-custom-appearance="true" data-button-style={appearance.buttonStyle} style={appearanceStyle} className={`ssc-storefront ${themeClass} ${theme}${interactive ? ' ssc-interactive' : ''}`}>{sections.map((section, index) => section.enabled && <div data-slot={index + slotOffset} key={section.id} data-section-id={section.id}
    data-hide-tablet={section.settings.showOnTablet === false || undefined}
    data-hide-desktop={section.settings.showOnDesktop === false || undefined}
    data-mobile-grid={section.settings.swipeOnMobile === false || undefined} data-section-label={storefrontSectionName(section.type)} onClickCapture={(event) => {
    // Next Link navigates in its own click handler before bubbling reaches select().
    // Cancel links during editing so a click selects the section instead of leaving the editor.
    if (interactive && event.target instanceof HTMLElement && event.target.closest('a')) event.preventDefault();
  }} onClick={(event) => select(event, section.id)} className={`ssc-section-wrap${interactive && selectedId === section.id ? ' ssc-selected' : ''}${interactive ? ' ssc-selectable' : ''}${section.settings.showOnMobile === false ? ' ssc-hide-mobile' : ''}`} tabIndex={interactive ? 0 : undefined} onKeyDown={(event) => { if (interactive && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); const key = event.target instanceof HTMLElement ? event.target.dataset.element : undefined; onSelect?.(section.id, editableElements(section.type).find(item => item === key)); } }} aria-label={interactive ? `Select ${section.type} section` : undefined}>{render(section)}</div>)}</Root></>;
}

function storefrontSectionName(type: string) {
  return type.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
