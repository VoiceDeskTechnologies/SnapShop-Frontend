'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import { formatMoney } from '@/lib/format';

export function DemoShippingPage() {
  const bag = useShoppingBag();
  const [notice, setNotice] = useState('');
  const count = Object.values(bag?.quantities ?? {}).reduce((total, quantity) => total + quantity, 0);
  const subtotal = Object.entries(bag?.quantities ?? {}).reduce((total, [id, quantity]) => total + (bag?.products.find((product) => product.id === id)?.priceCents ?? 0) * quantity, 0);
  return <main className="ssc-demo-checkout"><Link href="/theme-demos/fashion-snapshop/products" className="ssc-demo-checkout-brand">Pretty N’ Pink</Link><div className="ssc-demo-checkout-steps"><span>Information</span><span aria-current="step">Shipping</span><span>Payment</span></div><div className="ssc-demo-shipping-grid"><section><p className="ssc-demo-eyebrow">CHECKOUT</p><h1>Where should we send it?</h1><form className="ssc-demo-shipping-form" onSubmit={(event) => { event.preventDefault(); setNotice('This is a theme preview. Shipping and payment settings are configured after installation.'); }}><label>Email<input required type="email" autoComplete="email" placeholder="you@example.com"/></label><label>Full name<input required autoComplete="name"/></label><label>Address<input required autoComplete="street-address"/></label><div><label>City<input required autoComplete="address-level2"/></label><label>Postal code<input autoComplete="postal-code"/></label></div><label>Country<select defaultValue="US"><option value="US">United States</option><option value="CA">Canada</option><option value="GB">United Kingdom</option></select></label><button type="submit">Continue to payment</button>{notice && <p role="status">{notice}</p>}</form><Link href="/theme-demos/fashion-snapshop/cart" className="ssc-demo-checkout-return">← Return to bag</Link></section><aside><h2>Your bag</h2>{count === 0 ? <p>Your bag is empty.</p> : Object.entries(bag?.quantities ?? {}).map(([id, quantity]) => { const product = bag?.products.find((item) => item.id === id); return <div className="ssc-demo-checkout-item" key={id}><span>{product?.title ?? id} <small>× {quantity}</small></span><strong>{formatMoney((product?.priceCents ?? 0) * quantity, bag?.currency ?? 'USD')}</strong></div>; })}<div className="ssc-demo-checkout-total"><span>Subtotal</span><strong>{formatMoney(subtotal, bag?.currency ?? 'USD')}</strong></div><p>Shipping is calculated from your address.</p></aside></div></main>;
}
