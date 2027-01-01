'use client';

import type { ThemeStudio } from '@snapshop/theme-contract';
import { useStorefrontThemeStrings } from '@/lib/use-storefront-theme-strings';
import Image from 'next/image';
import { Fragment, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Maximize2, Minus, Plus, Star, X } from 'lucide-react';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';
import { productInformationBlocks, productTemplateBlocks, type ProductBlockId, type ProductBlockStyles, type ProductInspectorTarget, type ProductMediaLayout, type ProductReviews, type ProductTemplateBlock, type RelatedProduct } from '@/lib/product-template';
import { ProductReviewForm } from './product-review-form';
import { WishlistProductButton } from './storefront-wishlist';
import { isProductColorOption, productColorSwatch } from '@/lib/product-colors';
import { ProductSwatchButton } from './product-color-swatches';
import { ProductBackLink } from './product-back-link';
import { ProductBlockToolbar } from './product-block-toolbar';
import { ProductCards, ProductContentIcon, ProductDescription, ProductMarkup, useRecentlyViewedProducts } from './product-content-blocks';
import { ProductModelViewer } from './product-model-viewer';

export interface StorefrontVariant {
  id: string; title: string; sku: string | null; barcode?: string | null; price_cents: string;
  compare_at_price_cents: string | null; options: Record<string, string>; available: number; image_id?: string | null; image_alt?: string | null;
}
export interface StorefrontProductImage { id: string; alt: string; position: number }

export function ProductDetailClient({ slug, handle, currency, product, theme, ratings, reviews: appReviews, related, blocks, blockStyles, media, sourceValues, preview, wishlistAvailable, inspecting, selectedProduct, translations, locale, imageBase }: {
  slug: string; handle: string; currency: string; theme: string;
  translations?: ThemeStudio['translations']; locale?: string;
  imageBase?: string;
  media?: ProductMediaLayout; sourceValues?: Record<string, string | number | boolean>; preview?: boolean; wishlistAvailable?: boolean;
  blockStyles?: ProductBlockStyles; inspecting?: boolean; selectedProduct?: ProductInspectorTarget;
  blocks?: ProductTemplateBlock[]; reviews?: ProductReviews | null; related?: RelatedProduct[];
  ratings?: { rating: string; reviewCount: number; heading: string; items: string };
  product: { title: string; description: string; vendor: string | null; product_type: 'physical' | 'digital'; price_cents: string | null; image_id: string | null; image_alt: string | null; images?: StorefrontProductImage[]; video_url?: string | null; model_url?: string | null; tags: string[]; variants: StorefrontVariant[] };
}) {
  const strings = useStorefrontThemeStrings(translations, locale);
  const bag = useShoppingBag();
  const variants: StorefrontVariant[] = product.variants.length ? product.variants : product.price_cents === null ? [] : [{ id: '', title: 'Default', sku: null, price_cents: product.price_cents, compare_at_price_cents: null, options: {}, available: 1 }];
  const optionNames = useMemo(() => {
    const names = Array.from(new Set(variants.flatMap((variant) => Object.keys(variant.options ?? {}))));
    return names.length === 0 && variants.length > 1 ? ['Variant'] : names;
  }, [variants]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial = variants.find((variant) => variant.available > 0) ?? variants[0];
    return initial ? (Object.keys(initial.options ?? {}).length ? { ...initial.options } : variants.length > 1 ? { Variant: initial.title } : {}) : {};
  });
  const optionValue = (variant: StorefrontVariant, name: string) => name === 'Variant' ? variant.title : variant.options?.[name];
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [galleryImageId, setGalleryImageId] = useState(product.image_id);
  const [galleryImageManuallySelected, setGalleryImageManuallySelected] = useState(false);
  const [notice, setNotice] = useState('');
  const selected = variants.find((variant) => variant.available > 0 && optionNames.every((name) => optionValue(variant, name) === selectedOptions[name]))
    ?? variants.find((variant) => optionNames.every((name) => optionValue(variant, name) === selectedOptions[name]))
    ?? variants.find((variant) => variant.available > 0) ?? variants[0];
  const price = selected ? Number(selected.price_cents) : null;
  const compareAt = selected?.compare_at_price_cents ? Number(selected.compare_at_price_cents) : null;
  const maxQuantity = Math.max(0, Math.min(99, selected?.available ?? 0));
  const base = `/shop/${encodeURIComponent(slug)}`;
  const recentlyViewed = useRecentlyViewedProducts(base, handle, related ?? [], preview);
  const mediaItems = product.images?.length ? product.images : product.image_id ? [{ id: product.image_id, alt: product.image_alt ?? '', position: 0 }] : [];
  const [shareStatus, setShareStatus] = useState('');
  const activeGalleryId = product.images?.some((item) => item.id === galleryImageId) ? galleryImageId : product.image_id;
  const activeImageId = galleryImageManuallySelected ? activeGalleryId : selected?.image_id || activeGalleryId;
  const activeGalleryImage = product.images?.find((item) => item.id === activeImageId);
  const productImages = imageBase ?? `${base}/products/${encodeURIComponent(handle)}/image`;
  const imageUrl = activeImageId ? `${productImages}/${encodeURIComponent(activeImageId)}` : null;

  function isOptionAvailable(name: string, value: string) {
    return variants.some((variant) => variant.available > 0 && optionValue(variant, name) === value);
  }

  function selectOption(name: string, value: string) {
    const matchesCurrent = variants.find((variant) => variant.available > 0 && optionValue(variant, name) === value
      && optionNames.every((other) => other === name || optionValue(variant, other) === selectedOptions[other]));
    const variant = matchesCurrent ?? variants.find((item) => item.available > 0 && optionValue(item, name) === value);
    if (variant) { setSelectedOptions(Object.keys(variant.options ?? {}).length ? { ...variant.options } : variants.length > 1 ? { Variant: variant.title } : {}); setGalleryImageManuallySelected(false); }
    else setSelectedOptions((current) => ({ ...current, [name]: value }));
    setQuantity(1);
    setNotice('');
  }

  function addToBag(checkout = false) {
    if (!bag || !selected || selected.available < quantity) return;
    const id = selected.id ? `${handle}::${selected.id}` : handle;
    bag.update(id, quantity, checkout && !preview ? () => location.assign(base + '/shipping') : undefined);
    setNotice(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your bag.`);
  }

  function selectMedia(id: string) {
    setGalleryImageId(id);
    setGalleryImageManuallySelected(true);
    setZoomed(false);
  }

  async function shareProduct() {
    try {
      if (navigator.share) await navigator.share({ title: product.title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setShareStatus('Link copied');
      }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setShareStatus('Unable to share this product');
    }
  }

  if (!bag) return null;
  const image = imageUrl ? <Image src={imageUrl} alt={(selected?.image_id && !galleryImageManuallySelected ? selected.image_alt : activeGalleryImage?.alt || product.image_alt) || product.title} width={1000} height={1000} priority unoptimized className="size-full object-contain" /> : <div className="grid size-full place-items-center text-sm text-gray-400">No product image</div>;

  const reviews = ratings?.items.split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]) ?? [];
  const layout = productTemplateBlocks(blocks).filter(block => !block.removed);
  const config = blockStyles ?? {};
  const activeBlocks = layout.filter(block => block.enabled);
  const quantityIndex = activeBlocks.findIndex(block => block.id === 'quantity');
  const inlineQuantity = Boolean(config.quantity?.compact && quantityIndex >= 0 && activeBlocks[quantityIndex + 1]?.id === 'purchase' && maxQuantity);
  const giftProduct = config.purchase?.giftProduct;
  const gift = giftProduct && related?.find(item => item.href === base + '/products/' + encodeURIComponent(giftProduct));
  const stockThreshold = config.inventory?.count ?? 5;
  const skuMode = config.sku?.mode === 'barcode';
  const identifier = skuMode ? selected?.barcode : selected?.sku;
  const Title = config.title?.mode === 'h2' ? 'h2' : 'h1';
  const accordionValue = config.accordion?.source ? sourceValues?.[config.accordion.source] : undefined;
  const accordionBody = accordionValue || config.accordion?.body;
  const showBackLink = activeBlocks.some(block => block.id === 'browse');
  const reviewSectionEnabled = layout.some(block => block.id === 'reviews' && block.enabled);
  const details: Partial<Record<ProductBlockId, ReactNode>> = {
    vendor: product.vendor?.trim() && <p className="ssc-pdp-vendor" data-vendor-style={config.vendor?.mode}>
      {config.vendor?.enabled ? <a className="underline" href={base + '/search?q=' + encodeURIComponent(product.vendor)}>{product.vendor}</a> : product.vendor}
    </p>,
    title: <Title className="ssc-pdp-title" style={{ lineHeight: config.title?.lineHeight ? config.title.lineHeight / 100 : undefined }}>{product.title}</Title>,
    rating: appReviews && (appReviews.count > 0 || !config.rating?.enabled) && <a href={reviewSectionEnabled ? '#product-reviews' : undefined} className="inline-flex flex-wrap items-center gap-2 text-sm text-current">
      <ReviewStars rating={appReviews.average ?? 0} color={config.rating?.accent} />
      <span>{appReviews.count ? (config.rating?.mode === 'detailed' ? (appReviews.average ?? 0).toFixed(1) + ' · ' + appReviews.count + (appReviews.count === 1 ? ' review' : ' reviews') : appReviews.average + ' (' + appReviews.count + ')') : 'No reviews yet'}</span>
    </a>,
    price: <><div className="ssc-pdp-price">{price === null ? 'Price unavailable' : formatMoney(price, currency)}{compareAt !== null && compareAt > (price ?? 0) && <><del style={{ color: config.price?.accent }}>{formatMoney(compareAt, currency)}</del><span className="ssc-pdp-sale">{config.price?.mode === 'savings' ? 'Save ' + Math.round((1 - (price ?? 0) / compareAt) * 100) + '%' : 'Sale'}</span></>}</div>{config.price?.enabled && product.product_type !== 'digital' && <p className="ssc-pdp-digital">Shipping options and taxes calculated at checkout</p>}{product.product_type === 'digital' && <p className="ssc-pdp-digital">Digital product · no shipping required</p>}</>,
    options: optionNames.map((name) => {
        const values = Array.from(new Set(variants.map((variant) => optionValue(variant, name)).filter((value): value is string => Boolean(value))));
        const choices = config.options?.unavailable === 'hide' ? values.filter(value => isOptionAvailable(name, value)) : values;
        if (!choices.length) return null;
        const showSwatches = config.options?.swatches === 'color' && isProductColorOption(name);
        const selectedValue = selectedOptions[name];
        const selectedLabel = showSwatches && selectedValue ? productColorSwatch(selectedValue)?.label ?? selectedValue : selectedValue;
        const dropdown = config.options?.mode === 'select' && !(showSwatches && choices.some(productColorSwatch));
        return <fieldset key={name} className="ssc-pdp-options" data-picker-style={config.options?.mode}><legend>{name}<span>{selectedLabel ? ': ' + selectedLabel : ''}</span></legend>
          {dropdown ? <select aria-label={name} value={selectedOptions[name] ?? ''} className="rounded-lg border border-current/25 bg-transparent px-3 py-2" onChange={event => selectOption(name, event.target.value)}>
            {choices.map(value => <option key={value} value={value} disabled={!isOptionAvailable(name, value)}>{value}{!isOptionAvailable(name, value) ? ' (sold out)' : ''}</option>)}
          </select> : <div>{choices.map(value => {
            const image = config.options?.swatches === 'image' && variants.find(variant => optionValue(variant, name) === value && variant.image_id)?.image_id;
            const swatch = showSwatches && productColorSwatch(value);
            const disabled = !isOptionAvailable(name, value);
            const choose = () => selectOption(name, value);
            if (swatch) return <ProductSwatchButton key={value} swatch={swatch} selected={selectedValue === value} disabled={disabled} choose={choose}/>;
            return <button key={value} type="button" data-sold-out={disabled || undefined} disabled={disabled} aria-label={value} title={value} aria-pressed={selectedValue === value} onClick={choose}>
              {image ? <Image src={productImages + '/' + encodeURIComponent(image)} alt="" width={28} height={28} unoptimized className="inline-block size-7 rounded-full object-cover"/>
                : value}
            </button>;
          })}</div>}
        </fieldset>;
      }),
    sku: identifier && <p className="ssc-pdp-sku">{config.sku?.label ?? (skuMode ? 'Barcode' : 'SKU')} {identifier}</p>,
    inventory: <p className={'ssc-pdp-stock ' + (maxQuantity ? '' : 'is-out')}>
      {config.inventory?.enabled && <span aria-hidden="true" className="mr-1.5 inline-block size-2 rounded-full bg-current"/>}
      {maxQuantity ? (maxQuantity <= stockThreshold ? (config.inventory?.body || 'Only {count} available').replaceAll('{count}', String(maxQuantity)) : config.inventory?.label || 'In stock') : config.inventory?.source || 'Currently unavailable'}
    </p>,
    quantity: maxQuantity > 0 && <div className="ssc-pdp-quantity" data-compact={config.quantity?.compact || undefined}>{!config.quantity?.enabled && <span>Quantity</span>}<div style={{ borderRadius: config.quantity?.count }}><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={16} /></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}><Plus size={16} /></button></div></div>,
    purchase: <><button type="button" className="ssc-pdp-add" data-button-style={config.purchase?.mode} data-compact={config.purchase?.compact || undefined} disabled={!selected || !maxQuantity} onClick={() => addToBag()}>{maxQuantity ? config.purchase?.label || 'Add to bag' : strings.soldOut}</button>{config.purchase?.enabled && <button type="button" className="mt-2 w-full rounded-lg border border-current px-3 py-2" disabled={!selected || !maxQuantity} onClick={() => addToBag(true)}>Buy it now</button>}{gift && <a className="mt-2 block text-sm underline" href={gift.href}>Shop gift cards</a>}{wishlistAvailable && !config.purchase?.secondary && <div className="mt-2"><WishlistProductButton base={base} preview={Boolean(preview)} product={{ id: handle, title: product.title, href: base + '/products/' + encodeURIComponent(handle) }} label="Wishlist"/></div>}{notice && <p role="status" className="ssc-pdp-notice">{notice}</p>}</>,
    description: product.description?.trim() && <ProductDescription description={product.description} style={config.description}/>,
    accordion: accordionBody && <details className="ssc-product-accordion"><summary><ProductContentIcon name={config.accordion?.icon}/>{config.accordion?.label || 'More information'}</summary><p className="whitespace-pre-wrap py-2">{String(accordionBody)}</p></details>,
    badges: config.badges?.body && <ul className="flex flex-wrap gap-3">{config.badges.body.split('\n').filter(Boolean).slice(0, 3).map((text, index) => <li key={index} className="flex items-center gap-1.5 rounded-md border border-current/15 p-2 text-xs"><ProductContentIcon name={config.badges?.icon || 'truck'}/>{text}</li>)}</ul>,
    embed: config.embed?.body && <ProductMarkup html={config.embed.body}/>,
    tags: (product.tags.length > 0 || config.tags?.enabled) && <>
      {config.tags?.mode !== 'hidden' && (config.tags?.mode === 'pills' ? <div className="flex flex-wrap gap-2">{product.tags.map(tag => <a key={tag} className="rounded-full border border-current/25 px-2 py-1 text-xs" href={base + '/search?q=' + encodeURIComponent(tag)}>{tag}</a>)}</div> : <p className="ssc-pdp-tags">{product.tags.join(' · ')}</p>)}
      {config.tags?.enabled && <button type="button" className="mt-2 underline" onClick={shareProduct}>Share product</button>}{shareStatus && <span role="status" className="ml-2">{shareStatus}</span>}
    </>,
    delivery: product.product_type === 'digital' && <p className="ssc-pdp-digital">Digital product · no shipping required</p>,
  };
  function blockAttributes(id: Exclude<ProductInspectorTarget, 'layout'>) {
    const design = blockStyles?.[id];
    const style = design && {
      '--pdp-block-color': design.color,
      '--pdp-block-background': design.background,
      '--pdp-block-font-size': design.fontSize === undefined ? undefined : design.fontSize + 'px',
      '--pdp-block-fit': design.imageFit,
      '--pdp-block-ratio': design.imageRatio && { square: '1 / 1', portrait: '4 / 5', landscape: '4 / 3' }[design.imageRatio],
      backgroundColor: id === 'purchase' || id === 'gallery' ? undefined : design.background,
      textAlign: design.alignment,
      padding: design.padding,
      width: design.width ? design.width + '%' : undefined,
      marginInlineStart: design.alignment === 'center' || design.alignment === 'end' ? 'auto' : undefined,
      marginInlineEnd: design.alignment === 'center' || design.alignment === 'start' ? 'auto' : undefined,
    } as CSSProperties;
    return {
      'data-product-preview-block': inspecting ? id : undefined,
      'data-product-selected': (inspecting && selectedProduct === id) || undefined,
      'data-product-styled': design ? id : undefined,
      'data-product-font': design?.fontSize !== undefined || undefined,
      'data-product-color': Boolean(design?.color) || undefined,
      'data-product-background': Boolean(design?.background) || undefined,
      'data-product-fit': Boolean(design?.imageFit) || undefined,
      'data-product-ratio': Boolean(design?.imageRatio) || undefined,
      style,
    };
  }

  const below = layout.map(block => {
    if (!block.enabled) return null;
    if (block.id === 'reviews' && (appReviews || ratings)) {
      const reviewData = appReviews ?? {
        average: Number(ratings?.rating) || null,
        count: ratings?.reviewCount ?? 0,
        items: reviews.map(([title, body, author], index) => ({ id: String(index), title: title!, body: body!, rating: 5, author })),
      };
      return <ProductReviewSection key={block.id} reviews={reviewData} attributes={blockAttributes(block.id)}
        toolbar={inspecting && <ProductBlockToolbar id={block.id}/>} style={config.reviews}
        heading={appReviews ? undefined : ratings?.heading}
        form={appReviews && !preview && <ProductReviewForm slug={slug} handle={handle}/>}/>;
    }
    if (block.id === 'usp') {
      const style = config.usp;
      const items = style?.body?.split('\n').filter(Boolean).slice(0, 4) ?? [];
      if (!items.length) return null;
      return <section key={block.id} className="ssc-product-panel ssc-product-card-section" {...blockAttributes(block.id)}>
        {inspecting && <ProductBlockToolbar id={block.id}/>}
        <h2>{style?.label || 'Product highlights'}</h2>
        <div className="ssc-product-template-cards" style={{ '--product-columns': style?.columns ?? 3 } as CSSProperties}>
          {items.map((line, index) => {
            const [title, ...description] = line.split('|');
            return <div key={index} className="space-y-2 rounded-lg border border-current/15 p-3">
              <ProductContentIcon name={style?.icon || 'heart'}/><h3 className="text-sm font-semibold">{title?.trim()}</h3>
              <p className="text-sm">{description.join('|').trim()}</p>
            </div>;
          })}
        </div>
      </section>;
    }
    if (block.id === 'recommendations' || block.id === 'recent') {
      const style = config[block.id];
      const items = block.id === 'recent' ? recentlyViewed : related?.slice(0, Math.max(4, Math.min(10, style?.count ?? 4)));
      if (!items?.length) return null;
      return <section key={block.id} className="ssc-product-panel ssc-product-card-section" {...blockAttributes(block.id)}>
        {inspecting && <ProductBlockToolbar id={block.id}/>}
        <h2>{style?.label || (block.id === 'recent' ? 'Recently viewed' : 'You may also like')}</h2>
        <ProductCards items={items} style={style} carousel={block.id === 'recent'}
          onAdd={block.id === 'recommendations' && style?.enabled ? id => bag.update(id, 1) : undefined}/>
      </section>;
    }
    return null;
  }).filter(Boolean);

  return <div className="ssc-product-template">
    <div className="ssc-product-main"
      style={{ paddingTop: media?.paddingTop, paddingBottom: media?.paddingBottom }}
      data-product-preview-block={inspecting ? 'layout' : undefined}
      data-product-selected={(inspecting && selectedProduct === 'layout') || undefined}>
      {showBackLink && <div className="ssc-product-back-row" {...blockAttributes('browse')}>
        {inspecting && <ProductBlockToolbar id="browse"/>}
        <ProductBackLink base={base} collections={config.browse?.mode === 'collection'} preview={preview}/>
      </div>}
      <div className={'ssc-pdp ssc-pdp-' + theme}
        data-custom-media={media?.width || media?.position ? true : undefined} data-media-position={media?.position}
        data-media-sticky={media?.sticky === false ? 'off' : undefined}
        style={{ '--product-media-width': media?.width ? media.width + '%' : undefined } as CSSProperties}>
        <div className="ssc-pdp-gallery" data-gallery-arrangement={media?.gallery} data-mobile-media={media?.mobile} data-zoom={media?.zoom} {...blockAttributes('gallery')} onTouchStart={(event) => { (event.currentTarget as HTMLDivElement).dataset.touchStartX = String(event.touches[0]?.clientX ?? 0); }} onTouchEnd={(event) => { const start = Number((event.currentTarget as HTMLDivElement).dataset.touchStartX ?? 0); const delta = (event.changedTouches[0]?.clientX ?? start) - start; if (Math.abs(delta) < 55) return; if (inspecting || !mediaItems.length) return; const current = Math.max(0, mediaItems.findIndex((item) => item.id === activeImageId)); const next = (current + (delta < 0 ? 1 : -1) + mediaItems.length) % mediaItems.length; selectMedia(mediaItems[next]!.id); }}>
          <button type="button" className="ssc-pdp-main-image" aria-disabled={Boolean(media?.zoom && media.zoom !== 'lightbox')} onClick={() => imageUrl && (!media?.zoom || media.zoom === 'lightbox') && setZoomed(true)} aria-label={imageUrl ? (media?.zoom && media.zoom !== 'lightbox' ? 'Product image' : 'Open product image') : 'No product image available'}>{image}{(!media?.zoom || media.zoom === 'lightbox') && <span className="ssc-pdp-zoom"><Maximize2 size={17} /> View</span>}</button>
          {mediaItems.length > 0 && <div className="ssc-product-thumbnails">{mediaItems.map((item) => <button key={item.id} type="button" className="ssc-pdp-thumbnail" onClick={() => selectMedia(item.id)} aria-label={`View ${item.alt || `product image ${item.position + 1}`}`} aria-pressed={activeImageId === item.id}><Image src={`${productImages}/${encodeURIComponent(item.id)}`} alt={item.alt || product.title} width={180} height={180} unoptimized className="size-full object-contain" /></button>)}</div>}
          {mediaItems.length > 1 && <div className="ssc-product-media-dots">{mediaItems.map((item, index) => <button type="button" key={item.id} aria-label={'Show image ' + (index + 1)} aria-pressed={activeImageId === item.id} onClick={() => selectMedia(item.id)}/>)}</div>}
          {product.video_url && <video className="ssc-pdp-video" controls playsInline preload="metadata" src={product.video_url} aria-label={`${product.title} product video`}/>}
          {product.model_url && <div className="ssc-pdp-model"><ProductModelViewer src={product.model_url} alt={`Interactive 3D model of ${product.title}`}/></div>}
        </div>
        <section className="ssc-pdp-info" data-inline-quantity={inlineQuantity || undefined}>
          {layout.map(block => {
            const content = block.enabled && details[block.id];
            const empty = !content || (Array.isArray(content) && !content.some(Boolean));
            if (empty || !Object.hasOwn(productInformationBlocks, block.id)) return null;
            const inline = inlineQuantity && (block.id === 'quantity' || block.id === 'purchase');
            return inspecting || blockStyles?.[block.id] || inline
              ? <div key={block.id} {...blockAttributes(block.id)} data-product-inline={inline ? block.id : undefined}>{inspecting && <ProductBlockToolbar id={block.id}/>}
                {content}</div>
              : <Fragment key={block.id}>{content}</Fragment>;
          })}
        </section>
      </div>
    </div>
    {zoomed && imageUrl && <div className="ssc-pdp-lightbox" role="dialog" aria-modal="true" aria-label={`${product.title} image`} onClick={() => setZoomed(false)}><button type="button" aria-label="Close image viewer" onClick={() => setZoomed(false)}><X /></button><div onClick={(event) => event.stopPropagation()}>{image}</div></div>}
    {below.length > 0 && <div className="ssc-product-below">{below}</div>}
  </div>;
}

function ReviewStars({ rating, color }: { rating: number; color?: string }) {
  return <span className="inline-flex gap-0.5 text-amber-600" style={{ color }} role="img" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => <Star key={index} aria-hidden="true" size={16} fill={index < Math.round(rating) ? 'currentColor' : 'none'} />)}
  </span>;
}

function ProductReviewSection({ reviews, attributes, toolbar, style, form, heading }: {
  reviews: Omit<ProductReviews, 'items'> & { items: (ProductReviews['items'][number] & { author?: string })[] };
  heading?: string; toolbar?: ReactNode; style?: ProductBlockStyles['reviews']; form?: ReactNode;
  attributes: { style?: CSSProperties; 'data-product-preview-block'?: string; 'data-product-selected'?: boolean; 'data-product-styled'?: string };
}) {
  return <section className="ssc-product-panel ssc-product-review-panel" id="product-reviews" {...attributes}>
    {toolbar}
    <div className="ssc-product-review-header">
      <h2>{style?.label || heading || 'Customer reviews'}</h2>
      <div className="ssc-product-review-score">
        {reviews.average !== null && <><strong>{reviews.average}</strong><ReviewStars rating={reviews.average} color={style?.accent}/></>}
        <span>{reviews.count ? reviews.count + (reviews.count === 1 ? ' review' : ' reviews') : 'No published reviews yet.'}</span>
      </div>
    </div>
    {reviews.items.length > 0 && <div className="ssc-product-review-list">
      {reviews.items.map(review => <article key={review.id}>
        <ReviewStars rating={review.rating} color={style?.accent}/>
        <h3>{review.title}</h3>
        <p>{review.body}</p>
        {review.author && <small>{review.author}</small>}
      </article>)}
    </div>}
    {form}
  </section>;
}
