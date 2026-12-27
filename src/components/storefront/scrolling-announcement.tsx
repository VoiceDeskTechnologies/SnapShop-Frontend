'use client';

import { useLayoutEffect, useRef, useState } from 'react';

export function ScrollingAnnouncement({ text }: { text: string }) {
  const viewport = useRef<HTMLSpanElement>(null);
  const message = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(1);

  useLayoutEffect(() => {
    const bar = viewport.current!;
    const sample = message.current!;
    function measure() {
      // Both widths include the editor's preview scale. Each half of the
      // track must cover the bar, including when a web font finishes loading.
      const width = sample.getBoundingClientRect().width;
      if (width > 0) setCount(Math.max(1, Math.ceil(bar.getBoundingClientRect().width / width)));
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(sample);
    return () => observer.disconnect();
  }, [text]);

  return <span ref={viewport} className="ssc-ticker">
    <span className="ssc-ticker-track">
      {Array.from({ length: count * 2 }, (_, index) =>
        <span className="ssc-ticker-message" key={index} ref={index === 0 ? message : undefined}
          aria-hidden={index !== 0 || undefined}>{text}</span>)}
    </span>
  </span>;
}
