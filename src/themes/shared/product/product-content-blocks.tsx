'use client';

import Image from 'next/image';
import { Heart, Leaf, Ruler, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProductBlockStyle, RelatedProduct } from '@/lib/product-template';

const icons = { heart: Heart, leaf: Leaf, ruler: Ruler, truck: Truck };

export function ProductContentIcon({ name }: { name?: string }) {
  const Icon = name && Object.hasOwn(icons, name) ? icons[name as keyof typeof icons] : null;
  return Icon && <Icon size={17} aria-hidden="true"/>;
}

export function ProductDescription({ description, style }: { description: string; style?: ProductBlockStyle }) {
  const [expanded, setExpanded] = useState(false);
  const heading = style?.label || 'Details';
  if (style?.mode === 'accordion') return <details className="ssc-pdp-description"><summary>{heading}</summary><p>{description}</p></details>;
  const canExpand = Boolean(style?.enabled && description.length > 240);
  return <section className="ssc-pdp-description"><h2>{heading}</h2>
    <p>{canExpand && !expanded ? description.slice(0, 240).trimEnd() + '?' : description}</p>
    {canExpand && <button type="button" aria-expanded={expanded} onClick={() => setExpanded(current => !current)} className="mt-2 underline">{expanded ? 'Show less' : 'Read more'}</button>}
  </section>;
}

export function ProductCards({ items, style, carousel, onAdd }: {
  items: RelatedProduct[]; style?: ProductBlockStyle; carousel?: boolean; onAdd?: (id: string) => void;
}) {
  return <div className="ssc-product-template-cards" data-carousel={carousel || undefined} style={{ '--product-columns': style?.columns ?? 4 } as React.CSSProperties}>
    {items.map(item => <div key={item.href} className="min-w-0 rounded-lg border border-current/15 p-2">
      <a href={item.href} className="block hover:underline">
        {item.image && <Image src={item.image} alt="" width={240} height={300} unoptimized className={'mb-2 w-full rounded-md object-cover ' + (style?.mode === 'square' ? 'aspect-square' : 'aspect-[4/5]')}/>}
        <span className="block text-sm font-medium">{item.title}</span><span className="text-xs">{item.price}</span>
      </a>
      {onAdd && item.cartId && <button type="button" className="mt-2 rounded border border-current/25 px-2 py-1 text-xs" onClick={() => onAdd(item.cartId!)}>Quick add<span className="sr-only"> {item.title}</span></button>}
    </div>)}
  </div>;
}

export function useRecentlyViewedProducts(base: string, handle: string, products: RelatedProduct[], preview?: boolean) {
  const [paths, setPaths] = useState<string[]>([]);
  useEffect(() => {
    if (preview) return;
    const key = 'kwikpages:recent:' + base;
    const current = base + '/products/' + encodeURIComponent(handle);
    let previous: string[] = [];
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      previous = Array.isArray(stored) ? stored.filter((path): path is string => typeof path === 'string' && path.startsWith(base + '/products/') && path !== current).slice(0, 10) : [];
      localStorage.setItem(key, JSON.stringify([current, ...previous].slice(0, 10)));
    } catch {
      // The section stays empty if storage is blocked.
    }
    queueMicrotask(() => setPaths(previous));
  }, [base, handle, preview]);
  return preview ? products.slice(0, 6) : paths.flatMap(path => products.find(product => product.href === path) ?? []);
}

export function ProductMarkup({ html }: { html: string }) {
  const policy = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src https: data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">";
  return <iframe title="Product HTML content" sandbox="" referrerPolicy="no-referrer" srcDoc={policy + html} className="ssc-product-markup min-h-40 w-full border-0"/>;
}
