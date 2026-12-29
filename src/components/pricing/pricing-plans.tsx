'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import styles from './pricing.module.css';

const marketingPlans = [
  {
    slug: 'launch',
    name: 'Launch',
    audience: 'For your first big idea',
    monthly: 29.99,
    annual: 19.99,
    annualTotalCents: 23988,
    description: 'Build your storefront and bring your products together in one place.',
    features: ['Online storefront and themes', 'Product and customer workspace', 'Store policies and domain settings', 'Core store analytics'],
  },
  {
    slug: 'grow',
    name: 'Grow',
    audience: 'For businesses finding their rhythm',
    monthly: 79.99,
    annual: 49.99,
    annualTotalCents: 59988,
    description: 'Bring your team in and make room for the next stage of your business.',
    features: ['Everything in Launch', 'Team roles and permissions', 'Multiple inventory locations', 'Marketing campaign drafts'],
    popular: true,
  },
  {
    slug: 'scale',
    name: 'Scale',
    audience: 'For ambitious, expanding teams',
    monthly: 149.99,
    annual: 99.99,
    annualTotalCents: 119988,
    description: 'Give a growing operation more room to coordinate and expand.',
    features: ['Everything in Grow', 'Advanced team and location limits', 'Expanded reporting tools', 'International market tools'],
  },
];

export interface PricingCatalogPlan { id: string; slug: string; name: string; monthly_price_cents: number; annual_price_cents: number; currency: string; features: string[]; store_limit: number | null; staff_limit: number | null; monthly_ai_credits: number | null }
type PlanCard = { id?: string; slug: string; name: string; audience: string; monthly: number; annual: number; annualTotalCents?: number; currency?: string; description: string; features: string[]; popular?: boolean };

export function PricingPlans({ compact = false, plans: catalogPlans, purchasePath, currentPlanId, signedIn = false }: { compact?: boolean; plans?: PricingCatalogPlan[]; purchasePath?: string; currentPlanId?: string; signedIn?: boolean }) {
  const [annual, setAnnual] = useState(true);
  const plans: PlanCard[] = catalogPlans ? catalogPlans.map((plan) => {
    const copy = marketingPlans.find((item) => item.slug === plan.slug);
    return { id: plan.id, slug: plan.slug, name: plan.name, audience: copy?.audience ?? 'Find the plan that fits your business', monthly: plan.monthly_price_cents / 100, annual: plan.annual_price_cents / 1200, annualTotalCents: plan.annual_price_cents, currency: plan.currency, description: copy?.description ?? 'Tools and support for your business.', features: plan.features, popular: plan.slug === 'grow' };
  }) : marketingPlans;
  return <div className={compact ? styles.compactPricing : undefined}>
    <div className={styles.billingControls} role="group" aria-label="Billing period">
      <button type="button" aria-pressed={annual} onClick={() => setAnnual(true)} className={annual ? styles.billingActive : ''}>Pay yearly <span>Billed upfront</span></button>
      <button type="button" aria-pressed={!annual} onClick={() => setAnnual(false)} className={!annual ? styles.billingActive : ''}>Pay monthly</button>
    </div>
    <div className={styles.planGrid}>
      {plans.map((plan, index) => {
        const price = annual ? plan.annual : plan.monthly;
        const isCurrent = Boolean(plan.id && currentPlanId === plan.id);
        const href = purchasePath && plan.id ? `${purchasePath}?purpose=plan&id=${encodeURIComponent(plan.id)}&interval=${annual ? 'annual' : 'monthly'}` : signedIn ? '/billing-plan' : '/register';
        return <article key={plan.slug} className={`${styles.planCard} ${plan.popular ? styles.popularCard : ''}`} style={{ '--card-index': index } as CSSProperties}>
          {isCurrent ? <div className={styles.popularRibbon}>Current plan</div> : plan.popular && <div className={styles.popularRibbon}><Sparkles size={13} fill="currentColor" aria-hidden="true" /> Most popular</div>}
          <div className={styles.planTop}><p className={styles.planAudience}>{plan.audience}</p><h3>{plan.name}</h3><p className={styles.planDescription}>{plan.description}</p></div>
          <div className={styles.priceBlock}>
            {price === null ? <><span className={styles.priceCustom}>Custom</span><span className={styles.priceCadence}>Let&apos;s build your plan</span></> : <>
              <div className={styles.priceLine}><span className={styles.currency}>$</span><span className={styles.price}>{price}</span><span className={styles.priceCadence}>USD / mo</span></div>
              <span className={styles.billingNote}>{annual ? `billed yearly${plan.annualTotalCents !== undefined ? ` · ${formatMoney(plan.annualTotalCents, plan.currency ?? 'USD')} upfront` : ''}` : 'billed monthly'}</span>
            </>}
          </div>
          <Link href={href} className={`${styles.planButton} ${plan.popular ? styles.planButtonPopular : ''}`}>
            {purchasePath ? isCurrent ? 'Continue with this plan' : 'Choose this plan' : signedIn ? 'Manage plan' : 'Get started'} <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <div className={styles.featureList}>
            <p>What you can look forward to</p>
            <ul>{plan.features.map((feature) => <li key={feature}><Check size={15} aria-hidden="true" />{feature}</li>)}</ul>
          </div>
          <span className={styles.cardOrb} aria-hidden="true" />
        </article>;
      })}
    </div>
    <p className={styles.pricingFootnote}>Prices are shown in USD. Paid plans renew automatically each billing period until canceled. Annual plans are billed once for 12 months.</p>
  </div>;
}
