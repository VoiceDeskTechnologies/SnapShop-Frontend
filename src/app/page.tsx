import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Bot, Boxes, Check, Globe2, LayoutGrid, MousePointer2, Package, Send, Sparkles, Store, Users, WandSparkles } from 'lucide-react';
import { MobileMenu } from '@/components/ui/mobile-menu';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { PricingPlans, type PricingCatalogPlan } from '@/components/pricing/pricing-plans';
import { publicApi } from '@/lib/public-api';
import pricingStyles from '@/components/pricing/pricing.module.css';
import styles from './landing.module.css';
import { CustomerVoice } from '@/components/landing/customer-voice';
import { SiteFooter } from '@/components/landing/site-footer';
import { StartBuildingEntry } from '@/components/landing/start-building-entry';

const features = [
  {
    number: '01',
    icon: Store,
    title: 'Make it yours.',
    description: 'Give your business a place to call home. Create a storefront, share your story, and put your products out into the world.',
    tag: 'YOUR STOREFRONT',
  },
  {
    number: '02',
    icon: Package,
    title: 'Keep it together.',
    description: 'Products, customers, and your store details, all in one thoughtful workspace. Less tab-hopping, more doing.',
    tag: 'YOUR WORKSPACE',
  },
  {
    number: '03',
    icon: Users,
    title: 'Bring your people.',
    description: 'Invite your team, give them the right access, and build something bigger together.',
    tag: 'YOUR TEAM',
  },
];

export default async function LandingPage() {
  const pricing = await publicApi<{ plans: PricingCatalogPlan[] }>('/public/billing/plans');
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
            <Link href="/login" className={styles.signIn}>Log in</Link>
            <Link href="/register" className={styles.navButton}>Get started <ArrowUpRight size={15} /></Link>
            <MobileMenu label="navigation" panelClassName="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
              <nav aria-label="Mobile navigation" className="flex flex-col text-sm font-semibold">
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#snapbot">SnapBot AI</a>
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#how-it-works">How it works</a>
                <a className="rounded-lg px-3 py-3 hover:bg-gray-50" href="#vision">Our vision</a>
                <Link className="rounded-lg px-3 py-3 hover:bg-gray-50" href="/pricing">Pricing</Link>
                <Link className="rounded-lg px-3 py-3 hover:bg-gray-50" href="/login">Log in</Link>
              </nav>
            </MobileMenu>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroGlow} aria-hidden="true" />
          <div className={styles.heroInner}>
            <div className={styles.heroCopy}>
              <div className={styles.eyebrow}><span className={styles.eyebrowDot} /> YOUR STORE, WITH A SMARTER START <Sparkles size={14} /></div>
              <h1 id="hero-title">Build. Sell.<br /><span>Grow.</span></h1>
              <p>Bring your idea to life with an online store, powerful business tools, and SnapBot AI by your side.</p>
              <StartBuildingEntry />
              <div className={styles.heroNote}><span className={styles.noteIcon}><Sparkles size={14} /></span> Your next big thing starts here.</div>
            </div>

            <div className={styles.heroVisual} aria-label="Illustration of a SnapShop storefront">
              <span className={styles.orbitOne} aria-hidden="true" />
              <span className={styles.orbitTwo} aria-hidden="true" />
              <div className={styles.visualTag}><span /> YOUR SPACE TO CREATE <Sparkles size={13} /></div>
              <div className={styles.browser}>
                <div className={styles.browserBar}>
                  <div className={styles.browserDots}><i /><i /><i /></div>
                  <div className={styles.browserAddress}><span /> your own little corner of the internet</div>
                  <LayoutGrid size={14} />
                </div>
                <div className={styles.storePreview}>
                  <div className={styles.previewNav}><strong>goodthings<span>.</span></strong><div><span>THE COLLECTION</span><span>OUR STORY</span></div><span className={styles.previewBag}><Store size={13} /></span></div>
                  <div className={styles.previewHero}>
                    <div className={styles.previewCopy}>
                      <span>A LITTLE MORE JOY, EVERY DAY</span>
                      <strong>Good things<br /><em>live here.</em></strong>
                      <p>Thoughtful finds for your everyday.</p>
                      <span className={styles.previewButton}>EXPLORE THE COLLECTION <ArrowUpRight size={12} /></span>
                    </div>
                    <div className={styles.productArt} aria-hidden="true">
                      <div className={styles.artHalo} />
                      <div className={styles.artCircle} />
                      <div className={styles.artStem} />
                      <div className={styles.artLeafOne} />
                      <div className={styles.artLeafTwo} />
                      <div className={styles.artVase} />
                      <div className={styles.artShadow} />
                    </div>
                  </div>
                  <div className={styles.previewFooter}><span>MADE WITH INTENTION</span><span>✳</span><span>FOUND WITH LOVE</span></div>
                </div>
              </div>
              <div className={styles.floatingCard}>
                <span className={styles.floatingIcon}><Check size={18} strokeWidth={2.5} /></span>
                <div><strong>All yours.</strong><small>Made to feel like you.</small></div>
                <Sparkles size={17} className={styles.cardSparkle} />
              </div>
              <div className={styles.cursorBadge}><MousePointer2 size={15} fill="currentColor" /><span>your vision</span></div>
              <span className={styles.visualStar} aria-hidden="true">✳</span>
              <div className={styles.previewCaption}>A LITTLE STOREFRONT INSPIRATION <span>↗</span></div>
            </div>
          </div>
          <div className={styles.heroBottom}><span>BUILD. SELL. GROW. WITH SNAPSHOP.</span><span className={styles.bottomLine} /><a href="#snapbot">MEET YOUR AI BUILDER <ArrowDown size={13} /></a></div>
        </section>

        <section id="snapbot" className={styles.snapbotSection} aria-labelledby="snapbot-title">
          <div className={styles.snapbotInner}>
            <div className={styles.snapbotCopy}>
              <span className={styles.snapbotEyebrow}><Sparkles size={13}/> MEET SNAPBOT</span>
              <h2 id="snapbot-title">Your AI website builder.<br/><em>Your vision, brought to life.</em></h2>
              <p>Describe what you want to build, start from a template, or share a reference. SnapBot helps shape your storefront so you can focus on your business.</p>
              <div className={styles.promptIdeas}><span>Try asking...</span><span>Build a skincare store</span><span>Create a fashion boutique</span><span>Design a tech gadgets shop</span></div>
              <Link href="/register" className={styles.inlineLink}>Start building with SnapBot <ArrowUpRight size={18}/></Link>
            </div>
            <div className={styles.builderPreview} aria-label="SnapBot website builder preview">
              <div className={styles.builderTop}><span className={styles.botMark}><Bot size={15}/></span><strong>SnapBot</strong><span>AI Website Builder</span><i>Preview</i></div>
              <div className={styles.builderBody}>
                <div className={styles.builderSuggestion}><span>Build a modern skincare store with warm colors and a clean product layout.</span><span>Create a boutique for my new collection</span></div>
                <div className={styles.botReply}><span className={styles.botMark}><Sparkles size={14}/></span><div><strong>Let&apos;s bring your idea to life.</strong><p>I can help you shape the look and feel of your storefront. Start with a description and refine it as you go.</p><ul><li><Check size={13}/> A layout that fits your brand</li><li><Check size={13}/> Product and story sections</li><li><Check size={13}/> A mobile-friendly storefront</li></ul></div></div>
                <div className={styles.builderPrompt}><span>Tell SnapBot what you&apos;re imagining...</span><button type="button" aria-label="Send a prompt"><Send size={15}/></button></div>
                <div className={styles.builderFoot}><WandSparkles size={13}/> Your store. Your style. A smarter way to start.</div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className={styles.features} aria-labelledby="features-title">
          <div className={styles.sectionIntro}>
            <div><span className={styles.sectionLabel}><span>✳</span> A LITTLE MORE POSSIBILITY</span><h2 id="features-title">Your thing deserves<br /><em>its own space.</em></h2></div>
            <p>From the first spark to the next chapter, we&apos;re building a simpler way to bring your business to life.</p>
          </div>
          <div className={styles.featureGrid}>
            {features.map(({ number, icon: Icon, title, description, tag }) => (
              <article className={styles.featureCard} key={number}>
                <div className={styles.featureTop}><span className={styles.featureIcon}><Icon size={22} strokeWidth={1.7} /></span><span>{number} / 03</span></div>
                <h3>{title}</h3><p>{description}</p>
                <div className={styles.featureFooter}><span>{tag}</span><ArrowUpRight size={17} /></div>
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
            {pricing.ok ? <PricingPlans compact plans={pricing.data.plans} /> : <p className="text-center text-sm text-gray-600">Plan prices are temporarily unavailable.</p>}
            <div className="mt-7 text-center"><Link href="/pricing" className="text-sm font-semibold text-brand-700 underline underline-offset-4">Explore plan details and FAQs</Link></div>
          </div>
        </section>

        <section id="how-it-works" className={styles.howSection}>
          <div className={styles.howInner}>
            <div className={styles.howArt} aria-hidden="true">
              <div className={styles.howCircle}><Sparkles size={38} /><span>MADE FOR<br />MAKING MOVES</span></div>
              <div className={styles.howSticker}><Boxes size={19} /> a place for all your ideas <ArrowUpRight size={15} /></div>
              <span className={styles.howStar}>✳</span>
            </div>
            <div className={styles.howCopy}>
              <span className={styles.sectionLabel}><span>✳</span> THE BEAUTY OF BEGINNING</span>
              <h2>One place.<br /><em>So much possibility.</em></h2>
              <p>Start with the essentials, make it your own, and find your rhythm as you grow. There&apos;s room for every version of your idea here.</p>
              <div className={styles.steps}>
                <div><span>01</span><p><strong>Create your space</strong><small>Set up your account and give your store a name.</small></p></div>
                <div><span>02</span><p><strong>Bring your ideas in</strong><small>Add products, customers, and the people you work with.</small></p></div>
                <div><span>03</span><p><strong>Put it out there</strong><small>Publish your storefront and share your own link.</small></p></div>
              </div>
              <Link href="/register" className={styles.inlineLink}>Make your first move <ArrowUpRight size={18} /></Link>
            </div>
          </div>
        </section>

        <section id="vision" className={styles.visionSection}>
          <div className={styles.visionCard}>
            <div className={styles.visionShape} aria-hidden="true"><Globe2 /></div>
            <span className={styles.visionLabel}><Sparkles size={14} /> THE BIGGER PICTURE</span>
            <h2>Built for today.<br /><em>Dreaming of tomorrow.</em></h2>
            <p>We&apos;re building toward a world where more people can create, sell, and grow on their own terms. This is just the beginning.</p>
            <Link href="/register" className={styles.visionButton}>Come build with us <ArrowUpRight size={18} /></Link>
            <span className={styles.visionSparkle} aria-hidden="true">✳</span>
          </div>
        </section>
        <div id="customer-voice"><CustomerVoice /></div>
      </main>
      <SiteFooter />
    </div>
  );
}
