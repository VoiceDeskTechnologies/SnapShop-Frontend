'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PricingPlans, type PricingCatalogPlan } from '@/components/pricing/pricing-plans';

// Load pricing independently so the marketing page can render while the API is waking up.
export function LandingPricing({ signedIn }: { signedIn: boolean }) {
  const [plans, setPlans] = useState<PricingCatalogPlan[] | null>();
  const placeholder = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    function load() {
      fetch('/api/public/plans', { signal: controller.signal })
        .then(async response => response.ok ? (await response.json()).plans : null)
        .then(data => { if (!controller.signal.aborted) setPlans(Array.isArray(data) ? data : null); })
        .catch(() => { if (!controller.signal.aborted) setPlans(null); });
    }
    let observer: IntersectionObserver | undefined;
    if (placeholder.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        observer?.disconnect();
        load();
      }, { rootMargin: '900px' });
      observer.observe(placeholder.current);
    } else load();
    return () => {
      observer?.disconnect();
      controller.abort();
    };
  }, []);

  if (plans) return <PricingPlans compact plans={plans} signedIn={signedIn} />;
  return <p ref={placeholder} role="status" className="text-center text-sm text-gray-600">
    {plans === undefined ? 'Loading plans…' : <>Plan prices are temporarily unavailable. <Link className="underline" href="/pricing">View pricing</Link></>}
  </p>;
}
