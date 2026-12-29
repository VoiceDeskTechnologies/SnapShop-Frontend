import Link from 'next/link';
import { Dropdown } from '@/components/ui/dropdown';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';

const linkClass = 'text-sm text-[#d8d1cb] transition hover:text-white';

export function SiteFooter({ signedIn = false }: { signedIn?: boolean }) {
  return <footer className="border-t border-[#ece5e0] bg-[#24211f] text-white">
    <div className="mx-auto max-w-7xl px-5 py-9 md:px-8 md:py-11">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" aria-label="SnapShop home" className="inline-flex items-center">
            <SnapShopLogo markClassName="grid size-8 place-items-center rounded-[10px] bg-brand-500 text-brand-foreground" wordmarkClassName="ml-2 text-lg font-extrabold tracking-tight text-white" dotClassName="text-brand-500" />
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#c9c1ba]">Everything you need to build and grow your online store.</p>
          <Link href={signedIn ? '/dashboard' : '/register'} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand-500 px-3.5 text-sm font-semibold text-[#272320] transition hover:bg-brand-hover">
            {signedIn ? 'Dashboard' : 'Get started'} <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Platform links">
          <h2 className="text-xs font-semibold uppercase tracking-[.14em] text-[#ffb396]">Platform</h2>
          <ul className="mt-3 space-y-2.5">
            <li><Link href="/#features" className={linkClass}>Features</Link></li>
            <li><Link href="/pricing" className={linkClass}>Pricing</Link></li>
            <li><Link href="/themes" className={linkClass}>Themes</Link></li>
          </ul>
        </nav>

        <nav aria-label="Support links">
          <h2 className="text-xs font-semibold uppercase tracking-[.14em] text-[#ffb396]">Support</h2>
          <ul className="mt-3 space-y-2.5">
            <li><Link href="/help" className={linkClass}>Help center</Link></li>
            <li><Link href={signedIn ? '/help-support/forum' : '/login?next=%2Fhelp-support%2Fforum'} className={linkClass}>Community</Link></li>
            <li><Link href={signedIn ? '/help-support' : '/login?next=%2Fhelp-support'} className={linkClass}>Contact support</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal links">
          <h2 className="text-xs font-semibold uppercase tracking-[.14em] text-[#ffb396]">Legal</h2>
          <ul className="mt-3 space-y-2.5">
            <li><Link href="/legal/terms" className={linkClass}>Terms of service</Link></li>
            <li><Link href="/legal/privacy" className={linkClass}>Privacy notice</Link></li>
            <li><Link href="/legal/billing" className={linkClass}>Payments &amp; billing</Link></li>
          </ul>
          <Dropdown className="group mt-2">
            <summary className="flex min-h-9 cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-[#bcb3ac] hover:text-white [&::-webkit-details-marker]:hidden">
              More policies <ChevronDown size={13} className="transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ul className="space-y-2 pb-1 pl-2">
              <li><Link href="/legal/acceptable-use" className={linkClass}>Acceptable use</Link></li>
              <li><Link href="/legal/theme-license" className={linkClass}>Theme license</Link></li>
              <li><Link href="/legal/cookies" className={linkClass}>Cookies</Link></li>
              <li><Link href="/legal/community-guidelines" className={linkClass}>Community guidelines</Link></li>
            </ul>
          </Dropdown>
        </nav>
      </div>

      <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-4 text-xs text-[#aaa19a] sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} SnapShop</span>
        <span>Built for independent merchants.</span>
      </div>
    </div>
  </footer>;
}
