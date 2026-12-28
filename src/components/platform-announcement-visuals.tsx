'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowUpRight, Bell, PartyPopper, Pause, Play, Sparkles, Snowflake, X } from 'lucide-react';
import { defaultAnnouncementPresentation, type AnnouncementPresentation, type PlatformAnnouncement } from '@/lib/platform-presentation';
import { PlatformParticles } from '@/components/platform-particles';

const colors = {
  info: ['#EFF6FF', '#142746', '#2250A0'],
  success: ['#EAF8EF', '#183A27', '#326A4A'],
  warning: ['#FFF4DC', '#4B3417', '#92571C'],
  critical: ['#FFF0F2', '#53172E', '#A82B4D'],
} as const;
const icons = { bulletin: Bell, launch: Sparkles, celebration: PartyPopper, holiday: Snowflake, jamaica: PartyPopper };

function appearance(item: PlatformAnnouncement): AnnouncementPresentation {
  if (item.presentation) return item.presentation;
  const [background, text, accent] = colors[item.kind as keyof typeof colors] ?? colors.info;
  return { ...defaultAnnouncementPresentation, background, text, accent };
}
function designStyle(design: AnnouncementPresentation) {
  return {
    '--notice-background': design.background, '--notice-text': design.text, '--notice-accent': design.accent,
    '--notice-duration': design.speed + 's',
  } as CSSProperties;
}
function safeGraphic(url: string) {
  return /^https:\/\//i.test(url) ? url : '';
}
function AnnouncementLink({ design, preview }: { design: AnnouncementPresentation; preview?: boolean }) {
  const href = design.actionUrl;
  if (!design.actionLabel || !href || /[\\\p{Cc}]/u.test(href) || !/^(https:\/\/|\/(?!\/))/i.test(href)) return null;
  return preview
    ? <span className="platform-notice-link">{design.actionLabel}<ArrowUpRight size={14}/></span>
    : <a className="platform-notice-link" href={href}>{design.actionLabel}<ArrowUpRight size={14}/></a>;
}

function MotionText({ text, animated }: { text: string; animated: boolean }) {
  if (!animated) return text;
  let index = 0;
  const words = text.match(/\S+|\s+/gu) ?? [];
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  return words.map((word, wordIndex) => /^\s+$/u.test(word) ? ' ' : <span className="platform-notice-word" key={wordIndex}>
    {[...segmenter.segment(word)].map(({ segment }, letterIndex) => <span className="platform-notice-letter" key={letterIndex} style={{ '--letter-delay': -(index++ % 18) * .07 + 's' } as CSSProperties}>{segment}</span>)}
  </span>);
}

export function AnnouncementStrip({ item, preview, controls }: { item: PlatformAnnouncement; preview?: boolean; controls?: ReactNode }) {
  const design = appearance(item);
  const [paused, setPaused] = useState(false);
  const moving = design.barMotion !== 'still';
  const text = item.message.replace(/\s+/gu, ' ').trim();
  const tickerText = text.length > 260 ? text.slice(0, 260).trimEnd() + '…' : text;
  return <section aria-label={item.title} className="platform-notice-strip" data-motion={design.barMotion} data-paused={paused} style={designStyle(design)}>
    <div className="platform-strip-content">
      <strong>{item.title}</strong>
      {moving ? <><p className="platform-strip-readable">{text}</p><div className="platform-strip-viewport" aria-hidden="true"><div className="platform-strip-track">
        {[0, 1].map(index => <span key={index}><MotionText text={tickerText} animated={design.barMotion === 'bounce' || design.barMotion === 'glow'}/></span>)}
      </div></div></> : <p>{item.message}</p>}
    </div>
    <div className="platform-strip-actions">
      <AnnouncementLink design={design} preview={preview}/>
      {design.barMotion !== 'still' && <button type="button" aria-label={paused ? 'Resume announcement motion' : 'Pause announcement motion'} onClick={() => setPaused(value => !value)}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>}
      {controls}
    </div>
  </section>;
}

export function AnnouncementArtwork({ item, preview, controls }: { item: PlatformAnnouncement; preview?: boolean; controls?: ReactNode }) {
  const design = appearance(item);
  const [paused, setPaused] = useState(false);
  const Icon = icons[design.popupPreset] ?? Bell;
  const image = safeGraphic(design.imageUrl);
  return <section className="platform-popup-artwork" data-design={design.popupPreset} data-paused={paused} style={designStyle(design)}>
    <div className="platform-popup-graphic" aria-hidden="true">
      {image ? <Image src={image} alt="" width={800} height={280} unoptimized referrerPolicy="no-referrer"/> : <Icon className="platform-popup-icon" size={60} strokeWidth={1.4}/>}
      <PlatformParticles effect={design.effect}/>
    </div>
    <div className="platform-popup-copy">
      <h2>{item.title}</h2><p>{item.message}</p>
      <div className="platform-popup-actions"><AnnouncementLink design={design} preview={preview}/>{controls}
        <button type="button" className="platform-popup-secondary platform-popup-motion" aria-label={paused ? 'Resume pop-up motion' : 'Pause pop-up motion'} onClick={() => setPaused(value => !value)}>
          {paused ? <Play size={14}/> : <Pause size={14}/>}
        </button>
      </div>
    </div>
  </section>;
}

export function AnnouncementDialog({ item, close, dismiss, preview }: { item: PlatformAnnouncement; close: () => void; dismiss?: () => void; preview?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => { if (element?.open) element.close(); };
  }, []);
  return <dialog ref={dialog} aria-label={item.title} className="platform-popup-dialog" onCancel={event => { event.preventDefault(); close(); }}>
    <button type="button" autoFocus aria-label="Close announcement" className="platform-popup-close" onClick={close}><X size={20}/></button>
    <AnnouncementArtwork item={item} preview={preview} controls={<>
      <button type="button" className="platform-popup-secondary" onClick={close}>Close</button>
      {dismiss && <button type="button" className="platform-popup-secondary" onClick={dismiss}>Dismiss announcement</button>}
    </>}/>
  </dialog>;
}
