'use client';

import Image from 'next/image';
import { useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, GripVertical, ImageIcon, Layers3, LockKeyhole, MousePointer2, RotateCcw, ShoppingBag, Type } from 'lucide-react';
import s from './store-builder.module.css';

const stores = [
  { label: 'Homeware', name: 'Forma', title: 'Objects for\nslow living.', hero: 'origin-hero', ink: '#382b21', paper: '#faf6ef',
    products: [['origin-vase-photo','Stone vase'], ['origin-bowl-photo','Clay bowl'], ['origin-linen-photo','Washed linen']] },
  { label: 'Beauty', name: 'LUMI', title: 'The glow\nritual.', hero: 'glow-hero', ink: '#692f3d', paper: '#fff3ef',
    products: [['skinlab-hero','Daily care'], ['glow-hero','Hydration'], ['bloom-hero','Botanicals']] },
  { label: 'Audio', name: 'FREQ', title: 'Feel every\nfrequency.', hero: 'hyperion-hero', ink: '#171524', paper: '#f2efff',
    products: [['electron-hero','Studio'], ['techline-hero','Wireless'], ['hyperion-hero','Over-ear']] },
] as const;

export function StoreBuilder() {
  const [index, setIndex] = useState(0);
  const [take, setTake] = useState(0);
  const start = useRef<number | null>(null);
  const store = stores[index] ?? stores[0];
  const change = (step: number) => setIndex(current => (current + step + stores.length) % stores.length);
  return <div className={s.demo} role="region" aria-label="Interactive store builder preview">
    <div className={s.scene} aria-hidden="true"
      onPointerDown={event => {
        start.current = event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerCancel={() => { start.current = null; }}
      onPointerUp={event => {
        if (start.current !== null && Math.abs(event.clientX - start.current) > 38) change(event.clientX < start.current ? 1 : -1);
        start.current = null;
      }}>
      <div className={s.plane} key={index + '-' + take} style={{ '--paper': store.paper, '--ink': store.ink } as CSSProperties}>
        <div className={s.window}>
          <div className={s.chrome}><span>● ● ●</span><div><LockKeyhole/> {store.name.toLowerCase()}.shop</div><Layers3/></div>
          <div className={s.nav}><b>{store.name}</b><span>Shop</span><span>Collections</span><span>About</span><ShoppingBag/></div>
          <div className={s.cover}>
            <Image src={`/theme-assets/${store.hero}.webp`} alt="" fill unoptimized priority draggable={false}/>
            <div className={s.headline}><small>NEW COLLECTION</small><strong>{store.title}</strong><span>Shop now <ArrowUpRight/></span></div>
          </div>
          <div className={s.tray}>
            <div className={s.trayTitle}>Shop the collection <ArrowUpRight/></div>
            {store.products.map(([image, label]) => <div className={s.tile} key={image}>
              <div><Image src={`/theme-assets/${image}.webp`} alt="" fill unoptimized draggable={false}/></div>{label}
            </div>)}
          </div>
        </div>
        <div className={s.tools}><GripVertical/><MousePointer2 fill="currentColor"/><Type/><ImageIcon/><Layers3/></div>
        <div className={s.palette}><strong>Brand colors</strong><div>{[store.ink,store.paper,'#edab84','#c7bfa6'].map((color,i)=>
          <i key={color} style={{backgroundColor: color}}>{i === 0 && <Check/>}</i>)}</div></div>
        <div className={s.cursor}><MousePointer2 fill="#fa7345" stroke="white"/><b>You</b></div>
      </div>
    </div>
    <div className={s.controls}>
      <button type="button" aria-label="Previous store" onClick={() => change(-1)}><ChevronLeft/></button>
      <span aria-live="polite">{store.label} <small>0{index + 1} / 03</small></span>
      <button type="button" aria-label="Next store" onClick={() => change(1)}><ChevronRight/></button>
      <button type="button" aria-label="Replay store build" onClick={() => setTake(v => v + 1)}><RotateCcw/> Replay</button>
    </div>
  </div>;
}
