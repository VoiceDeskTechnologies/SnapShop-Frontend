'use client';

import React, { useMemo, useState } from "react";
import { ShoppingBagCountIcon } from '@/components/icons/icon-system';

export type BeautyProduct = {
  id: string;
  title: string;
  subtitle?: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  tag?: string;
  category?: string;
};

type Props = {
  products?: BeautyProduct[];
  settings?: Record<string, string | number | boolean>;
  onAddToCart?: (product: BeautyProduct) => void;
};

const demoProducts: BeautyProduct[] = [
  { id:"b1", title:"Cloud Milk Cleanser", subtitle:"A gentle daily cleanse · 150 ml", price:28, image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", tag:"BESTSELLER", category:"Cleansers" },
  { id:"b2", title:"Dewdrop Hydration Serum", subtitle:"A replenishing daily layer · 30 ml", price:42, image:"https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=85", tag:"NEW", category:"Serums" },
  { id:"b3", title:"Soft Focus Face Cream", subtitle:"Comforting moisture · 50 ml", price:36, image:"https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85", category:"Moisturisers" },
  { id:"b4", title:"Sunday Glow Body Oil", subtitle:"Silky finish · 100 ml", price:32, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=85", category:"Body" }
];

const money = (n:number) => `$${n.toFixed(2)}`;

export function AtelierBeautyTheme({ products = demoProducts, settings = {}, onAddToCart }: Props) {
  const [page, setPage] = useState<"home"|"shop"|"product"|"cart">("home");
  const [selected, setSelected] = useState<BeautyProduct | null>(products[0] ?? demoProducts[0] ?? null);
  const [cart, setCart] = useState<BeautyProduct[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const visibleProducts = useMemo(() => products.length ? products : demoProducts, [products]);
  const announcement = String(settings.announcementText ?? "Complimentary delivery on orders over $75");
  const brandName = String(settings.brandName ?? "THE BEAUTY EDIT");
  const accent = String(settings.accentColor ?? "#A86F65");

  const add = (p:BeautyProduct) => { setCart(old => [...old,p]); onAddToCart?.(p); };
  const go = (p:"home"|"shop"|"cart") => { setPage(p); setMenuOpen(false); window.scrollTo({top:0,behavior:"smooth"}); };
  const openProduct = (p:BeautyProduct) => { setSelected(p); setPage("product"); window.scrollTo({top:0,behavior:"smooth"}); };

  return <div className="atelier-beauty" style={{"--ab-accent":accent} as React.CSSProperties}>
    {settings.announcementEnabled !== false && <div className="ab-announcement">{announcement}</div>}
    <header className="ab-header">
      <button className="ab-menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle navigation">☰</button>
      <button className="ab-brand" onClick={()=>go("home")}>{brandName}</button>
      <nav className={menuOpen ? "ab-nav is-open" : "ab-nav"}>
        <button onClick={()=>go("shop")}>SHOP ALL</button><button onClick={()=>go("shop")}>SKINCARE</button>
        <button onClick={()=>go("shop")}>BODY</button><button onClick={()=>go("shop")}>OUR APPROACH</button>
      </nav>
      <div className="ab-actions"><button aria-label="Search" onClick={()=>go("shop")}>⌕</button><button aria-label="Account unavailable in demo" disabled>♙</button><button aria-label={`Shopping bag, ${cart.length} ${cart.length === 1 ? "item" : "items"}`} onClick={()=>go("cart")}><ShoppingBagCountIcon count={cart.length} /></button></div>
    </header>

    {page === "home" && <>
      <section className="ab-hero">
        <div className="ab-hero-copy"><p className="ab-kicker">A RITUAL, REIMAGINED</p><h1>Your skin,<br/><em>in its element.</em></h1><p>Thoughtful formulas. Considered essentials. A little more care, every day.</p><button className="ab-button" onClick={()=>go("shop")}>DISCOVER THE EDIT <span>↗</span></button><span className="ab-hero-note">CARE, CONSIDERED. ALWAYS.</span></div>
        <div className="ab-hero-image"><img src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1400&q=90" alt="Minimal skincare product editorial"/></div>
      </section>

      <section className="ab-promises"><div><span>01</span><strong>THOUGHTFUL INGREDIENTS</strong></div><div><span>02</span><strong>MADE FOR DAILY RITUALS</strong></div><div><span>03</span><strong>CARE WITHOUT THE NOISE</strong></div></section>

      <section className="ab-section">
        <div className="ab-section-head"><div><p className="ab-kicker">THE ROUTINE EDIT</p><h2>The daily essentials</h2></div><button className="ab-link" onClick={()=>go("shop")}>SHOP ALL ↗</button></div>
        <ProductGrid products={visibleProducts.slice(0,4)} onOpen={openProduct} onAdd={add}/>
      </section>

      <section className="ab-ingredient">
        <div className="ab-ingredient-image"><img src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1300&q=85" alt="Beauty oils and skincare ingredients"/></div>
        <div className="ab-ingredient-copy"><p className="ab-kicker">THE POWER OF THE FORMULA</p><h2>Less,<br/><em>but better.</em></h2><p>A considered approach to everyday care, with ingredients chosen for a reason. No complicated routines. Just the things that feel good to come back to.</p><button className="ab-button ab-button-outline" onClick={()=>go("shop")}>OUR APPROACH <span>↗</span></button></div>
      </section>

      <section className="ab-ritual"><p className="ab-kicker">A FEW MOMENTS, JUST FOR YOU</p><h2>A routine that feels like you.</h2><div className="ab-ritual-steps"><div><span>01</span><h3>Cleanse</h3><p>A fresh start, morning or night.</p></div><div><span>02</span><h3>Treat</h3><p>Give your skin a little extra care.</p></div><div><span>03</span><h3>Moisturise</h3><p>Finish with comfort and softness.</p></div></div></section>

      <section className="ab-quote"><p className="ab-kicker">KIND WORDS</p><blockquote>“It feels like a small, lovely moment in my day. My routine finally feels simple.”</blockquote><span>— A NOTE FROM THE COMMUNITY</span></section>
      <Newsletter email={email} setEmail={setEmail} subscribed={subscribed} setSubscribed={setSubscribed}/>
    </>}

    {page === "shop" && <main className="ab-section ab-shop"><p className="ab-kicker">THE COLLECTION</p><div className="ab-section-head"><h1>Shop all</h1><span>{visibleProducts.length} essentials</span></div><ProductGrid products={visibleProducts} onOpen={openProduct} onAdd={add}/></main>}

    {page === "product" && selected && <main className="ab-product-page"><div className="ab-product-image"><img src={selected.image} alt={selected.title}/></div><div className="ab-product-info"><p className="ab-kicker">{selected.category || "THE COLLECTION"}</p><h1>{selected.title}</h1><p className="ab-product-subtitle">{selected.subtitle || "A considered essential for your daily ritual."}</p><p className="ab-price">{money(selected.price)} {selected.compareAtPrice && <del>{money(selected.compareAtPrice)}</del>}</p><p className="ab-description">A thoughtful everyday formula designed to make your routine feel simple, considered and lovely. Add it to your ritual and make a little room for care.</p><div className="ab-detail-line"><span>HOW TO USE</span><span>Apply as part of your daily routine.</span></div><div className="ab-detail-line"><span>GOOD TO KNOW</span><span>See product packaging for full ingredients.</span></div><button className="ab-button ab-add" onClick={()=>add(selected)}>ADD TO BAG · {money(selected.price)}</button><p className="ab-note">Shipping and returns calculated at checkout.</p></div></main>}

    {page === "cart" && <main className="ab-section ab-cart"><p className="ab-kicker">YOUR SELECTION</p><h1>Your bag ({cart.length})</h1>{cart.length===0?<div className="ab-empty"><p>Your bag is waiting for something lovely.</p><button className="ab-button" onClick={()=>go("shop")}>CONTINUE SHOPPING ↗</button></div>:<><div className="ab-cart-list">{cart.map((p,i)=><div className="ab-cart-row" key={`${p.id}-${i}`}><img src={p.image} alt=""/><div><strong>{p.title}</strong><p>{money(p.price)}</p></div><button onClick={()=>setCart(old=>old.filter((_,idx)=>idx!==i))}>REMOVE</button></div>)}</div><div className="ab-cart-total"><strong>SUBTOTAL</strong><strong>{money(cart.reduce((sum,p)=>sum+p.price,0))}</strong></div><button className="ab-button ab-add" disabled>CHECKOUT UNAVAILABLE IN DEMO</button></>}</main>}

    <footer className="ab-footer"><div className="ab-footer-main"><div><span className="ab-footer-brand">{brandName}</span><p>Make room for a little care.</p></div><div><strong>DISCOVER</strong><button onClick={()=>go("shop")}>Shop all</button><button onClick={()=>go("shop")}>Skincare</button><button onClick={()=>go("shop")}>Body</button></div><div><strong>CLIENT CARE</strong><a href="#shipping">Shipping & returns</a><a href="#contact">Contact</a><a href="#faq">FAQs</a></div><div><strong>FOLLOW ALONG</strong><p>Small rituals. Lovely things.</p></div></div><div className="ab-footer-bottom"><span>© {new Date().getFullYear()} {brandName}. DEMO THEME.</span><span>TERMS · PRIVACY · ACCESSIBILITY</span></div></footer>
  </div>;
}

function ProductGrid({products,onOpen,onAdd}:{products:BeautyProduct[];onOpen:(p:BeautyProduct)=>void;onAdd:(p:BeautyProduct)=>void}) {
  return <div className="ab-product-grid">{products.map(p=><article className="ab-product-card" key={p.id}><button className="ab-product-photo" onClick={()=>onOpen(p)}><img src={p.image} alt={p.title}/>{p.tag&&<span>{p.tag}</span>}</button><div className="ab-product-meta"><button onClick={()=>onOpen(p)}>{p.title}<small>{p.subtitle}</small></button><strong>{money(p.price)}</strong></div><button className="ab-quick-add" onClick={()=>onAdd(p)}>ADD TO BAG +</button></article>)}</div>;
}

function Newsletter({email,setEmail,subscribed,setSubscribed}:{email:string;setEmail:(v:string)=>void;subscribed:boolean;setSubscribed:(v:boolean)=>void}) {
  return <section className="ab-newsletter"><div><p className="ab-kicker">A NOTE FROM US</p><h2>A little care,<br/><em>in your inbox.</em></h2><p>New rituals, thoughtful notes and first access to the good things.</p></div>{subscribed?<strong>DEMO ONLY. NO SUBSCRIPTION WAS MADE.</strong>:<form onSubmit={e=>{e.preventDefault();if(email.includes("@"))setSubscribed(true);}}><input type="email" required aria-label="Email address" placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button type="submit">TRY DEMO ↗</button></form>}</section>;
}
