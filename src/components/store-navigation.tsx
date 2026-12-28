import Link from 'next/link';
import { MobileMenu } from './ui/mobile-menu';

export function StoreNavigation({ links, dark = false }: { links: { href: string; label: string }[]; dark?: boolean }) {
  if (links.length === 0) return null;
  return <>
    <nav aria-label="Store navigation" className={`hidden flex-wrap gap-x-6 gap-y-3 text-sm md:flex ${dark ? 'text-gray-300' : ''}`}>
      {links.map((link) => <Link key={link.href} href={link.href} className={dark ? 'hover:text-white' : 'hover:underline'}>{link.label}</Link>)}
    </nav>
    <MobileMenu label="store navigation" anchorToHeader panelClassName={`absolute right-3 top-full z-50 mt-2 max-h-[65dvh] w-60 max-w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain rounded-xl border p-2 shadow-xl ${dark ? 'border-white/15 bg-[#17191d] text-white' : 'border-gray-200 bg-white text-gray-900'}`}>
      <nav aria-label="Store navigation (mobile)" className="flex flex-col text-sm">
        {links.map((link) => <Link key={link.href} href={link.href} className="rounded-lg px-3 py-3 hover:underline">{link.label}</Link>)}
      </nav>
    </MobileMenu>
  </>;
}
