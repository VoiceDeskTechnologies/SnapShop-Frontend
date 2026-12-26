'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownRight, ArrowRight, Package, Plus, ShoppingBag } from 'lucide-react';
import type { HyperionLayout } from '@/lib/hyperion';
import { useShoppingBag } from './shopping-bag';
import styles from './hyperion-home.module.css';

export interface HyperionProduct {
  id: string;
  title: string;
  price: string;
  href: string;
  image?: string;
}

interface HyperionHomeProps {
  layout: HyperionLayout;
  name: string;
  headline: string;
  description: string;
  products: HyperionProduct[];
  heroImage?: string;
  heroImageAlt?: string;
  onProductSelect?: (id: string) => void;
  onQuickAdd?: (id: string) => void;
}

export function HyperionHome({ layout, name, headline, description, products, heroImage, heroImageAlt = '', onProductSelect, onQuickAdd }: HyperionHomeProps) {
  const bag = useShoppingBag();
  const featured = products[0];
  const card = (product: HyperionProduct, index: number) => {
    const bagProduct = bag?.products.find((item) => item.id === product.id);
    const contents = <>
      <div className={styles.productImage}>
        {product.image ? <Image src={product.image} alt="" fill unoptimized={!onProductSelect} sizes="(max-width: 767px) 72vw, 25vw" className={styles.image} />
          : <Package aria-hidden="true" size={40} strokeWidth={1} />}
        <span className={styles.productNumber}>{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className={styles.productDetails}><h3>{product.title}</h3><span>{product.price}</span></div>
      <span className={styles.productLink}>View product <ArrowRight size={14} aria-hidden="true" /></span>
    </>;
    return <article className={styles.card} key={product.id}>
      {onProductSelect
        ? <button type="button" className={styles.cardLink} onClick={() => onProductSelect(product.id)}>{contents}</button>
        : <Link className={styles.cardLink} href={product.href}>{contents}</Link>}
      {(onQuickAdd || bag) && <button type="button" className={styles.quickAdd}
        aria-label={`Add ${product.title} to ${onQuickAdd ? 'demo cart' : 'shopping bag'}`}
        disabled={!onQuickAdd && (!bagProduct || bagProduct.priceCents === null)}
        onClick={() => onQuickAdd ? onQuickAdd(product.id) : bag?.update(product.id, 1)}>
        <ShoppingBag size={19} aria-hidden="true" /><Plus size={11} aria-hidden="true" className={styles.quickAddPlus} />
      </button>}
    </article>;
  };

  return <div className={`${styles.home} ${styles[layout]}`}>
    <section className={`${styles.hero} ${heroImage ? '' : styles.heroWithoutImage}`}>
      <div className={styles.heroCopy}>
        <div className={styles.eyebrow}><span /> {name} / THE COLLECTION</div>
        <h1>{headline}</h1>
        {description && <p>{description}</p>}
        <a href="#hyperion-products" className={styles.primaryLink}>Explore products <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <div className={styles.heroArt}>
        {heroImage && <div className={styles.heroForeground}>
          <Image src={heroImage} alt={heroImageAlt} fill unoptimized priority sizes="(max-width: 800px) 90vw, 50vw" className={styles.heroImage} />
        </div>}
        <span className={styles.artLabel} aria-hidden="true">DESIGNED FOR<br />WHAT&apos;S NEXT</span>
        <span className={styles.artIndex} aria-hidden="true">{layout.replace('home-', '0')} / 03</span>
      </div>
      {layout === 'home-3' && <span className={styles.heroMarker} aria-hidden="true"><ArrowDownRight size={30} /> EXPLORE THE COLLECTION</span>}
    </section>

    {layout === 'home-2' && <div className={styles.ticker} aria-hidden="true">
      <span>DISCOVER</span><span>YOUR NEXT FAVOURITE</span><span>EXPLORE THE COLLECTION</span><span>DISCOVER</span>
    </div>}

    <section id="hyperion-products" className={styles.catalogue}>
      <div className={styles.sectionHeading}>
        <div><p>THE {name.toLocaleUpperCase()} EDIT</p><h2>{layout === 'home-2' ? 'Explore the collection.' : layout === 'home-3' ? 'Find your next favourite.' : 'Featured products.'}</h2></div>
        <span>{String(products.length).padStart(2, '0')} PRODUCTS <ArrowDownRight size={18} aria-hidden="true" /></span>
      </div>
      {products.length === 0
        ? <p className={styles.empty}>No products available yet.</p>
        : <>
          {products.length > 1 && <p className="mobile-swipe-hint">Swipe to explore products</p>}
          <div className={`${styles.productGrid} mobile-product-rail`} role="region" aria-label="Products, scroll horizontally to explore" tabIndex={0}>{products.map(card)}</div>
        </>}
    </section>

    {layout === 'home-3' && featured && <section className={styles.closing}>
      <p>THE COLLECTION, REIMAGINED</p><h2>Explore the details.</h2>
      {onProductSelect
        ? <button type="button" onClick={() => onProductSelect(featured.id)}>Discover {featured.title} <ArrowRight size={16} aria-hidden="true" /></button>
        : <Link href={featured.href}>Discover {featured.title} <ArrowRight size={16} aria-hidden="true" /></Link>}
    </section>}
  </div>;
}
