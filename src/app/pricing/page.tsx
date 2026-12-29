import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { PricingPlans, type PricingCatalogPlan } from '@/components/pricing/pricing-plans';
import { publicApi } from '@/lib/public-api';
import styles from '@/components/pricing/pricing.module.css';

export const metadata: Metadata = {
  title: 'Plans and pricing',
  description: 'Explore SnapShop plans for your next chapter of business.',
};

const faqs = [
  { question: 'Can I try SnapShop before choosing a plan?', answer: 'Yes. Every new merchant account includes a 14-day free trial to build and explore a store. No card or plan purchase is needed to get started.' },
  { question: 'Can I change plans later?', answer: 'Yes. Open Billing & Plans in your store dashboard to choose another plan or billing period. A new one-time payment is required for each plan period.' },
  { question: 'What currency are these prices in?', answer: 'Prices are shown in US dollars. Taxes and any applicable fees are not included in these reference amounts.' },
  { question: 'Are these plans available now?', answer: 'Plans can be purchased from Billing & Plans after you create a store. Paid subscriptions renew automatically and can be managed from your billing settings.' },
  { question: 'What does yearly billing mean?', answer: 'The yearly option shows an equivalent per-month amount based on a year paid upfront. The monthly option is the full month-to-month reference amount.' },
];

async function LivePricing() {
  const result = await publicApi<{ plans: PricingCatalogPlan[] }>('/public/billing/plans');
  return result.ok ? <PricingPlans plans={result.data.plans} /> : <p role="status" className="text-center text-sm text-gray-600">Plans are temporarily unavailable. Please try again shortly.</p>;
}

export default function PricingPage() {
  return <div className={styles.pricingPage}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.logo} aria-label="SnapShop home">
          <SnapShopLogo markClassName={styles.logoMark} wordmarkClassName="" dotClassName={styles.logoDot} />
        </Link>
        <nav aria-label="Main navigation" className={styles.headerNav}>
          <Link href="/">Home</Link>
          <Link href="/#how-it-works">What&apos;s inside</Link>
          <Link href="/pricing" className={styles.navActive} aria-current="page">Pricing</Link>
          <Link href="/login" className={styles.headerAction}>Get started <ArrowUpRight size={14} aria-hidden="true" /></Link>
        </nav>
      </div>
    </header>
    <main className={styles.pricingMain}>
      <section className={styles.pricingHero} aria-labelledby="pricing-title">
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}><Sparkles size={13} /> A LITTLE MORE POSSIBILITY</span>
          <h1 id="pricing-title">Plans with room<br />for <em>what&apos;s next.</em></h1>
          <p>Build your store free for 14 days, then choose the shape of support that fits your business. No card is needed to get started.</p>
        </div>
      </section>
      <section className={styles.planSection} aria-label="SnapShop pricing plans">
        <Suspense fallback={<p role="status" className="text-center text-sm text-gray-600">Loading plans...</p>}><LivePricing /></Suspense>
      </section>
      <section className={styles.faqSection} aria-labelledby="pricing-faq-title">
        <div className={styles.faqHeading}><h2 id="pricing-faq-title">Good to know.</h2><p>A few useful details before you choose your next step.</p></div>
        <div className={styles.faqGrid}>{faqs.map((faq) => <article className={styles.faqCard} key={faq.question}>
          <h3>{faq.question}</h3><p>{faq.answer}</p>
        </article>)}</div>
      </section>
      <div className={styles.faqSection}>
        <Link href="/#pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">See plans on the landing page <ArrowDown size={15} aria-hidden="true" /></Link>
      </div>
    </main>
    <footer className={styles.pageFooter}>
      <Link href="/" className={styles.logo} aria-label="SnapShop home"><SnapShopLogo markClassName={styles.logoMark} wordmarkClassName="" dotClassName={styles.logoDot} iconSize={17} /></Link>
      <span>For every idea worth putting out there.</span>
      <Link href="/login">Create your store <ArrowUpRight size={13} aria-hidden="true" /></Link>
    </footer>
  </div>;
}
