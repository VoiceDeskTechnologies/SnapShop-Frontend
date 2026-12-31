import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { getLegalPage, legalPages } from '@/lib/legal-pages';
import { PrintButton } from '@/components/legal/print-button';
import { SiteFooter } from '@/components/landing/site-footer';

export function generateStaticParams() { return legalPages.map(({ slug }) => ({ slug })); }

export default async function LegalDocumentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) notFound();
  return <><main className="min-h-screen bg-[#f7f5f3] px-4 py-10 text-[#242321] sm:px-7 md:py-16">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#85432e] hover:underline"><ArrowLeft size={16}/> Back to KwikPages</Link>
      <article className="mt-6 overflow-hidden rounded-2xl border border-[#e7e2df] bg-white shadow-sm">
        <header className="border-b border-[#eee9e6] bg-gradient-to-br from-[#fff8f5] to-white px-6 py-9 md:px-12 md:py-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fff0e9] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#9b4c32]"><FileText size={14}/> KwikPages policy</span>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-semibold tracking-tight md:text-5xl">{page.title}</h1><p className="mt-3 max-w-3xl text-base leading-7 text-[#68635f]">{page.summary}</p></div><PrintButton /></div>
          <p className="mt-5 text-xs text-[#8a8581]">Effective date: [EFFECTIVE DATE] <span className="px-2">·</span> Last updated: [LAST UPDATED]</p>
        </header>
        <div className="grid gap-9 px-6 py-8 md:grid-cols-[220px_minmax(0,1fr)] md:px-12 md:py-12">
          <nav aria-label="Policy sections" className="h-fit rounded-xl bg-[#faf8f6] p-4 md:sticky md:top-6"><h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500">On this page</h2><ol className="mt-3 space-y-2">{page.sections.map((section,index)=><li key={section.heading}><a className="text-xs leading-5 text-[#6a625d] hover:text-[#923e23] hover:underline" href={`#section-${index+1}`}>{section.heading.replace(/^\d+\.\s*/, '')}</a></li>)}</ol></nav>
          <div className="min-w-0 space-y-9">{page.sections.map((section,index)=><section id={`section-${index+1}`} key={section.heading} className="scroll-mt-6"><h2 className="text-xl font-semibold tracking-tight">{section.heading}</h2><div className="mt-3 space-y-4">{section.body.map((paragraph,bodyIndex)=><p key={bodyIndex} className="whitespace-pre-line text-sm leading-7 text-[#514d49]">{paragraph}</p>)}</div></section>)}<aside className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Publication checklist:</strong> Replace bracketed business, contact, effective-date and jurisdiction fields. Confirm that this draft matches KwikPages’s actual data practices, payment relationships and legal obligations before publishing.</aside></div>
        </div>
        <footer className="border-t border-[#eee9e6] px-6 py-5 text-xs text-gray-500 md:px-12">Need help understanding this policy? <Link href="/login?next=%2Fhelp-support" className="font-semibold text-[#85432e] underline">Contact KwikPages Support</Link>.</footer>
      </article>
    </div>
    <style>{'@media print { body { background: white !important; } main { padding: 0 !important; background: white !important; } article { border: 0 !important; box-shadow: none !important; } nav, button, main > div > a { display: none !important; } }'}</style>
  </main><SiteFooter /></>;
}
