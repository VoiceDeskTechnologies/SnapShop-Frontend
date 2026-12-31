'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, LayoutTemplate, Package, Palette, ShoppingBag, Sparkles, Store } from 'lucide-react';
import styles from './customer-voice.module.css';

const highlights = [
  { category: 'Storefront', title: 'A store that feels like your brand.', description: 'Choose a theme, then make the colors, sections, and layout your own.', icon: Store },
  { category: 'Products', title: 'Keep your catalog in one place.', description: 'Add products, organize collections, and manage product details.', icon: Package },
  { category: 'Theme editor', title: 'See your design take shape.', description: 'Adjust storefront sections and preview the changes as you work.', icon: LayoutTemplate },
  { category: 'Shopping', title: 'A smoother path to checkout.', description: 'Give customers a connected way to browse, add to bag, and check out.', icon: ShoppingBag },
  { category: 'Customization', title: 'Make the details yours.', description: 'Set typography, colors, buttons, navigation, and footer content.', icon: Palette },
  { category: 'Getting started', title: 'Build at your own pace.', description: 'Start with the essentials and add more as your store grows.', icon: Sparkles },
];

export function CustomerVoice() {
  const [offset, setOffset] = useState(0);
  const cards = [...highlights.slice(offset), ...highlights.slice(0, offset)];
  return <section aria-labelledby="customer-voice-title" className="overflow-hidden bg-[#faf7f4] py-16 md:py-20">
    <div className="mx-auto max-w-7xl px-5 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-[#9a523a]"><Sparkles size={15} aria-hidden="true"/> Made for building and growing</span>
          <h2 id="customer-voice-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#292522] md:text-5xl">Everything your store needs.<br/><em className="font-serif font-normal text-[#a85a3c]">Room to make it yours.</em></h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#706963]">Create your storefront, manage your products, and shape the shopping experience from one place.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setOffset((value) => (value + highlights.length - 1) % highlights.length)} aria-label="Previous platform highlight" className="grid size-10 place-items-center rounded-full border border-[#ded6d0] bg-white transition hover:bg-[#fff4ee]"><ArrowLeft size={17}/></button>
          <button type="button" onClick={() => setOffset((value) => (value + 1) % highlights.length)} aria-label="Next platform highlight" className="grid size-10 place-items-center rounded-full border border-[#ded6d0] bg-white transition hover:bg-[#fff4ee]"><ArrowRight size={17}/></button>
        </div>
      </div>
    </div>
    <div className="mt-8 overflow-hidden" aria-label="KwikPages platform features">
      <div className={styles.track}>{[...cards, ...cards].map((item, index) => {
        const Icon = item.icon;
        return <article key={`${item.category}-${index}`} className="w-[min(82vw,350px)] rounded-2xl border border-[#e8e1dc] bg-white p-5 shadow-[0_10px_34px_rgba(52,36,27,.045)] md:p-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fff2eb] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#91452d]"><Icon size={13} aria-hidden="true"/>{item.category}</span>
          <h3 className="mt-5 min-h-[52px] text-lg font-semibold leading-6 text-[#312c28]">{item.title}</h3>
          <p className="mt-2 min-h-[72px] text-sm leading-6 text-[#716963]">{item.description}</p>
          <div className="mt-5 flex items-center gap-2 border-t border-[#f0ece8] pt-4 text-xs font-medium text-[#8b5a45]"><span className="size-1.5 rounded-full bg-[#ef9779]"/> KwikPages tools</div>
        </article>;
      })}</div>
    </div>
  </section>;
}
