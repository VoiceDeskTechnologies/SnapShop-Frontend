import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ChevronRight, CircleHelp, LifeBuoy } from 'lucide-react';
import { helpArticles, getHelpArticle } from '@/lib/help-center';
import { SiteFooter } from '@/components/landing/site-footer';

export function generateStaticParams() { return helpArticles.map(({ slug }) => ({ slug })); }

export default async function HelpArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getHelpArticle(slug);
  if (!article) notFound();
  return <><main className="min-h-screen bg-[#f7f5f3] px-4 py-10 md:px-8 md:py-16"><article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"><header className="bg-gradient-to-br from-[#fff3eb] to-white px-6 py-9 md:px-12 md:py-12"><Link href="/" className="text-sm font-medium text-[#91452d] hover:underline">KwikPages</Link><p className="mt-7 text-xs font-semibold uppercase tracking-[.16em] text-[#9b4c32]">{article.category} · KwikPages Help Center</p><h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#292522] md:text-5xl">{article.title}</h1><p className="mt-4 max-w-2xl text-base leading-7 text-gray-600">{article.summary}</p><Link href="/help" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#91452d]"><ArrowLeft size={15}/> All help guides</Link></header><div className="space-y-8 px-6 py-9 md:px-12 md:py-12">{article.sections.map((section,index)=><section key={section.heading} className="grid gap-4 md:grid-cols-[50px_1fr]"><span className="grid size-10 place-items-center rounded-full bg-[#fff2eb] text-sm font-semibold text-[#985035]">{String(index+1).padStart(2,'0')}</span><div><h2 className="text-xl font-semibold text-gray-900">{section.heading}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">{section.body}</p></div></section>)}</div><footer className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 bg-[#faf9f8] px-6 py-5 md:px-12"><p className="flex items-center gap-2 text-sm text-gray-600"><CircleHelp size={17}/> Still stuck? We can help.</p><Link href="/login?next=%2Fhelp-support" className="inline-flex items-center gap-1 rounded-lg bg-[#292522] px-4 py-2.5 text-sm font-semibold text-white"><LifeBuoy size={15}/> Ask the community <ChevronRight size={14}/></Link></footer></article></main><SiteFooter /></>;
}
