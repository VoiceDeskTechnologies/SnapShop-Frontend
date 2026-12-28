'use client';

import React, { useMemo, useState } from "react";
import { ShoppingBagCountIcon } from '@/components/icons/icon-system';

export type VelocityProduct = {
  id: string; title: string; price: number; compareAtPrice?: number;
  image: string; tag?: string; category?: string;
};

type Props = {
  products?: VelocityProduct[];
  settings?: Record<string, string | number | boolean>;
  onAddToCart?: (product: VelocityProduct) => void;
};

const demoProducts: VelocityProduct[] = [
  { id:"p1", title:"The Sculpted One-Shoulder Dress", price:68, compareAtPrice:88, image:"https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85", tag:"BEST SELLER", category:"Dresses" },
  { id:"p2", title:"After Hours Tailored Set", price:92, image:"https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85", tag:"JUST DROPPED", category:"Sets" },
  { id:"p3", title:"Essential Form-Fit Top", price:34, compareAtPrice:42, image:"https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=85", category:"Tops" },
  { id:"p4", title:"The Weekend Wide-Leg Jean", price:74, image:"https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85", category:"Denim" }
];

const money = (n:number) => `$${n.toFixed(2)}`;

export function VelocityTheme({ products = demoProducts, settings = {}, onAddToCart }: Props) {
  const [page, setPage] = useState<"home"|"shop"|"product"|"cart">("home");
  const [selected, setSelected] = useState<VelocityProduct | null>(products[0] ?? demoProducts[0] ?? null);
  const [cart, setCart] = useState<VelocityProduct[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const announcement = String(settings.announcementText ?? "NEW DROP: Shop the latest arrivals");
  const announcementEnabled = settings.announcementEnabled !== false;
  const logo = String(settings.logoText ?? "LUXIOUS");
  const accent = String(settings.accentColor ?? "#FF684A");
  const visibleProducts = useMemo(() => products.length ? products : demoProducts, [products]);

  const add = (p:VelocityProduct) => {
    setCart(old => [...old, p]);
    onAddToCart?.(p);
  };

  const openProduct = (p:VelocityProduct) => { setSelected(p); setPage("product"); window.scrollTo({top:0, behavior:"smooth"}); };
  const go = (p:"home"|"shop"|"cart") => { setPage(p); setMenuOpen(false); window.scrollTo({top:0, behavior:"smooth"}); };

  return <div className="velocity" style={{"--v-accent":accent} as React.CSSProperties}>
    {announcementEnabled && <div className={`v-announcement ${settings.announcementMode === "scroll" ? "is-scrolling" : ""}`}>
      <span>{announcement}</span>{settings.announcementMode === "scroll" && <span aria-hidden="true">{announcement}</span>}
    </div>}
    <header className="v-header">
      <button className="v-menu-button" onClick={()=>setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
      <button className="v-wordmark" onClick={()=>go("home")}>{logo}</button>
      <nav className={menuOpen ? "v-nav is-open" : "v-nav"}>
        <button onClick={()=>go("shop")}>NEW IN</button><button onClick={()=>go("shop")}>CLOTHING</button>
        <button onClick={()=>go("shop")}>DRESSES</button><button onClick={()=>go("shop")}>SALE</button>
      </nav>
      <div className="v-header-actions">
        <button aria-label="Search" onClick={()=>go("shop")}>⌕</button>
        <button aria-label="Account unavailable in demo" disabled>♙</button>
        <button aria-label={`Shopping bag, ${cart.length} ${cart.length === 1 ? "item" : "items"}`} onClick={()=>go("cart")}><ShoppingBagCountIcon count={cart.length} /></button>
      </div>
    </header>

    {page === "home" && <>
      <section className="v-hero">
        <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=90" alt="Fashion editorial campaign" />
        <div className="v-hero-shade"/>
        <div className="v-hero-copy">
          <p className="v-eyebrow">THE NEW SEASON / 001</p>
          <h1>DRESS LIKE<br/>YOU MEAN IT.</h1>
          <p>Statement pieces. Everyday confidence.</p>
          <button className="v-button v-button-light" onClick={()=>go("shop")}>SHOP NEW IN <span>↗</span></button>
        </div>
        <div className="v-hero-index">01 / THE NEW DROP</div>
      </section>

      <section className="v-category-strip">
        <div><span>01</span><strong>THE DRESS EDIT</strong><button onClick={()=>go("shop")}>SHOP ↗</button></div>
        <div><span>02</span><strong>OFF-DUTY UNIFORM</strong><button onClick={()=>go("shop")}>SHOP ↗</button></div>
        <div><span>03</span><strong>AFTER DARK</strong><button onClick={()=>go("shop")}>SHOP ↗</button></div>
      </section>

      <section className="v-section">
        <div className="v-section-heading"><div><p className="v-eyebrow">THE CURRENT ROTATION</p><h2>TRENDING RIGHT NOW</h2></div><button className="v-text-link" onClick={()=>go("shop")}>VIEW ALL PRODUCTS ↗</button></div>
        <ProductGrid products={visibleProducts.slice(0,4)} onOpen={openProduct} onAdd={add}/>
      </section>

      <section className="v-campaign">
        <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1800&q=85" alt="Fashion campaign" />
        <div className="v-campaign-copy"><p className="v-eyebrow">A STUDY IN CONTRAST</p><h2>THE AFTER-<br/>DARK EDIT.</h2><p>Looks that do more with less.</p><button className="v-button" onClick={()=>go("shop")}>EXPLORE THE EDIT ↗</button></div>
      </section>
      <Newsletter email={email} setEmail={setEmail} subscribed={subscribed} setSubscribed={setSubscribed}/>
    </>}

    {page === "shop" && <main className="v-section v-shop-page">
      <p className="v-eyebrow">THE COLLECTION / ALL PIECES</p><div className="v-section-heading"><h1>SHOP ALL</h1><span>{visibleProducts.length} PIECES</span></div>
      <ProductGrid products={visibleProducts} onOpen={openProduct} onAdd={add}/>
    </main>}

    {page === "product" && selected && <main className="v-product-page">
      <div className="v-product-image"><img src={selected.image} alt={selected.title}/></div>
      <div className="v-product-info"><p className="v-eyebrow">{selected.category || "THE COLLECTION"}</p><h1>{selected.title}</h1><p className="v-price">{money(selected.price)} {selected.compareAtPrice && <del>{money(selected.compareAtPrice)}</del>}</p><p className="v-product-description">A considered essential, designed to move with you. Refined details and a confident silhouette make this a piece you&apos;ll reach for on repeat.</p>
        <label className="v-field-label">SELECT SIZE</label><div className="v-sizes">{["XS","S","M","L","XL"].map(s=><button key={s}>{s}</button>)}</div>
        <button className="v-button v-add-button" onClick={()=>add(selected)}>ADD TO BAG · {money(selected.price)}</button>
        <p className="v-small-note">Shipping and returns calculated at checkout.</p>
      </div>
    </main>}

    {page === "cart" && <main className="v-section v-cart-page"><p className="v-eyebrow">YOUR SELECTION</p><h1>SHOPPING BAG ({cart.length})</h1>
      {cart.length === 0 ? <div className="v-empty"><p>Your bag is currently empty.</p><button className="v-button" onClick={()=>go("shop")}>CONTINUE SHOPPING ↗</button></div> :
        <><div className="v-cart-list">{cart.map((p,i)=><div className="v-cart-row" key={`${p.id}-${i}`}><img src={p.image} alt=""/><div><strong>{p.title}</strong><p>{money(p.price)}</p></div><button onClick={()=>setCart(old=>old.filter((_,idx)=>idx!==i))}>REMOVE</button></div>)}</div>
        <div className="v-cart-total"><strong>SUBTOTAL</strong><strong>{money(cart.reduce((s,p)=>s+p.price,0))}</strong></div><button className="v-button v-add-button" disabled>CHECKOUT UNAVAILABLE IN DEMO</button></>}
    </main>}

    <footer className="v-footer"><div className="v-footer-top"><div><span className="v-footer-logo">{logo}</span><p>Wear your point of view.</p></div><div><strong>EXPLORE</strong><button onClick={()=>go("shop")}>New arrivals</button><button onClick={()=>go("shop")}>Clothing</button><button onClick={()=>go("shop")}>Sale</button></div><div><strong>HELP</strong><a href="#shipping">Shipping & returns</a><a href="#contact">Contact</a><a href="#faq">FAQs</a></div><div><strong>FOLLOW THE DROP</strong><p>Fashion, delivered to your inbox.</p></div></div><div className="v-footer-bottom"><span>© {new Date().getFullYear()} {logo}. DEMO THEME.</span><span>TERMS · PRIVACY · ACCESSIBILITY</span></div></footer>
  </div>;
}

function ProductGrid({products,onOpen,onAdd}:{products:VelocityProduct[];onOpen:(p:VelocityProduct)=>void;onAdd:(p:VelocityProduct)=>void}) {
  return <div className="v-product-grid">{products.map(p=><article className="v-product-card" key={p.id}>
    <button className="v-product-photo" onClick={()=>onOpen(p)}><img src={p.image} alt={p.title}/>{p.tag && <span className="v-product-tag">{p.tag}</span>}<span className="v-quick-view">QUICK VIEW ↗</span></button>
    <div className="v-product-meta"><button onClick={()=>onOpen(p)}>{p.title}</button><strong>{money(p.price)} {p.compareAtPrice && <del>{money(p.compareAtPrice)}</del>}</strong></div>
    <button className="v-quick-add" onClick={()=>onAdd(p)}>+ QUICK ADD</button>
  </article>)}</div>;
}

function Newsletter({email,setEmail,subscribed,setSubscribed}:{email:string;setEmail:(v:string)=>void;subscribed:boolean;setSubscribed:(v:boolean)=>void}) {
  return <section className="v-newsletter"><div><p className="v-eyebrow">DON&apos;T MISS THE DROP</p><h2>GET FIRST ACCESS.</h2><p>New drops, exclusive offers and the occasional surprise.</p></div>
    {subscribed ? <strong>DEMO ONLY. NO SUBSCRIPTION WAS MADE.</strong> : <form onSubmit={e=>{e.preventDefault();if(email.includes("@"))setSubscribed(true);}}><input type="email" required aria-label="Email address" placeholder="Your email address" value={email} onChange={e=>setEmail(e.target.value)}/><button type="submit">TRY DEMO ↗</button></form>}
  </section>;
}
