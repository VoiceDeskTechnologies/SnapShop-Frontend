'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, Minus, Plus, Star, X } from 'lucide-react';
import { useState } from 'react';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';
import type { PrettyNpinkDemoProduct } from '@/lib/pretty-n-pink-demo';
import { prettyNpinkDemoProducts } from '@/lib/pretty-n-pink-demo';
import type { FashionLayoutPreset } from '@/lib/storefront-sections';

const colors = [
  { name: 'Black', value: '#211e1d' },
  { name: 'Pink', value: '#e48f9f' },
  { name: 'Cream', value: '#e9dfd0' },
];
const sizes = ['XS', 'S', 'M', 'L', 'XL'];

export function DemoProductDetail({ product, base, layout = 'bold-streetwear' }: { product: PrettyNpinkDemoProduct; base: string; layout?: FashionLayoutPreset }) {
  const bag = useShoppingBag();
  const gallery = [product, ...prettyNpinkDemoProducts.filter((item) => item.handle !== product.handle).slice(0, 3)];
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Black');
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const rating = '4.9';
  const layoutQuery = `?layout=${layout}`;

  function addToBag() {
    bag?.update(product.handle, quantity);
    setNotice(`${quantity} ${quantity === 1 ? 'item' : 'items'} added to your bag.`);
  }

  return <>
    <section className="ssc-demo-product-detail">
      <Link className="ssc-demo-back" href={`${base}/products${layoutQuery}`}>← Back to all styles</Link>
      <div className="ssc-demo-product-gallery">
        <div className="ssc-demo-product-photo">
          <Image src={gallery[activeImage]!.image} alt={gallery[activeImage]!.imageAlt} fill priority unoptimized sizes="(max-width: 760px) 100vw, 52vw" />
          <span className="ssc-demo-image-count">{activeImage + 1} / {gallery.length}</span>
        </div>
        <div className="ssc-demo-thumbnails" aria-label="Product images">
          {gallery.map((image, index) => <button key={`${image.handle}-${index}`} type="button" aria-label={`Show product image ${index + 1}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)}><Image src={image.image} alt={image.imageAlt} fill unoptimized sizes="110px" /></button>)}
        </div>
      </div>
      <div className="ssc-demo-product-copy">
        <p className="ssc-demo-eyebrow">{product.categoryTitle.toUpperCase()} · NEW SEASON</p>
        <h1>{product.title}</h1>
        <a className="ssc-demo-rating-link" href="#demo-reviews"><span aria-label={`${rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill="currentColor" />)}</span><strong>{rating}</strong><small>128 reviews</small></a>
        <strong className="ssc-demo-product-price">{formatMoney(product.priceCents, 'USD')}</strong>
        <p className="ssc-demo-product-description">Meet your new go-to. A standout Pretty N’ Pink look made for day plans, late nights, and everything in between.</p>
        <fieldset className="ssc-demo-variant-group"><legend>Color <span>{selectedColor}</span></legend><div className="ssc-demo-color-options">{colors.map((color) => <button key={color.name} type="button" title={color.name} aria-label={color.name} aria-pressed={selectedColor === color.name} style={{ '--variant-color': color.value } as React.CSSProperties} onClick={() => setSelectedColor(color.name)}>{selectedColor === color.name && <Check size={15} />}</button>)}</div></fieldset>
        <fieldset className="ssc-demo-variant-group"><legend>Size <span>{selectedSize}</span></legend><div className="ssc-demo-size-options">{sizes.map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)}>{size}</button>)}</div><button className="ssc-demo-size-guide" type="button" onClick={() => setSizeGuideOpen(true)}>Size guide</button></fieldset>
        <div className="ssc-demo-purchase-row"><div className="ssc-demo-quantity" aria-label="Quantity"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} /></button><output>{quantity}</output><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(10, value + 1))}><Plus size={15} /></button></div><button className="ssc-demo-add-button" type="button" onClick={addToBag}>Add to bag</button></div>
        {notice && <p className="ssc-demo-add-notice" role="status">{notice}</p>}
        <p className="ssc-demo-product-note">Free shipping on orders over $75. Easy returns within 30 days.</p>
        <Link className="ssc-demo-continue" href={`${base}/collections/${product.category}${layoutQuery}`}>Shop {product.categoryTitle.toLowerCase()}</Link>
      </div>
    </section>
    {sizeGuideOpen && <div className="ssc-demo-size-backdrop" role="presentation" onClick={() => setSizeGuideOpen(false)}><section className="ssc-demo-size-modal" role="dialog" aria-modal="true" aria-labelledby="demo-size-title" onClick={(event) => event.stopPropagation()}><button type="button" aria-label="Close size guide" onClick={() => setSizeGuideOpen(false)}><X size={18}/></button><p className="ssc-demo-eyebrow">FIND YOUR FIT</p><h2 id="demo-size-title">Size guide</h2><p>Use this guide as a starting point. If you prefer a relaxed fit, size up.</p><div className="ssc-demo-size-table"><span>Size</span><span>Bust</span><span>Waist</span><span>Hip</span>{[['XS','31–33 in','24–26 in','34–36 in'],['S','33–35 in','26–28 in','36–38 in'],['M','35–37 in','28–30 in','38–40 in'],['L','37–40 in','30–33 in','40–43 in'],['XL','40–43 in','33–36 in','43–46 in']].flatMap((row) => row.map((value, index) => <span key={`${row[0]}-${index}`}>{value}</span>))}</div></section></div>}
    <section id="demo-reviews" className="ssc-demo-reviews"><div><p className="ssc-demo-eyebrow">THE FIT CHECK</p><h2>Loved by the girls and guys</h2><p>Real style, real love. Here’s what shoppers are saying.</p></div><div className="ssc-demo-reviews-score"><strong>{rating}</strong><span>{Array.from({ length: 5 }, (_, index) => <Star key={index} size={17} fill="currentColor" />)}</span><small>Based on 128 reviews</small></div><article><span>★★★★★</span><h3>Even better in person</h3><p>The fit is so good and the fabric feels amazing. I already want it in another color.</p><small>Jasmine R. · Verified buyer</small></article><article><span>★★★★★</span><h3>My new favorite look</h3><p>Easy to style, super flattering, and exactly what I wanted for a night out.</p><small>Alex M. · Verified buyer</small></article></section>
    <section className="ssc-demo-benefits"><div><span>01</span><strong>Easy, everyday delivery</strong><small>Free shipping over $75</small></div><div><span>02</span><strong>Find your perfect fit</strong><small>Size and color choices for every look</small></div><div><span>03</span><strong>Love it or return it</strong><small>Easy returns within 30 days</small></div></section>
    <section className="ssc-demo-related"><div className="ssc-demo-related-heading"><div><p className="ssc-demo-eyebrow">STYLE IT YOUR WAY</p><h2>You may also like</h2></div><Link href={`${base}/products${layoutQuery}`}>Shop all styles →</Link></div><div className="ssc-demo-related-grid">{prettyNpinkDemoProducts.filter((item) => item.handle !== product.handle).slice(0, 4).map((item) => <Link key={item.handle} href={`${base}/products/${item.handle}${layoutQuery}`} className="ssc-demo-related-card"><div><Image src={item.image} alt={item.imageAlt} fill unoptimized sizes="(max-width: 700px) 45vw, 20vw" /></div><span>{item.title}</span><strong>{formatMoney(item.priceCents, 'USD')}</strong></Link>)}</div></section>
  </>;
}
