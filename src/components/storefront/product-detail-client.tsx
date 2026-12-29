'use client';

import type { ThemeStudio } from '@snapshop/theme-contract';
import { useStorefrontThemeStrings } from '@/lib/use-storefront-theme-strings';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { Maximize2, Minus, Plus, Star, X } from 'lucide-react';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';
import { ProductModelViewer } from './product-model-viewer';

export interface StorefrontVariant {
  id: string; title: string; sku: string | null; price_cents: string;
  compare_at_price_cents: string | null; options: Record<string, string>; available: number; image_id?: string | null; image_alt?: string | null;
}
export interface StorefrontProductImage { id: string; alt: string; position: number }

export function ProductDetailClient({ slug, handle, currency, product, theme, ratings, translations, locale, imageBase }: {
  slug: string; handle: string; currency: string; theme: string;
  translations?: ThemeStudio['translations']; locale?: string;
  imageBase?: string;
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

  function addToBag() {
    if (!bag || !selected || selected.available < quantity) return;
    const id = selected.id ? `${handle}::${selected.id}` : handle;
    bag.update(id, quantity);
    setNotice(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your bag.`);
  }

  if (!bag) return null;
  const image = imageUrl ? <Image src={imageUrl} alt={(selected?.image_id && !galleryImageManuallySelected ? selected.image_alt : activeGalleryImage?.alt || product.image_alt) || product.title} width={1000} height={1000} priority unoptimized className="size-full object-contain" /> : <div className="grid size-full place-items-center text-sm text-gray-400">No product image</div>;

  const reviews = ratings?.items.split('\n').map((line) => line.split('|').map((part) => part.trim())).filter((parts) => parts[0] && parts[1]) ?? [];
  return <div className={`ssc-pdp ssc-pdp-${theme}`}>
    <div className="ssc-pdp-gallery" onTouchStart={(event) => { (event.currentTarget as HTMLDivElement).dataset.touchStartX = String(event.touches[0]?.clientX ?? 0); }} onTouchEnd={(event) => { const start = Number((event.currentTarget as HTMLDivElement).dataset.touchStartX ?? 0); const delta = (event.changedTouches[0]?.clientX ?? start) - start; if (Math.abs(delta) < 55) return; const media = product.images?.length ? product.images : product.image_id ? [{ id: product.image_id, alt: product.image_alt ?? '', position: 0 }] : []; if (!media.length) return; const current = Math.max(0, media.findIndex((item) => item.id === activeImageId)); const next = (current + (delta < 0 ? 1 : -1) + media.length) % media.length; setGalleryImageId(media[next]!.id); setGalleryImageManuallySelected(true); setZoomed(false); }}>
      <button type="button" className="ssc-pdp-main-image" onClick={() => imageUrl && setZoomed(true)} aria-label={imageUrl ? 'Open product image' : 'No product image available'}>{image}<span className="ssc-pdp-zoom"><Maximize2 size={17} /> View</span></button>
      {(product.images?.length ? product.images : product.image_id ? [{ id: product.image_id, alt: product.image_alt ?? '', position: 0 }] : []).map((item) => <button key={item.id} type="button" className="ssc-pdp-thumbnail" onClick={() => { setGalleryImageId(item.id); setGalleryImageManuallySelected(true); setZoomed(false); }} aria-label={`View ${item.alt || `product image ${item.position + 1}`}`} aria-pressed={activeImageId === item.id}><Image src={`${productImages}/${encodeURIComponent(item.id)}`} alt={item.alt || product.title} width={180} height={180} unoptimized className="size-full object-contain" /></button>)}
      {product.video_url && <video className="ssc-pdp-video" controls playsInline preload="metadata" src={product.video_url} aria-label={`${product.title} product video`}/>}
      {product.model_url && <div className="ssc-pdp-model"><ProductModelViewer src={product.model_url} alt={`Interactive 3D model of ${product.title}`}/></div>}
    </div>
    <section className="ssc-pdp-info">
      <a className="ssc-pdp-back" href={`${base}/products`}>← Continue shopping</a>
      {product.vendor && <p className="ssc-pdp-vendor">{product.vendor}</p>}
      <h1>{product.title}</h1>
      <div className="ssc-pdp-price">{price === null ? 'Price unavailable' : formatMoney(price, currency)}{compareAt !== null && compareAt > (price ?? 0) && <><del>{formatMoney(compareAt, currency)}</del><span className="ssc-pdp-sale">Sale</span></>}</div>
      {product.product_type === 'digital' && <p className="ssc-pdp-digital">Digital product · no shipping required</p>}
      {optionNames.map((name) => {
        const values = Array.from(new Set(variants.map((variant) => optionValue(variant, name)).filter((value): value is string => Boolean(value))));
        return values.length ? <fieldset key={name} className="ssc-pdp-options"><legend>{name}<span>{selectedOptions[name] ? `: ${selectedOptions[name]}` : ''}</span></legend><div>{values.map((value) => <button key={value} type="button" disabled={!isOptionAvailable(name, value)} aria-pressed={selectedOptions[name] === value} onClick={() => selectOption(name, value)}>{value}</button>)}</div></fieldset> : null;
      })}
      {selected?.sku && <p className="ssc-pdp-sku">SKU {selected.sku}</p>}
      <p className={`ssc-pdp-stock ${maxQuantity ? '' : 'is-out'}`}>{maxQuantity ? (maxQuantity <= 5 ? `Only ${maxQuantity} available` : 'In stock') : 'Currently unavailable'}</p>
      {maxQuantity > 0 && <div className="ssc-pdp-quantity"><span>Quantity</span><div><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={16} /></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}><Plus size={16} /></button></div></div>}
      <button type="button" className="ssc-pdp-add" disabled={!selected || !maxQuantity} onClick={addToBag}>{maxQuantity ? 'Add to bag' : strings.soldOut}</button>
      {notice && <p role="status" className="ssc-pdp-notice">{notice}</p>}
      {product.description && <section className="ssc-pdp-description"><h2>Details</h2><p>{product.description}</p></section>}
      {product.tags.length > 0 && <p className="ssc-pdp-tags">{product.tags.join(' · ')}</p>}
      {product.product_type === 'physical' && <p className="ssc-pdp-delivery">Shipping options and delivery rates are shown at checkout when configured by the store.</p>}
    </section>
    {zoomed && imageUrl && <div className="ssc-pdp-lightbox" role="dialog" aria-modal="true" aria-label={`${product.title} image`} onClick={() => setZoomed(false)}><button type="button" aria-label="Close image viewer" onClick={() => setZoomed(false)}><X /></button><div onClick={(event) => event.stopPropagation()}>{image}</div></div>}
    {ratings && <section className="ssc-pdp-reviews" id="product-reviews"><div className="ssc-pdp-reviews-heading"><p className="ssc-pdp-vendor">CUSTOMER REVIEWS</p><h2>{ratings.heading}</h2><p>Reviews from customers who love this piece.</p></div><div className="ssc-pdp-review-summary"><strong>{ratings.rating}</strong><span>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={17} fill="currentColor" />)}</span><small>Based on {ratings.reviewCount} reviews</small></div>{reviews.map(([title, body, author], index) => <article key={`${title}-${index}`}><span aria-label="5 out of 5 stars">★★★★★</span><h3>{title}</h3><p>{body}</p><small>{author || 'Verified buyer'}</small></article>)}</section>}
  </div>;
}
