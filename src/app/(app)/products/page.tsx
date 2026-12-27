import Link from 'next/link';
import { ActionForm } from '@/components/action-form';
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';
import { deleteProduct, removeProductImage, uploadProductImage } from '../../actions';

export const metadata = { title: 'Products' };

interface ProductRow {
  id: string;
  title: string;
  status: string;
  product_type: string;
  price_cents: number | null;
  inventory: number;
  image_id: string | null;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const ctx = await getContext();
  const { q, status } = await searchParams;
  const qs = new URLSearchParams();
  if (q) qs.set('q', q);
  if (status && ['draft', 'active', 'archived'].includes(status)) qs.set('status', status);
  const res = await api<{ items: ProductRow[] }>(`/stores/${ctx.store.id}/products?${qs}`);

  return (
    <>
      <PageHeader title="Products" description="Manage what you sell." actions={<Link href="/products/new" className="inline-flex items-center rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-hover">Add product</Link>} />
      <div className="grid gap-6">
        <div className="min-w-0 space-y-4">
          <form className="snap-filters" role="search">
            <input name="q" defaultValue={q} aria-label="Search products" placeholder="Search by title" className="snap-query bg-white rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <select name="status" defaultValue={status ?? ''} aria-label="Status" className="rounded-lg border border-gray-300 bg-white px-3 text-sm">
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
            <Button type="submit" variant="secondary">Filter</Button>
          </form>
          {!res.ok ? (
            <ErrorState message={describeApiError(res.status, res.error)} />
          ) : res.data.items.length === 0 ? (
            <EmptyState
              title={q || status ? 'No products match your filters' : 'Add your first product'}
              description={q || status ? 'Try a different search or clear the filters.' : 'Add your first product to begin building your catalog.'}
            />
          ) : (
            <><p className="mobile-swipe-hint">Swipe to see more product details</p>
            <Card className="overflow-x-auto p-0" role="region" aria-label="Products table, scroll horizontally to see more" tabIndex={0}>
              <table className="w-full min-w-[680px] text-sm">
                <thead className="border-b border-gray-200 bg-gray-50 text-left text-xs text-gray-500">
                  <tr><th className="px-4 py-3 font-medium">Product</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Inventory</th><th className="px-4 py-3 font-medium">Price</th><th className="px-4 py-3" /></tr>
                </thead>
                <tbody>
                  {res.data.items.map((p) => (
                    <tr key={p.id} className="border-b border-gray-100 last:border-0">
                      <td className="px-4 py-3 font-medium"><Link className="flex items-center gap-3 hover:text-brand-700" href={`/products/${p.id}`}>{p.image_id ? <img src={`/products/${p.id}/images/${p.image_id}`} alt="" className="size-11 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover"/> : <span className="grid size-11 shrink-0 place-items-center text-center rounded-lg border border-dashed border-gray-300 bg-gray-50 text-[10px] font-normal text-gray-400">No image</span>}<span>{p.title}</span></Link></td>
                      <td className="px-4 py-3"><Badge value={p.status} /></td>
                      <td className="px-4 py-3">{p.product_type === 'digital' ? 'Digital' : `${p.inventory} in stock`}</td>
                      <td className="px-4 py-3">{p.price_cents === null ? '—' : formatMoney(p.price_cents, ctx.store.currency.trim())}</td>
                      <td className="px-4 py-3 text-right">
                        <details className="mb-3 text-left" suppressHydrationWarning>
                          <summary className="cursor-pointer text-xs text-brand-700">{p.image_id ? 'Manage image' : 'Add image'}</summary>
                          <div className="mt-3 min-w-48 space-y-3">
                            <p className="text-xs text-gray-500">PNG, JPEG or WebP up to 3 MB. A transparent image works best. Active products update immediately.</p>
                            <ActionForm action={uploadProductImage} submitLabel={p.image_id ? 'Replace image' : 'Upload image'}>
                              <input type="hidden" name="productId" value={p.id} />
                              <label className="block text-xs">Product image<input name="image" type="file" accept="image/png,image/jpeg,image/webp" required className="mt-1 block w-full" /></label>
                              <label className="block text-xs">Image description (optional)<input name="alt" maxLength={160} className="mt-1 block w-full rounded border border-gray-300 p-2" /></label>
                            </ActionForm>
                            <ActionForm action={removeProductImage} submitLabel="Remove image" disabled={!p.image_id} confirmMessage="Remove this product image?">
                              <input type="hidden" name="productId" value={p.id} />
                            </ActionForm>
                          </div>
                        </details>
                        <form action={deleteProduct}>
                          <input type="hidden" name="productId" value={p.id} />
                          <Button type="submit" variant="danger" className="px-2 py-1 text-xs" aria-label={`Delete ${p.title}`}>Delete</Button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card></>
          )}
        </div>
      </div>
    </>
  );
}
