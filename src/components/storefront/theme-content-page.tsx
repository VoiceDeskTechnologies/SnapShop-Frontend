import { PagePresentationFrame } from './page-presentation';
import type { PageTheme } from '@/lib/storefront-page-layout';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ThemeStudio } from '@snapshop/theme-contract';
import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';
import { buildStorefrontBagProducts, type StoreProductForBag } from '@/lib/storefront-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { sectionZone, type StorefrontSection } from '@/lib/storefront-sections';
import { storefrontMetafieldValues } from '@/lib/theme-studio';

export async function ThemeContentPage({ slug, blogHandle, articleHandle }: {
  slug: string; blogHandle?: string; articleHandle?: string;
}) {
  const api = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000') + '/public/stores/' + encodeURIComponent(slug);
  const response = await fetch(api, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load storefront content');
  const store: {
    name: string; currency: string; navigation?: CanvasMenuItem[]; pages: { handle: string; title: string }[];
    policies: { handle: string; title: string }[]; products: StoreProductForBag[];
    theme: PageTheme & { themeStudio?: ThemeStudio; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings;
      sections?: StorefrontSection[]; blogTemplates?: Record<string, StorefrontSection[]>; passwordSections?: StorefrontSection[] };
  } = await response.json();
  const { theme } = store;
  const base = '/shop/' + encodeURIComponent(slug);
  const blog = theme.themeStudio?.blogs.find(item => item.handle === blogHandle);
  if (blogHandle && !blog) notFound();
  const posts = blog?.posts.flatMap(handle => store.pages.find(page => page.handle === handle) ?? []) ?? [];
  let article: { title: string; body: string } | undefined;
  if (articleHandle) {
    if (!posts.some(post => post.handle === articleHandle)) notFound();
    const result = await fetch(api + '/pages/' + encodeURIComponent(articleHandle), { cache: 'no-store' });
    if (result.status === 404) notFound();
    if (!result.ok) throw new Error('Unable to load article');
    article = await result.json();
  }
  const key = blog ? (article ? 'article:' : 'blog:') + blog.handle : 'password';
  const sections = blog ? theme.blogTemplates?.[key] ?? [] : theme.passwordSections ?? [];
  const header = theme.sections?.filter(section => sectionZone(section) === 'header') ?? [];
  const footer = theme.sections?.filter(section => sectionZone(section) === 'footer') ?? [];
  const canvas = {
    storeName: store.name, products: [], pages: store.pages, policies: store.policies, menuItems: store.navigation, base,
    theme: 'fashion-snapshop', appearance: { ...defaultStorefrontAppearance, ...theme.appearance },
    sourceValues: { ...storefrontMetafieldValues(theme.themeStudio, { page: articleHandle }), ...(article ? { 'page.title': article.title } : {}) },
    translations: theme.themeStudio?.translations,
  };
  return <ShoppingBagProvider storeSlug={slug} products={buildStorefrontBagProducts(slug, store.products)} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...theme.cartSettings }}>
    <StorefrontCanvas embedded {...canvas} sections={[...header, ...sections]}/>
    <PagePresentationFrame value={theme.pagePresentation?.[key]} appearance={theme.appearance}><main className="mx-auto max-w-3xl space-y-4 px-6 py-12">
      {article && <Link className="text-sm underline" href={base + '/blogs/' + blog!.handle}>Back to {blog!.name}</Link>}
      <h1 className="text-3xl font-semibold">{article?.title ?? blog?.name ?? 'Opening soon'}</h1>
      {article ? <p className="whitespace-pre-wrap">{article.body}</p> : blog && <ul className="space-y-2">{posts.map(post => <li key={post.handle}>
        <Link className="block rounded border border-gray-200 p-3 hover:underline" href={base + '/blogs/' + blog.handle + '/' + post.handle}>{post.title}</Link>
      </li>)}</ul>}
    </main></PagePresentationFrame>
    <StorefrontCanvas embedded {...canvas} sections={footer}/>
  </ShoppingBagProvider>;
}
