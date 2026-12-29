import Image from 'next/image';
import { headers } from 'next/headers';
import { signOutToHome } from './actions';
import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { ArrowUpRight, Bot, Check, Globe2, LayoutDashboard, LogOut, Package, Send, Sparkles, Store, Users, WandSparkles } from 'lucide-react';
import { StoreBuilder } from '@/components/landing/store-builder';
import { MobileMenu } from '@/components/ui/mobile-menu';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { LandingPricing } from '@/components/landing/landing-pricing';
import pricingStyles from '@/components/pricing/pricing.module.css';
import styles from './landing.module.css';
import { CustomerVoice } from '@/components/landing/customer-voice';
import { SiteFooter } from '@/components/landing/site-footer';
import { StartBuildingEntry } from '@/components/landing/start-building-entry';

const features = [
  {
    number: '01',
    icon: Store,
    title: 'Design your storefront.',
    description: 'Start with a theme, arrange your sections and preview each page on a phone or desktop.',
    tag: 'YOUR STOREFRONT',
  },
  {
    number: '02',
    icon: Package,
    title: 'Run your shop.',
    description: 'Track stock, review payments and send customers their tracking details when an order ships.',
    tag: 'YOUR WORKSPACE',
  },
  {
    number: '03',
    icon: Users,
    title: 'Work as a team.',
    description: 'Invite staff and choose who can edit products, manage orders and change your store settings.',
    tag: 'YOUR TEAM',
  },
];

export default async function LandingPage() {
  const signedIn = (await headers()).get('x-snapshop-landing-signed-in') === '1';
  const dashboardHref = signedIn ? '/dashboard' : '/register';
  const snapBotHref = signedIn ? '/snapbot/workspace' : '/register';
  return (
    <div className={styles.landing}>
      <header className={styles.header}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.logo} aria-label="SnapShop home">
            <SnapShopLogo markClassName={styles.logoMark} wordmarkClassName="" dotClassName={styles.logoDot} />
          </Link>
          <nav className={styles.navLinks} aria-label="Main navigation">
            <a href="#snapbot">SnapBot AI</a>
            <a href="#how-it-works">How it works</a>
            <a href="#vision">Our vision</a>
            <Link href="/pricing">Pricing</Link>
          </nav>
          <div className={styles.navActions}>
            {signedIn ? <>
              <Link href="/dashboard" className={`${styles.navButton} ${styles.dashboardButton}`} aria-label="Dashboard" title="Dashboard">
                <span className={styles.dashboardLabel}>Dashboard</span><ArrowUpRight size={15} aria-hidden="true"/>
                <LayoutDashboard size={18} className={styles.dashboardIcon} aria-hidden="true"/>
              </Link>
              <form action={signOutToHome}>
                <button type="submit" aria-label="Log out" title="Log out" className={styles.signOut}>
                  <LogOut size={18} aria-hidden="true"/>
                </button>
              </form>
            </> : <>
              <Link href="/login" className={styles.signIn}>Log in</Link>
              <Link href="/register" className={styles.navButton}>Get started <ArrowUpRight size={15} aria-hidden="true"/></Link>
            </>}
            <MobileMenu label="navigation" panelClassName="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
              <nav aria-label="Mobile navigation" className="flex flex-col text-sm font-semibold">
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#snapbot">SnapBot AI</a>
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#how-it-works">How it works</a>
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#vision">Our vision</a>
                <Link className="rounded-lg px-3 py-3 hover:bg-gray-50" href="/pricing">Pricing</Link>
                <Link className="rounded-lg px-3 py-3 hover:bg-gray-50" href={signedIn ? '/dashboard' : '/login'}>{signedIn ? 'Dashboard' : 'Log in'}</Link>
              </nav>
            </MobileMenu>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <a href="#snapbot" className={styles.eyebrow}><Sparkles size={15}/> Meet SnapBot, your AI store builder <ArrowUpRight size={14}/></a>
              <h1 id="hero-title">Build your store.<br/><em>Make it yours.</em></h1>
              <p>Design your storefront, take payments and manage every order in one place.</p>
              {signedIn ? <div className="mt-7">
                <Link href="/dashboard" className={styles.navButton}>Go to dashboard <ArrowUpRight size={16} aria-hidden="true"/></Link>
              </div> : <StartBuildingEntry />}
            </div>
            <StoreBuilder/>
          </div>
        </section>

        <section id="snapbot" className={styles.snapbotSection} aria-labelledby="snapbot-title">
          <div className={styles.snapbotInner}>
            <div className={styles.snapbotCopy}>
              <span className={styles.snapbotEyebrow}><Sparkles size={13}/> MEET SNAPBOT</span>
              <h2 id="snapbot-title">Your AI website builder.<br/><em>Your vision, brought to life.</em></h2>
              <p>Describe what you want to build, start from a template, or share a reference. SnapBot helps shape your storefront so you can focus on your business.</p>
              <div className={styles.promptIdeas}><span>Try asking...</span><span>Build a skincare store</span><span>Create a fashion boutique</span><span>Design a tech gadgets shop</span></div>
              <Link href={snapBotHref} className={styles.inlineLink}>{signedIn ? 'Open SnapBot' : 'Start building with SnapBot'} <ArrowUpRight size={18}/></Link>
            </div>
            <div className={styles.builderPreview} aria-label="SnapBot website builder preview">
              <div className={styles.builderTop}><span className={styles.botMark}><Bot size={15}/></span><strong>SnapBot</strong><span>AI Website Builder</span><i>Preview</i></div>
              <div className={styles.builderBody}>
                <div className={styles.builderSuggestion}><span>Build a modern skincare store with warm colors and a clean product layout.</span><span>Create a boutique for my new collection</span></div>
                <div className={styles.botReply}><span className={styles.botMark}><Sparkles size={14}/></span><div><strong>Let&apos;s bring your idea to life.</strong><p>I can help you shape the look and feel of your storefront. Start with a description and refine it as you go.</p><ul><li><Check size={13}/> A layout that fits your brand</li><li><Check size={13}/> Product and story sections</li><li><Check size={13}/> A mobile-friendly storefront</li></ul></div></div>
                <div className={styles.builderPrompt}><span>{signedIn ? 'Open your SnapBot workspace' : 'Start your own store with SnapBot'}</span><Link href={snapBotHref} aria-label={signedIn ? 'Open SnapBot workspace' : 'Sign up to start with SnapBot'}><Send size={15}/></Link></div>
                <div className={styles.builderFoot}><WandSparkles size={13}/> Your store. Your style. A smarter way to start.</div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className={styles.features} aria-labelledby="features-title">
          <div className={styles.sectionIntro}>
            <div><span className={styles.sectionLabel}><span>✳</span> STORE TOOLS</span><h2 id="features-title">From first design<br /><em>to first delivery.</em></h2></div>
            <p>Give customers a place to shop and your team a place to manage the work behind each order.</p>
          </div>
          <div className={styles.featureGrid} role="region" aria-label="Store tools" tabIndex={0}>
            {features.map(({ number, icon: Icon, title, description, tag }) => (
              <article className={styles.featureCard} key={number}>
                <div className={styles.featureTop}><span className={styles.featureIcon}><Icon size={22} strokeWidth={1.7} /></span><span>{number} / 03</span></div>
                <h3>{title}</h3><p>{description}</p>
                <div className={styles.featureFooter}><span>{tag}</span></div>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className={pricingStyles.pricingSection} aria-labelledby="landing-pricing-title">
          <div className={pricingStyles.sectionInner}>
            <div className={pricingStyles.sectionHeading}>
              <span className={pricingStyles.eyebrow}><Sparkles size={13} /> ROOM TO GROW</span>
              <h2 id="landing-pricing-title">A plan for your <em>next chapter.</em></h2>
              <p>Start with the essentials, then choose more room for your team as your business grows.</p>
            </div>
            <LandingPricing signedIn={signedIn} />
            <div className="mt-7 text-center"><Link href="/pricing" className="text-sm font-semibold text-brand-700 underline underline-offset-4">Explore plan details and FAQs</Link></div>
          </div>
        </section>

        <section id="how-it-works" className={styles.howSection}>
          <div className={styles.howInner}>
            <div className={styles.howArt}>
              <Image src="/theme-assets/craft-hero.webp" alt="Handmade ceramics and tools on a potter&apos;s workbench" fill unoptimized className="object-cover"/>
              <div className={styles.howSticker}><Check size={18}/> Store published</div>
            </div>
            <div className={styles.howCopy}>
              <span className={styles.sectionLabel}><span>✳</span> HOW IT WORKS</span>
              <h2>Open your shop<br /><em>in three steps.</em></h2>
              <p>Build at your own pace. Your draft stays private until you publish.</p>
              <div className={styles.steps}>
                <div><span>01</span><p><strong>Create your space</strong><small>Set up your account and give your store a name.</small></p></div>
                <div><span>02</span><p><strong>Set up your catalog</strong><small>Add photos and prices, then set up payments and delivery.</small></p></div>
                <div><span>03</span><p><strong>Launch your store</strong><small>Publish your storefront and share your own link.</small></p></div>
              </div>
              <Link href={dashboardHref} className={styles.inlineLink}>{signedIn ? 'Go to dashboard' : 'Create your store'} <ArrowUpRight size={18} /></Link>
            </div>
          </div>
        </section>

        <section id="vision" className={styles.visionSection}>
          <div className={styles.visionCard}>
            <div className={styles.visionShape} aria-hidden="true"><Globe2 /></div>
            <span className={styles.visionLabel}><Sparkles size={14} /> THE BIGGER PICTURE</span>
            <h2>Built for today.<br /><em>Dreaming of tomorrow.</em></h2>
            <p>We&apos;re building toward a world where more people can create, sell, and grow on their own terms. This is just the beginning.</p>
            <Link href={dashboardHref} className={styles.visionButton}>{signedIn ? 'Go to dashboard' : 'Come build with us'} <ArrowUpRight size={18} /></Link>
            <span className={styles.visionSparkle} aria-hidden="true">✳</span>
          </div>
        </section>
        <div id="customer-voice"><CustomerVoice /></div>
      </main>
      <SiteFooter signedIn={signedIn} />
    </div>
  );
}
