'use client';

import { PolicyCopy } from '@/components/storefront/policy-copy';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CatalogFilters, filterCatalogProducts } from '@/components/storefront/catalog-filters';
import { StorefrontCatalogGrid } from '@/components/storefront/catalog-grid';
import { resolveProductCardLayout, storefrontTagHandle } from '@/lib/storefront-catalog';
import type { CSSProperties } from 'react';
import { CheckoutHeader, ShippingStep, ShippingSummary, type CheckoutCatalogProduct, type CheckoutPreferences } from '@/components/storefront/checkout-flow';
import { ProductDetailClient } from '@/components/storefront/product-detail-client';
import { checkoutPageColors } from '@/components/storefront/page-presentation';
import { StorefrontMissingPage } from '@/components/storefront/storefront-missing-page';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { defaultCatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { draftPageKind } from '@/lib/theme-preview';
import type { ThemePreviewState } from './theme-preview';

export function DraftStorefrontPage({ state, navigate }: {
  state: ThemePreviewState & { draftPage: NonNullable<ThemePreviewState['draftPage']> };
  navigate: (path: string) => void;
}) {
  const { draftPage: page, base, storeName, storeSlug, currency, products, collections = [], appearance, draftProduct, merchantProductId } = state;
  const kind = draftPageKind(page.path);
  const bag = useShoppingBag();
  const slug = page.path.split('/').at(-1);
  const storefrontStyle = appearance ? {
    '--ssc-custom-text': appearance.textColor, '--ssc-custom-background': appearance.backgroundColor,
    '--ssc-custom-accent': appearance.accentColor, '--ssc-custom-button-text': appearance.buttonTextColor,
    '--ssc-custom-button-radius': appearance.buttonRadius + 'px',
  } as CSSProperties : undefined;
  if (kind === 'missing') return <StorefrontMissingPage base={base} storeName={storeName}/>;
  if (kind === 'product') {
    if (!draftProduct) return <main className="mx-auto max-w-5xl px-5 py-14"><h1 className="text-4xl font-semibold">{page.title}</h1>
      <p role="status" className="mt-4 text-sm text-stone-600">{draftProduct === null ? 'This product is no longer available. Choose another product from the preview menu.' : 'Loading product details…'}</p>
      <Link href={base + '/products'} className="mt-5 inline-block underline">Browse products</Link></main>;
    return <main className="ssc-pdp-wrap" style={storefrontStyle}><ProductDetailClient key={draftProduct.handle} slug={storeSlug} handle={draftProduct.handle} currency={currency}
      product={draftProduct.product} blocks={state.presentation?.productBlocks} blockStyles={state.presentation?.productStyles} media={state.presentation?.productMedia} sourceValues={state.sourceValues} wishlistAvailable={state.wishlistEmbed} preview inspecting={state.interactive} selectedProduct={state.selectedProduct} reviews={draftProduct.reviews}
      related={products.filter(item => item.id !== draftProduct.handle).map(item => ({
        title: item.title, href: item.href, price: item.price, image: item.image,
        cartId: item.variants?.length === 1 && item.variants[0]!.available > 0 ? item.id + '::' + item.variants[0]!.id : undefined,
      }))}
      theme={state.theme ?? 'fashion-snapshop'} translations={state.translations} locale={state.locale}
      imageBase={merchantProductId ? `/products/${encodeURIComponent(merchantProductId)}/images` : undefined}/></main>;
  }
  if (kind === 'checkout') {
    const values = state.checkoutValues ?? {};
    const draftLogo = state.sections.find(section => section.enabled && section.type === 'header')?.settings.logoUrl;
    const logoUrl = typeof draftLogo === 'string' && /^(?:\/(?!\/)|https?:\/\/)/.test(draftLogo) ? draftLogo : undefined;
    const flag = (name: string, fallback = false) => values[name] === undefined ? fallback : values[name] === true || values[name] === 'true';
    const color = (name: string, fallback: string) => typeof values[name] === 'string' && /^#[0-9a-f]{6}$/i.test(values[name]) ? values[name] : fallback;
    const fieldStyle = values.checkout_field_style === 'filled' ? 'filled' : 'outline';
    const checkout: CheckoutPreferences = {
      contactMethod: values.checkout_contact_method === 'phone' ? 'phone' : 'email',
      requireLastName: flag('checkout_require_last_name', true), requireShippingAddress: flag('checkout_require_shipping_address', true),
      companyField: flag('checkout_company_field'), orderNotes: flag('checkout_order_notes'),
      marketingConsent: flag('checkout_marketing_consent'), termsAcceptance: flag('checkout_terms_acceptance'),
      inventoryReservation: values.checkout_inventory_reservation === 'at_payment' ? 'at_payment' : 'at_order',
      accountRequirement: values.checkout_account_requirement === 'optional' ? 'optional' : 'disabled', termsPolicy: null,
      appearance: {
        showLogo: flag('checkout_show_store_logo', true), logoImageId: null, logoAlt: storeName, logoWidth: Math.min(320, Math.max(80, Number(values.checkout_logo_width) || 180)),
        logoPosition: values.checkout_logo_position === 'center' ? 'center' : 'left', fieldStyle,
        bannerUrl: typeof values.checkout_banner_url === 'string' && /^https?:\/\//.test(values.checkout_banner_url) ? values.checkout_banner_url : undefined,
        font: values.checkout_font === 'serif' || values.checkout_font === 'sans' ? values.checkout_font : 'theme',
        background: color('checkout_background_color', appearance?.backgroundColor ?? '#f5f5f4'),
        panel: color('checkout_panel_color', '#ffffff'), accent: color('checkout_accent_color', appearance?.accentColor ?? '#292929'),
        text: color('checkout_text_color', appearance?.textColor ?? '#181616'),
        ...checkoutPageColors(state.presentation, appearance),
      },
    };
    const checkoutProducts: CheckoutCatalogProduct[] = products.map(product => ({
      handle: product.id, title: product.title, price_cents: product.priceCents == null ? null : String(product.priceCents),
      image_id: null, image_alt: product.imageAlt ?? null,
      variants: (product.variants ?? []).map(variant => ({ id: variant.id, title: variant.title, price_cents: String(variant.priceCents) })),
    }));
    const cart = Object.entries(bag?.quantities ?? {}).map(([id, quantity]) => {
      const [productHandle, variantId] = id.split('::');
      return variantId ? { variantId, quantity } : { productHandle, quantity };
    });
    return <>
      <p className="border-b border-stone-200 bg-stone-50 px-4 py-2.5 text-center text-xs text-stone-700">Checkout preview. Orders and payments are disabled.</p>
      {page.path === '/shipping' ? <ShippingStep slug={storeSlug} storeName={storeName} currency={currency} checkout={checkout}
        products={checkoutProducts} countryCode={state.countryCode ?? 'US'} themeAppearance={appearance}
        preview={{ cart, logoUrl, continueToPayment: () => navigate('/checkout') }} />
        : <main style={{ backgroundColor: checkout.appearance.background, color: checkout.appearance.text }} className="min-h-screen px-4 py-8 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.8fr)]">
            <section><CheckoutHeader slug={storeSlug} storeName={storeName} step="checkout" checkout={checkout} previewLogo={logoUrl}/>
              <h1 className="mt-8 text-3xl font-semibold">Payment</h1>
              <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-5">
                <p className="font-semibold">Order review</p><p className="mt-2 text-sm text-stone-600">Review the order summary and return to shipping to preview the delivery form.</p>
                <Link href={base + '/shipping'} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white" style={{ backgroundColor: checkout.appearance.accent }}>Back to shipping<ArrowRight size={16}/></Link>
              </div>
            </section>
            <ShippingSummary slug={storeSlug} currency={currency} cart={cart} products={checkoutProducts} quote={null} checkout={checkout}/>
          </div>
        </main>}
    </>;
  }

  const collection = kind === 'collection' ? collections.find(item => item.handle === slug) : undefined;
  const members = collection ? state.collectionProducts : products.filter(product => product.tags?.some(tag => storefrontTagHandle(tag) === slug)).map(product => product.id);
  const catalog = products.filter(product => kind !== 'collection' || members?.includes(product.id)).map(product => ({
    handle: product.id, title: product.title, vendor: product.vendor, product_type: product.productType, tags: product.tags,
    priceCents: product.priceCents ?? null, imageId: null, imageUrl: product.image, imageAlt: product.imageAlt, modelUrl: product.modelUrl,
    variants: product.variants?.map(variant => ({ ...variant, price_cents: String(variant.priceCents), compare_at_price_cents: null, options: variant.options ?? {} })),
  }));
  const filters = state.catalogFilters ?? defaultCatalogFilterSettings;
  const result = filterCatalogProducts(catalog, page.query);
  const action = base + page.path;
  return <main className={`ssc-storefront ssc-theme-${state.theme ?? 'fashion-snapshop'} px-5 py-10 sm:px-8`} data-custom-appearance="true" data-button-style={appearance?.buttonStyle} style={storefrontStyle}>
    <div className="mx-auto max-w-6xl">
      <header className="mb-7 border-b border-current/15 pb-6">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm"><Link href={base} className="underline underline-offset-4">Home</Link>{collection && <> / <Link href={base + '/collections'} className="underline underline-offset-4">Collections</Link></>}</nav>
        <h1 className="break-words text-4xl font-semibold tracking-tight sm:text-5xl">{page.title}</h1>
        {collection?.description && <p className="mt-4 max-w-2xl whitespace-pre-wrap text-sm leading-6">{collection.description}</p>}
      </header>
      {kind === 'policy' ? <PolicyCopy className="max-w-3xl text-sm leading-7" body={state.policyBody || (page.path === '/contact' && state.contact ? [state.contact.email, state.contact.phone, state.contact.address].filter(Boolean).join('\n') : 'The store has not published details for this page yet.')}/>
        : kind === 'collections' ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{collections.map(item => <Link key={item.handle} href={base + '/collections/' + encodeURIComponent(item.handle)} className="overflow-hidden rounded-2xl border border-current/15 transition hover:shadow-md">
          {item.image && <div className="relative aspect-[5/3]"><Image src={item.image} alt="" fill unoptimized sizes="(min-width: 1024px) 33vw, 75vw" className="object-cover"/></div>}
          <div className="flex items-center justify-between gap-4 p-5"><h2 className="text-xl font-semibold">{item.title}</h2><ArrowRight size={18}/></div>
        </Link>)}{collections.length === 0 && <p role="status" className="rounded-xl border border-dashed border-current/25 p-6">Active collections will appear here.</p>}</div>
        : kind === 'collection' && members == null ? <p role="status" className="rounded-xl border border-current/20 p-6">{members === null ? 'The collection could not be loaded. Choose another collection or browse all products.' : 'Loading collection products…'}</p>
        : <>
          {kind === 'catalog' && <form action={action} role="search" className="mb-5 flex max-w-lg gap-2"><input type="search" name="q" aria-label="Search products" defaultValue={page.query.q} placeholder="Search products" className="min-w-0 flex-1 rounded-lg border border-current/25 bg-transparent px-3 py-2.5 text-sm"/><button className="rounded-lg border border-current/25 px-4 text-sm font-semibold">Search</button></form>}
          <p className="mb-4 text-sm text-current/70">{result.total} {result.total === 1 ? 'product' : 'products'}</p>
          <div className="ssc-catalog-layout" data-filter-layout={filters.layout}>
            <CatalogFilters items={catalog} action={action} values={page.query} settings={filters}/>
            <StorefrontCatalogGrid slug={storeSlug} currency={currency} products={result.items} layout={state.presentation?.cards ?? resolveProductCardLayout(state.sections)}/>
          </div>
          {result.pages > 1 && <nav aria-label="Product pages" className="mt-8 flex flex-wrap gap-2">{Array.from({ length: result.pages }, (_, index) => index + 1).map(number =>
            <Link key={number} aria-current={number === result.page ? 'page' : undefined} href={action + '?' + new URLSearchParams({ ...page.query, page: String(number) })} className="rounded-lg border border-current/25 px-3 py-2 text-sm">{number}</Link>)}</nav>}
        </>}
    </div>
  </main>;
}
