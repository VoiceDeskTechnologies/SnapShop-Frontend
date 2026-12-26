'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Package, Plus } from 'lucide-react';
import { AnnouncementBar } from '../announcement-bar';
import { StoreNavigation } from '../store-navigation';
import type { EditorialTheme } from '../../lib/hyperion';
import { ShoppingBagToggle, useShoppingBag } from './shopping-bag';
import styles from './editorial-storefront.module.css';

export interface EditorialProduct {
  id: string;
  title: string;
  price: string;
  href: string;
  image?: string;
  imageAlt?: string;
}

interface EditorialStorefrontProps {
  theme: EditorialTheme;
  base: string;
  name: string;
  headline: string;
  description: string;
  heroImage?: string;
  heroImageAlt?: string;
  announcement?: { text: string; motion: 'still' | 'scroll' };
  products: EditorialProduct[];
  pages: { handle: string; title: string }[];
  navigationLinks?: { href: string; label: string }[];
  policies: { handle: string; title: string }[];
  contact: { email: string | null; phone: string | null; address: string | null } | null;
}

export function EditorialStorefront({ theme, base, name, headline, description, heroImage, heroImageAlt = '', announcement, products, pages, navigationLinks, policies, contact }: EditorialStorefrontProps) {
  const bag = useShoppingBag();
  if (!bag) throw new Error('Editorial storefront must be inside its shopping bag provider');
  const beauty = theme === 'atelier-beauty';
  return <main className={`${styles.store} ${beauty ? styles.beauty : styles.fashion}`}>
    {announcement && <AnnouncementBar {...announcement} />}
    <header className={styles.header}>
      <Link href={base} className={styles.wordmark}>{name}</Link>
      <div className={styles.headerActions}>
        <StoreNavigation links={navigationLinks?.length ? navigationLinks : [{ href: '#store-products', label: 'Products' }, ...pages.map((page) => ({ href: `${base}/pages/${encodeURIComponent(page.handle)}`, label: page.title }))]} />
        <ShoppingBagToggle />
      </div>
    </header>
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{name}</p>
        <h1>{headline}</h1>
        {description && <p className={styles.description}>{description}</p>}
        <a href="#store-products" className={styles.button}>Explore products <span aria-hidden="true">↗</span></a>
      </div>
      <div className={styles.heroImage}>
        {heroImage && <Image src={heroImage} alt={heroImageAlt} fill unoptimized priority sizes="(max-width: 700px) 100vw, 55vw" className={styles.image} />}
      </div>
    </section>
    <section id="store-products" className={styles.products}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>{name}</p>
        <h2>{beauty ? 'Discover our products' : 'Explore the collection'}</h2></div>
        <span>{products.length} {products.length === 1 ? 'product' : 'products'}</span>
      </div>
      {products.length === 0 ? <p className={styles.empty}>No products available yet.</p> :
        <div className={styles.grid}>{products.map((product) => {
          const bagProduct = bag.products.find((item) => item.id === product.id);
          return <article className={styles.card} key={product.id}>
            <Link href={product.href} className={styles.productImage} aria-label={`View ${product.title}`}>
              {product.image ? <Image src={product.image} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 50vw, 25vw" className={styles.image} />
                : <Package size={38} strokeWidth={1} aria-hidden="true" />}
            </Link>
            <div className={styles.productMeta}><Link href={product.href}>{product.title}</Link><span>{product.price}</span></div>
            <button type="button" className={styles.quickAdd} disabled={!bagProduct || bagProduct.priceCents === null}
              onClick={() => bag.update(product.id, 1)} aria-label={`Add ${product.title} to shopping bag`}><Plus size={14} aria-hidden="true" /> Add to bag</button>
          </article>;
        })}</div>}
    </section>
    <section className={styles.editorial} aria-label="Store introduction">
      <div className={styles.editorialImage} aria-hidden="true" />
      <div><p className={styles.eyebrow}>{name}</p><h2>{headline}</h2>{description && <p className={styles.description}>{description}</p>}</div>
    </section>
    <footer className={styles.footer}>
      <div><Link href={base} className={styles.footerName}>{name}</Link>{description && <p>{description}</p>}</div>
      {pages.length > 0 && <nav aria-label="Store pages"><h2>Explore</h2>{pages.map((page) => <Link key={page.handle} href={`${base}/pages/${encodeURIComponent(page.handle)}`}>{page.title}</Link>)}</nav>}
      {policies.length > 0 && <nav aria-label="Store policies"><h2>Policies</h2>{policies.map((policy) => <Link key={policy.handle} href={`${base}/policies/${encodeURIComponent(policy.handle)}`}>{policy.title}</Link>)}</nav>}
      {contact && (contact.email || contact.phone || contact.address) && <div><h2>Contact</h2>
        {contact.email && <a href={`mailto:${encodeURIComponent(contact.email)}`}>{contact.email}</a>}
        {contact.phone && <p>{contact.phone}</p>}{contact.address && <p>{contact.address}</p>}
      </div>}
    </footer>
  </main>;
}
