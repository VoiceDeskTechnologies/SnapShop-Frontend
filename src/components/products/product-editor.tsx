'use client';

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bold, Box, Film, ImagePlus, Italic, List, Sparkles, Plus, Trash2, Upload, Search, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { saveProductEditor, generateProductDescription, getProductDescriptionCredits, completeProductImageUpload, reorderProductImages, deleteProductGalleryImage, prepareProductAssetUpload, completeProductAssetUpload, removeProductAsset, type FormState } from '@/app/actions';
import { Badge, Button } from '@/components/ui/ui';
import { CatalogSaveBar } from './catalog-save-bar';
import { VariantTable, type Variant } from './variant-table';
import { ProductModelViewer } from '@/components/storefront/product-model-viewer';

type VariantOption = { name: string; values: string[] };
const emptyVariant = (): Variant => ({ title: 'Default', sku: '', barcode: '', price: '0.00', compareAt: '', cost: '', weight: '', options: {}, quantity: '0' });
function optionDefinitions(variants: ProductVariantRecord[] = []): VariantOption[] {
  const names = [...new Set(variants.flatMap((variant) => Object.keys(variant.options ?? {})))];
  return names.map((name) => ({ name, values: [...new Set(variants.map((variant) => variant.options?.[name]).filter((value): value is string => Boolean(value)))] }));
}
function variantCombinations(options: VariantOption[]): Record<string, string>[] {
  return options.reduce<Record<string, string>[]>((combinations, option) => combinations.flatMap((combination) => option.values.map((value) => ({ ...combination, [option.name]: value }))), [{}]);
}
function variantKey(options: Record<string, string>, names: string[]) { return names.map((name) => `${name}\u0000${options[name] ?? ''}`).join('\u0001'); }
function stableVariantKey(options: Record<string, string>) { const names = Object.keys(options).sort(); return names.length ? variantKey(options, names) : 'default'; }
type GalleryImage = { id: string; position: number; alt: string };
type ProductAsset = { id: string; asset_type: 'video' | 'model'; file_name: string; content_type: string; size_bytes: number; preview_url: string | null };
type ProductVariantRecord = { id?: string; title: string; sku?: string | null; barcode?: string | null; price_cents: number | string; compare_at_price_cents?: number | string | null; cost_cents?: number | string | null; weight_grams?: number | null; options?: Record<string, string>; quantity?: number; image_id?: string | null; image_alt?: string | null };
export type ProductRecord = { id: string; title: string; handle: string; description?: string | null; status?: string; product_type?: 'physical' | 'digital'; vendor?: string | null; tags?: string[]; seo?: Record<string, unknown>; variants: ProductVariantRecord[]; images: GalleryImage[]; assets: ProductAsset[] };
const gallerySlots = (items: GalleryImage[] = []): (GalleryImage | null)[] => { const slots: (GalleryImage | null)[] = Array.from({ length: 7 }, () => null); for (const item of items) if (item.position >= 0 && item.position < 7) slots[item.position] = item; return slots; };
const initial: FormState = {};
const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';
const label = 'mb-1.5 block text-sm font-medium text-gray-800';

export function ProductEditor({ store, product, storefrontUrl }: { storefrontUrl: string; store: { id: string; slug: string; currency: string }; product?: ProductRecord }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveProductEditor, initial);
  const [descriptionState, generateAction, generating] = useActionState(generateProductDescription, initial);
  const [variants, setVariants] = useState<Variant[]>(product?.variants?.length ? product.variants.map((v) => ({ id: v.id, title: v.title, sku: v.sku ?? '', barcode: v.barcode ?? '', price: (Number(v.price_cents) / 100).toFixed(2), compareAt: v.compare_at_price_cents ? (Number(v.compare_at_price_cents) / 100).toFixed(2) : '', cost: v.cost_cents ? (Number(v.cost_cents) / 100).toFixed(2) : '', weight: v.weight_grams == null ? '' : String(v.weight_grams), options: v.options ?? {}, quantity: String(v.quantity ?? 0), imageId: v.image_id, imageAlt: v.image_alt })) : [emptyVariant()]);
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>(() => optionDefinitions(product?.variants ?? []));
  const [variantError, setVariantError] = useState('');
  const [variantRevision, setVariantRevision] = useState(0);
  const [variantsFirst, setVariantsFirst] = useState(false);
  const [pendingVariantImages, setPendingVariantImages] = useState<Record<string, { file: File; preview: string; alt: string }>>({});
  const [title, setTitle] = useState(product?.title ?? '');
  const [handle, setHandle] = useState(product?.handle ?? '');
  const [handleTouched, setHandleTouched] = useState(Boolean(product?.handle));
  const [status, setStatus] = useState(product?.status ?? 'draft');
  const [description, setDescription] = useState<string>(product?.description ?? '');
  const [assets, setAssets] = useState<ProductAsset[]>(product?.assets ?? []);
  const [videoPreview, setVideoPreview] = useState<string | null>(() => product?.assets?.find((asset: ProductAsset) => asset.asset_type === 'video')?.preview_url ?? null);
  const [modelPreview, setModelPreview] = useState<string | null>(() => product?.assets?.find((asset: ProductAsset) => asset.asset_type === 'model')?.preview_url ?? null);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiProduct, setAiProduct] = useState(product?.title ?? '');
  const [creditInfo, setCreditInfo] = useState<{ available: boolean; reason: string | null; credits: number | null; availableCredits: number | null } | null>(null);
  const [uploadingVariant, startUpload] = useTransition();
  const [images, setImages] = useState<(GalleryImage | null)[]>(() => gallerySlots(product?.images ?? []));
  const [draftProductId, setDraftProductId] = useState<string | null>(null);
  const [draggedImageIndex, setDraggedImageIndex] = useState<number | null>(null);
  const [mediaMessage, setMediaMessage] = useState('');
  const activeProductId: string | null = product?.id ?? draftProductId;

  useEffect(() => { if (state.productId && !product?.id) router.replace(`/products/${state.productId}`); else if (state.productId && product?.id) router.refresh(); }, [state.productId, product?.id, router]);
  const [lastVariants, setLastVariants] = useState(product?.variants);
  if (product?.variants && lastVariants !== product.variants) {
    setLastVariants(product.variants);
    setVariants((current) => current.map((variant) => {
      const saved = product.variants.find((item) => stableVariantKey(item.options ?? {}) === stableVariantKey(variant.options));
      return saved ? { ...variant, id: saved.id, imageId: saved.image_id, imageAlt: saved.image_alt ?? variant.imageAlt } : variant;
    }));
  }
  useEffect(() => { setImages(gallerySlots(product?.images ?? [])); }, [product?.images]); // eslint-disable-line react-hooks/set-state-in-effect -- Product image records are refreshed by the server after upload actions.
  useEffect(() => { if (descriptionState.description) { setDescription(descriptionState.description); setAiOpen(false); } }, [descriptionState.description]); // eslint-disable-line react-hooks/set-state-in-effect -- Apply the asynchronous server-generated description to the editable field.
  useEffect(() => { getProductDescriptionCredits().then((v) => v && setCreditInfo(v)).catch(() => {}); }, []);
  const makeHandle = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const serializedVariants = useMemo(() => JSON.stringify(variants.map((v, position) => ({ ...(v.id ? { id: v.id } : {}), title: v.title || 'Default', sku: v.sku || null, barcode: v.barcode || null, priceCents: Math.round(Number(v.price || 0) * 100), compareAtPriceCents: v.compareAt ? Math.round(Number(v.compareAt) * 100) : null, costCents: v.cost ? Math.round(Number(v.cost) * 100) : null, weightGrams: v.weight ? Number(v.weight) : null, options: v.options, quantity: Number(v.quantity || 0), imageAlt: v.imageAlt ?? '', position }))), [variants]);
  const firstVariant = variants[0];
  const defaultVariant = variants.length === 1 && firstVariant && !Object.keys(firstVariant.options).length ? firstVariant : null;
  const imageCount = images.filter(Boolean).length;
  const searchTitle = title || 'Product title';
  const searchDescription = description || 'Add a description to help customers understand your product.';
  const searchUrl = `${storefrontUrl}/products/${handle || 'product'}`;
  const editorSeo: Record<string, unknown> = { ...(product?.seo ?? {}) };
  delete editorSeo.videoAssetId; delete editorSeo.modelAssetId;
  const savedVideo = assets.find((asset) => asset.asset_type === 'video'); const savedModel = assets.find((asset) => asset.asset_type === 'model');
  if (savedVideo) editorSeo.videoAssetId = savedVideo.id;
  if (savedModel) editorSeo.modelAssetId = savedModel.id;
  const setVariant = (index: number, patch: Partial<Variant>) => setVariants((rows) => rows.map((row, i) => i === index ? { ...row, ...patch } : row));
  const setOption = (index: number, patch: Partial<VariantOption>) => setVariantOptions((rows) => rows.map((option, i) => i === index ? { ...option, ...patch } : option));
  const buildVariants = () => {
    const normalized = variantOptions.map((option) => ({ name: option.name.trim(), values: [...new Set(option.values.map((value) => value.trim()).filter(Boolean))] }));
    if (!normalized.length) {
      if (!window.confirm('Replace these variants with one default variant? Saving will remove the other variant records.')) return;
      setVariants(rows => [{ ...(rows[0] ?? emptyVariant()), title: 'Default', options: {} }]);
      setVariantRevision(value => value + 1);
      setVariantError('');
      return;
    }
    if (normalized.some((option) => !option.name || !option.values.length)) { setVariantError('Add an option name and at least one value for each option.'); return; }
    if (new Set(normalized.map((option) => option.name.toLowerCase())).size !== normalized.length) { setVariantError('Each option needs a different name.'); return; }
    if (normalized.reduce((count, option) => count * option.values.length, 1) > 100) { setVariantError('A product can have up to 100 variants. Remove some option values and try again.'); return; }
    const combinations = variantCombinations(normalized);
    const names = normalized.map((option) => option.name);
    const existing = new Map(variants.map((variant) => [variantKey(variant.options, names), variant]));
    const claimed = new Set<Variant>();
    setVariants(combinations.map((options) => {
      const exact = existing.get(variantKey(options, names));
      const partial = variants.find((variant) => !claimed.has(variant)
        ? Object.entries(variant.options).every(([name, value]) => names.includes(name) && options[name] === value)
        : false);
      const previous = exact && !claimed.has(exact) ? exact : partial;
      const title = names.map((name) => options[name]).join(' / ');
      if (previous) claimed.add(previous);
      return previous ? { ...previous, options, title } : { ...emptyVariant(), options, title };
    }));
    setVariantOptions(normalized);
    setVariantRevision(value => value + 1);
    setVariantError('');
  };
  const toolbar = (marker: string) => { const textarea = document.getElementById('product-description') as HTMLTextAreaElement | null; if (!textarea) return; const start = textarea.selectionStart, end = textarea.selectionEnd; const selected = description.slice(start, end) || 'text'; const next = `${description.slice(0, start)}${marker}${selected}${marker}${description.slice(end)}`; setDescription(next); requestAnimationFrame(() => { textarea.focus(); textarea.setSelectionRange(start + marker.length, start + marker.length + selected.length); }); };
  const submitVariantImage = (variantId: string, file: File, alt: string, pendingKey?: string) => {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const contentType = file.type || ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' } as Record<string,string>)[extension] || '';
    startUpload(async () => {
      const prepared = await prepareProductAssetUpload({ productId: activeProductId ?? undefined, variantId, title, price: variants[0]?.price ?? '0', assetType: 'image', fileName: file.name, contentType, sizeBytes: file.size, alt });
      if (!prepared.ok) { setMediaMessage(prepared.error); return; }
      try {
        const response = await fetch(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': prepared.contentType }, body: file });
        if (!response.ok) throw new Error('Supabase Storage rejected the upload. Check the file size and try again.');
        const completed = await completeProductImageUpload(prepared.productId, prepared.assetId);
        if (!completed.ok) throw new Error(completed.error);
        if (pendingKey !== undefined) {
          setPendingVariantImages((current) => {
            if (current[pendingKey]?.file !== file) return current;
            const next = { ...current };
            delete next[pendingKey];
            return next;
          });
        }
        setMediaMessage('Variant image uploaded to Supabase Storage.'); router.refresh();
      } catch (error) { setMediaMessage(error instanceof Error ? error.message : 'The variant image could not be uploaded.'); await removeProductAsset(prepared.productId, prepared.assetId); }
    });
  };
  const chooseVariantImage = (variant: Variant, file: File) => {
    const alt = variant.imageAlt ?? `${title} ${variant.title}`.trim();
    if (product?.id && variant.id) { submitVariantImage(variant.id, file, alt); return; }
    const key = stableVariantKey(variant.options);
    setPendingVariantImages((current) => ({ ...current, [key]: { file, preview: URL.createObjectURL(file), alt } }));
    setMediaMessage(`Image for ${variant.title} is ready. Save the product to upload it to that variant.`);
  };
  const startedUploads = useRef(new WeakSet<File>());
  useEffect(() => {
    if (!product?.id || !Object.keys(pendingVariantImages).length) return;
    const ready = Object.entries(pendingVariantImages).flatMap(([key, image]) => {
      const variant = variants.find((item) => stableVariantKey(item.options) === key && item.id);
      return variant?.id ? [{ key, image, variant }] : [];
    });
    for (const { key, image, variant } of ready) {
      if (startedUploads.current.has(image.file)) continue;
      startedUploads.current.add(image.file);
      submitVariantImage(variant.id!, image.file, image.alt, key);
    }
  }, [product?.id, product?.variants, variants, pendingVariantImages]);
  const changeGalleryOrder = (from: number, to: number) => {
    if (from === to || !activeProductId || !images[from]) { setDraggedImageIndex(null); return; }
    const next = [...images];
    if (next[to]) [next[from], next[to]] = [next[to]!, next[from]!];
    else { next[to] = images[from]!; next[from] = null; }
    setImages(next); setDraggedImageIndex(null);
    startUpload(async () => { const result = await reorderProductImages(activeProductId, next.map((image) => image?.id ?? null)); setMediaMessage(result.ok ? 'Image order saved.' : result.error); if (!result.ok && product?.id) router.refresh(); });
  };
  const uploadGalleryImage = (position: number, file: File, alt: string) => {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const contentType = file.type || ({ png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' } as Record<string,string>)[extension] || '';
    startUpload(async () => {
      const prepared = await prepareProductAssetUpload({ productId: activeProductId ?? undefined, title, price: variants[0]?.price ?? '0', assetType: 'image', fileName: file.name, contentType, sizeBytes: file.size, position, alt });
      if (!prepared.ok) { setMediaMessage(prepared.error); return; }
      if (prepared.productId && !activeProductId) setDraftProductId(prepared.productId);
      try {
        const response = await fetch(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': prepared.contentType }, body: file });
        if (!response.ok) throw new Error('Supabase Storage could not accept this upload. Check the file size and try again.');
      } catch (error) { setMediaMessage(error instanceof Error ? error.message : 'The image could not be uploaded.'); await removeProductAsset(prepared.productId, prepared.assetId); return; }
      const completed = await completeProductImageUpload(prepared.productId, prepared.assetId);
      if (!completed.ok) { setMediaMessage(completed.error); await removeProductAsset(prepared.productId, prepared.assetId); return; }
      setMediaMessage('Image uploaded to Supabase Storage.'); setImages((current) => { const next = [...current]; next[completed.position] = { id: completed.id, position: completed.position, alt }; return next; });
    });
  };
  const removeGalleryImage = (imageId: string) => {
    if (!activeProductId) return;
    startUpload(async () => { const result = await deleteProductGalleryImage(activeProductId, imageId); setMediaMessage(result.ok ? 'Image removed.' : result.error); if (result.ok) { setImages((current) => current.map((image) => image?.id === imageId ? null : image)); if (product?.id) router.refresh(); } });
  };
  const uploadProductAsset = (assetType: 'video' | 'model', file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const contentType = file.type || (assetType === 'video' ? ({ mp4: 'video/mp4', webm: 'video/webm' } as Record<string, string>)[extension] : extension === 'glb' ? 'model/gltf-binary' : '') || '';
    const preview = URL.createObjectURL(file);
    if (assetType === 'video') setVideoPreview(preview); else setModelPreview(preview);
    startUpload(async () => {
      const prepared = await prepareProductAssetUpload({ productId: activeProductId ?? undefined, title, price: variants[0]?.price ?? '0', assetType, fileName: file.name, contentType, sizeBytes: file.size });
      if (prepared.productId && !activeProductId) setDraftProductId(prepared.productId);
      if (!prepared.ok) { setMediaMessage(prepared.error); URL.revokeObjectURL(preview); if (assetType === 'video') setVideoPreview(assets.find((asset) => asset.asset_type === 'video')?.preview_url ?? null); else setModelPreview(assets.find((asset) => asset.asset_type === 'model')?.preview_url ?? null); return; }
      try {
        const response = await fetch(prepared.uploadUrl, { method: 'PUT', headers: { 'Content-Type': prepared.contentType }, body: file });
        if (!response.ok) throw new Error('Supabase Storage rejected the upload. Check the file size and try again.');
      } catch (error) {
        setMediaMessage(error instanceof Error ? error.message : 'The file could not be uploaded.');
        URL.revokeObjectURL(preview);
        await removeProductAsset(prepared.productId, prepared.assetId);
        if (assetType === 'video') setVideoPreview(assets.find((asset) => asset.asset_type === 'video')?.preview_url ?? null); else setModelPreview(assets.find((asset) => asset.asset_type === 'model')?.preview_url ?? null);
        return;
      }
      const completed = await completeProductAssetUpload(prepared.productId, prepared.assetId);
      if (!completed.ok) { setMediaMessage(completed.error); URL.revokeObjectURL(preview); await removeProductAsset(prepared.productId, prepared.assetId); if (assetType === 'video') setVideoPreview(assets.find((asset) => asset.asset_type === 'video')?.preview_url ?? null); else setModelPreview(assets.find((asset) => asset.asset_type === 'model')?.preview_url ?? null); return; }
      setMediaMessage(`${assetType === 'video' ? 'Product video' : '3D model'} uploaded to Supabase Storage.`);
      setAssets((current) => [...current.filter((asset) => asset.asset_type !== assetType), { ...completed.asset, preview_url: preview }]);
    });
  };
  const removeProductAssetFromEditor = (assetType: 'video' | 'model') => {
    const asset = assets.find((item) => item.asset_type === assetType); if (!asset || !activeProductId) return;
    startUpload(async () => {
      const result = await removeProductAsset(activeProductId, asset.id);
      if (!result.ok) { setMediaMessage(result.error); return; }
      const preview = assetType === 'video' ? videoPreview : modelPreview;
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
      setAssets((current) => current.filter((item) => item.id !== asset.id));
      if (assetType === 'video') setVideoPreview(null); else setModelPreview(null);
      setMediaMessage(`${assetType === 'video' ? 'Product video' : '3D model'} removed.`);
    });
  };

  const variantPanel = (
    <section id="product-variants" className="scroll-mt-16 rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-gray-200 px-4 py-3">
        <div><h2 className="text-sm font-semibold">Variants</h2><p className="mt-0.5 text-xs text-gray-600">Manage options, prices, and inventory.</p></div>
        <Button type="button" variant="secondary" disabled={variantOptions.length >= 3} onClick={() => {
          setVariantOptions(rows => [...rows, { name: '', values: [] }]);
          setVariantError('');
        }}><Plus size={14} aria-hidden="true" />{variantOptions.length ? 'Add another option' : 'Add option'}</Button>
      </div>
      {variantOptions.length > 0 && <div className="divide-y divide-gray-100">
        {variantOptions.map((option, index) => (
          <details key={index} ref={element => {
            if (element && !option.name && !option.values.length) element.open = true;
          }} className="group px-4 py-2.5">
            <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between gap-2">
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold">Option {index + 1}{option.name && ': ' + option.name}</span>
                <span className="mt-1 flex flex-wrap gap-1">
                  {option.values.map((value, valueIndex) => value.trim() && <span key={valueIndex} className="rounded-md border border-gray-200 bg-[#f7f5f8] px-1.5 py-0.5 text-xs">{value.trim()}</span>)}
                </span>
              </span>
              <span className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs group-open:bg-gray-100">Edit</span>
            </summary>
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1.6fr_auto] sm:items-end">
              <label className={label}>Option name<input className={input} value={option.name} maxLength={80}
                onChange={event => setOption(index, { name: event.target.value })} placeholder="Color, Size, Material" /></label>
              <label className={label}>Option values<input className={input} value={option.values.join(',')}
                onChange={event => setOption(index, { values: event.target.value.split(',') })} placeholder="Small, Medium, Large" /></label>
              <button type="button" onClick={() => setVariantOptions(rows => rows.filter((_, position) => position !== index))}
                aria-label={`Remove option ${option.name || index + 1}`} className="mb-1.5 grid size-9 place-items-center rounded-md text-gray-600 hover:bg-red-50 hover:text-red-700"><X size={16} /></button>
            </div>
          </details>
        ))}
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
          <Button type="button" variant="secondary" onClick={buildVariants}>Generate variants</Button>
          <p className="text-xs text-gray-600">Apply changes to your options before saving.</p>
        </div>
      </div>}
      {!variantOptions.length && variants.some(variant => Object.keys(variant.options).length > 0) && (
        <div className="px-4 py-2.5"><Button type="button" variant="secondary" onClick={buildVariants}>Use one default variant</Button></div>
      )}
      {variantError && <p role="alert" className="border-y border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{variantError}</p>}
      <VariantTable key={variantRevision} variants={variants} currency={store.currency.trim()} onChange={setVariant}
        onBulkChange={(indexes, patch) => setVariants(rows => rows.map((row, index) => indexes.includes(index) ? { ...row, ...patch } : row))}
        onRemove={indexes => setVariants(rows => {
          const remaining = rows.filter((_, index) => !indexes.includes(index));
          return remaining.length ? remaining : rows;
        })}
        renderImage={variant => (<label title={`Add or replace image for ${variant.title}`} className={`grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-white text-gray-500 ${uploadingVariant ? 'cursor-wait opacity-50' : 'cursor-pointer hover:border-[#e88f70] hover:text-[#a94e32]'}`}>{pendingVariantImages[stableVariantKey(variant.options)] ? <Image src={pendingVariantImages[stableVariantKey(variant.options)]!.preview} alt={pendingVariantImages[stableVariantKey(variant.options)]!.alt} width={36} height={36} unoptimized className="size-full object-cover"/> : product?.id && variant.imageId ? <Image src={`/products/${product.id}/images/${variant.imageId}`} alt={variant.imageAlt ?? `${variant.title} variant`} width={36} height={36} unoptimized className="size-full object-cover"/> : <ImagePlus size={16}/>}<input type="file" aria-label={`Choose image for ${variant.title}`} accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) chooseVariantImage(variant, file); event.currentTarget.value = ''; }}/></label>)} />
    </section>
  );

  return <><form action={action} className="mx-auto max-w-[880px] pb-10" onInvalid={event => {
    if (event.target instanceof HTMLElement) {
      const details = event.target.closest('details');
      if (details) details.open = true;
    }
  }}>
    <CatalogSaveBar label={product ? 'Product changes' : 'Unsaved product'} saveLabel="Save" pending={pending} onDiscard={() => router.push('/products')} />
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div>
        <Link href="/products" className="mb-1.5 inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft size={15} /> Products</Link>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">{product ? <><span className="sr-only">Edit product </span>{product.title}</> : 'Add product'}</h1>
          <Badge value={status} />
        </div>
      </div>
      {product && <Button type="button" variant="secondary" aria-pressed={variantsFirst} onClick={() => setVariantsFirst(value => !value)}>
        {variantsFirst ? 'Product details' : 'Manage variants'}
      </Button>}
    </div>
    {(state.error || state.success) && <p role="status" className={`mb-4 rounded-lg p-3 text-sm ${state.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{state.error || state.success}</p>}
    <input type="hidden" name="productId" value={activeProductId ?? ''}/><input type="hidden" name="variants" value={serializedVariants}/><input type="hidden" name="seo" value={JSON.stringify(editorSeo)}/>
    {variantsFirst && <div className="mb-3.5">{variantPanel}</div>}
    <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(210px,1fr)]">
      <div className="min-w-0 space-y-3.5">
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><label className={label}>Title<input className={input} name="title" value={title} onChange={(e) => { setTitle(e.target.value); if (!handleTouched) setHandle(makeHandle(e.target.value)); }} required maxLength={255}/></label>
          <div className="mt-4"><div className="mb-2 flex items-center justify-between"><label className={label + ' mb-0'} htmlFor="product-description">Description</label><button type="button" onClick={() => { setAiProduct(title); setAiOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFA07A]/60 bg-[#FFF3ED] px-3 py-1.5 text-xs font-semibold text-[#A9431B] hover:bg-[#FFE7DB]"><Sparkles size={14}/> Generate with AI</button></div>
            <div className="overflow-hidden rounded-lg border border-gray-300"><div className="flex items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5"><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => toolbar('**')} aria-label="Bold"><Bold size={15}/></button><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => toolbar('_')} aria-label="Italic"><Italic size={15}/></button><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => setDescription((d) => `${d}\n• `)} aria-label="Bulleted list"><List size={15}/></button><span className="mx-1 h-5 border-l"/><span className="text-xs text-gray-500">Product description</span></div><textarea id="product-description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={9} maxLength={20000} className="w-full resize-y p-3 text-sm outline-none" placeholder="Describe your product and its benefits…"/></div></div>
          <div className="mb-2 mt-4"><h2 className="text-sm font-semibold">Media</h2><p className="mt-1 text-xs text-gray-500">The large first tile is the main product image shown across your storefront. Drag images to swap their positions.</p></div>
          <>
            {imageCount === 0 && <label className="flex min-h-16 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 bg-[#f8f7fa] p-3 text-sm font-medium hover:border-[#a74f35]"
              onDragOver={event => event.preventDefault()}
              onDrop={event => { event.preventDefault(); const file = event.dataTransfer.files[0]; if (file && !uploadingVariant) uploadGalleryImage(0, file, title); }}>
              <Upload size={16} aria-hidden="true" /> Upload product image
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={event => {
                const file = event.currentTarget.files?.[0]; if (file) uploadGalleryImage(0, file, title); event.currentTarget.value = '';
              }} />
            </label>}
            {imageCount > 0 && <div className="grid w-full max-w-[272px] grid-cols-5 gap-2 sm:max-w-[368px] sm:gap-3">
              {Array.from({ length: 7 }, (_, position) => {
                const media = images[position]; const main = position === 0;
                return <div key={media?.id ?? `slot-${position}`} data-gallery-position={position} onPointerDown={() => setDraggedImageIndex(position)} onPointerMove={(event) => { if (event.pointerType !== 'touch' || draggedImageIndex === null) return; const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gallery-position]'); const to = Number(target?.getAttribute('data-gallery-position')); if (Number.isInteger(to) && target && to !== draggedImageIndex) changeGalleryOrder(draggedImageIndex, to); }} onPointerUp={(event) => { if (event.pointerType !== 'touch') { setDraggedImageIndex(null); return; } if (draggedImageIndex !== null) { const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gallery-position]'); const to = Number(target?.getAttribute('data-gallery-position')); if (Number.isInteger(to) && target) changeGalleryOrder(draggedImageIndex, to); else setDraggedImageIndex(null); } }} onPointerCancel={() => setDraggedImageIndex(null)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files?.[0]; if (file) { uploadGalleryImage(position, file, title); return; } const from = Number(event.dataTransfer.getData('text/plain')); if (Number.isInteger(from)) changeGalleryOrder(from, position); }} className={`relative aspect-square w-full overflow-hidden rounded-lg border-2 bg-gray-50 ${main ? 'col-span-2 row-span-2 border-[#FFA07A]' : 'border-dashed border-gray-300'} ${draggedImageIndex === position ? 'opacity-50' : ''}`}>
                  {media ? <><Image src={activeProductId ? `/products/${activeProductId}/images/${media.id}` : ''} alt={media.alt || `${title} image ${position + 1}`} width={400} height={400} unoptimized draggable onDragStart={(event) => { event.dataTransfer.setData('text/plain', String(position)); setDraggedImageIndex(position); }} onDragEnd={() => setDraggedImageIndex(null)} className="size-full cursor-grab touch-none object-contain active:cursor-grabbing"/><span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-gray-700">{main ? 'Main image' : `Image ${position + 1}`}</span><button type="button" aria-label={`Remove image ${position + 1}`} disabled={uploadingVariant} onClick={() => removeGalleryImage(media.id)} className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-gray-600 hover:text-red-600"><Trash2 size={14}/></button><label className="absolute inset-x-2 bottom-2 cursor-pointer rounded-md bg-white/90 px-2 py-1.5 text-center text-[11px] text-gray-700 hover:text-[#A9431B]">Replace image<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadGalleryImage(position, file, media.alt); event.target.value = ''; }}/></label></> : <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 p-2 text-center text-xs text-gray-500 hover:bg-[#FFF8F4]"><Upload size={main ? 24 : 18}/><span className={main ? 'text-[10px] leading-tight sm:text-xs' : 'sr-only'}>{main ? 'Add main image' : 'Add image'}</span><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadGalleryImage(position, file, title); event.target.value = ''; }}/></label>}
                </div>;
              })}
            </div>}
            {mediaMessage && <p role="status" className="mt-3 text-xs text-gray-600">{mediaMessage}</p>}
            {imageCount < 7 && <p className="mt-3 text-xs text-gray-500">{7 - imageCount} of 7 image slots available. Upload into an open tile; the first image becomes the main image.</p>}
          </>
        </section>
        {defaultVariant && <>
          <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2.5 text-sm font-semibold">Pricing</h2>
            <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
              {([['price', `Price (${store.currency.trim()})`], ['compareAt', 'Compare-at price'], ['cost', 'Cost per item']] as const).map(([key, title]) => (
                <label key={key} className={label}>{title}<input type="number" min={0} step=".01" value={defaultVariant[key]}
                  onChange={event => setVariant(0, { [key]: event.target.value })} className={input} /></label>
              ))}
              {defaultVariant.cost !== '' && <p className="self-center text-xs text-gray-600">Profit per item: {new Intl.NumberFormat(undefined, { style: 'currency', currency: store.currency.trim() }).format(Number(defaultVariant.price) - Number(defaultVariant.cost))}</p>}
            </div>
          </section>
          <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="mb-2.5 text-sm font-semibold">Inventory</h2>
            <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2">
              <label className={label}>Available quantity<input type="number" min={0} step="1" value={defaultVariant.quantity} onChange={event => setVariant(0, { quantity: event.target.value })} className={input} /></label>
              <label className={label}>SKU<input value={defaultVariant.sku} onChange={event => setVariant(0, { sku: event.target.value })} className={input} /></label>
            </div>
          </section>
        </>}
        <details className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm"><summary className="cursor-pointer text-sm font-semibold">Product video</summary><div className="mt-3"><ProductAssetBox kind="video" icon={<Film size={18}/>} fileName={assets.find((asset) => asset.asset_type === 'video')?.file_name} preview={videoPreview} busy={uploadingVariant} onFile={(file) => uploadProductAsset('video', file)} onRemove={() => removeProductAssetFromEditor('video')}/></div></details>
        <details className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm"><summary className="cursor-pointer text-sm font-semibold">Interactive 3D model</summary><div className="mt-3"><ProductAssetBox kind="model" icon={<Box size={18}/>} fileName={assets.find((asset) => asset.asset_type === 'model')?.file_name} preview={modelPreview} busy={uploadingVariant} onFile={(file) => uploadProductAsset('model', file)} onRemove={() => removeProductAssetFromEditor('model')}/></div></details>
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><div className="mb-3 flex items-center gap-2"><Search size={17} className="text-gray-500"/><h2 className="font-semibold">Search engine listing</h2></div><p className="mb-4 text-xs text-gray-500">Search engines use your product title and description. The preview updates as you edit them.</p><div className="rounded-lg border border-gray-200 p-4"><p className="truncate text-sm text-[#1a0dab]">{searchTitle}</p><p className="mt-1 truncate text-xs text-emerald-800">{searchUrl}</p><p className="mt-1 line-clamp-2 whitespace-pre-line text-xs text-gray-600">{searchDescription}</p></div></section>
      </div>
      <aside className="min-w-0 space-y-3.5"><section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><h2 className="mb-4 font-semibold">Status</h2><label className={label}>Status<select className={input} name="status" value={status} onChange={event => setStatus(event.target.value)}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></label></section>
        <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><h2 className="mb-2 text-sm font-semibold">Publishing</h2>
          <p className="flex items-center gap-2 text-sm"><span className={`size-2 rounded-full ${status === 'active' ? 'bg-emerald-600' : 'bg-gray-400'}`} aria-hidden="true" /> Online Store</p>
          <p className="mt-1 text-xs text-gray-600">{status === 'active' ? 'Available on the published storefront.' : 'Hidden on the storefront.'}</p>
        </section><section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><h2 className="mb-4 font-semibold">Product organization</h2><label className={label}>Product type<select className={input} name="productType" defaultValue={product?.product_type ?? 'physical'}><option value="physical">Physical</option><option value="digital">Digital</option></select></label><label className={label + ' mt-4'}>Vendor<input name="vendor" className={input} defaultValue={product?.vendor ?? ''} maxLength={120}/></label><label className={label + ' mt-4'}>Tags<input name="tags" className={input} defaultValue={(product?.tags ?? []).join(', ')} placeholder="summer, new"/><span className="mt-1 block text-xs text-gray-500">Separate tags with commas.</span></label></section><section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"><h2 className="mb-2 font-semibold">URL handle</h2><p className="mb-2 text-xs text-gray-500">The last part of the product link.</p><div className="flex items-center rounded-lg border border-gray-300 px-3 text-sm text-gray-500"><span className="shrink-0">/products/</span><input name="handle" className="min-w-0 flex-1 py-2 text-gray-900 outline-none" value={handle} onChange={(e) => { setHandleTouched(true); setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')); }} required maxLength={120}/></div></section></aside>
    </div>
    {!variantsFirst && <div className="mt-3.5">{variantPanel}</div>}
    </form>
    {aiOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setAiOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="ai-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><div className="mb-5 flex items-start justify-between"><div><div className="mb-2 grid size-10 place-items-center rounded-xl bg-[#FFF0E9] text-[#E97649]"><Sparkles size={20}/></div><h2 id="ai-title" className="text-lg font-semibold">Write a product description</h2><p className="mt-1 text-sm text-gray-500">SnapBot will use your product details to draft storefront copy.</p></div><button type="button" aria-label="Close" onClick={() => setAiOpen(false)} className="rounded p-1 text-gray-400 hover:bg-gray-100">×</button></div>
        <form action={generateAction} className="space-y-4"><label className={label}>What is your product?<input name="product" className={input} required maxLength={500} value={aiProduct} onChange={(e) => setAiProduct(e.target.value)} placeholder="e.g. Handmade ceramic travel mug"/></label><label className={label}>Product details<textarea name="details" className={input} rows={3} maxLength={5000} placeholder="Materials, features, audience, use cases…"/></label><div className="grid gap-3 sm:grid-cols-2"><label className={label}>Description length<select name="length" className={input} defaultValue="medium"><option value="short">Short</option><option value="medium">Medium</option><option value="long">Long</option></select></label><label className={label}>Tone<select name="tone" className={input} defaultValue="professional"><option value="professional">Professional</option><option value="fun">Fun</option><option value="creative">Creative</option><option value="friendly">Friendly</option><option value="luxurious">Luxurious</option><option value="persuasive">Persuasive</option></select></label></div>
          <div className="rounded-lg border border-[#FFD4C2] bg-[#FFF8F4] p-3 text-xs text-[#78432E]">{creditInfo?.credits != null ? `This uses ${creditInfo.credits} plan credit${creditInfo.credits === 1 ? '' : 's'} per generation${creditInfo.availableCredits != null ? ` · ${creditInfo.availableCredits} currently available` : ''}.` : 'AI generations use credits from your plan allowance.'} Review generated details before publishing.</div>{descriptionState.error && <p role="alert" className="text-sm text-red-700">{descriptionState.error}</p>}
          <div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setAiOpen(false)}>Cancel</Button><Button type="submit" disabled={generating || creditInfo?.available === false}>{generating ? 'Generating…' : 'Generate description'}</Button></div>
        </form></section></div>}
  </>;
}

function ProductAssetBox({ kind, icon, fileName, preview, busy, onFile, onRemove }: { kind: 'video' | 'model'; icon: React.ReactNode; fileName?: string; preview: string | null; busy: boolean; onFile: (file: File) => void; onRemove: () => void }) {
  const accept = kind === 'video' ? 'video/mp4,video/webm,.mp4,.webm' : '.glb,model/gltf-binary';
  function receive(file?: File) {
    if (!file) return;
    if (kind === 'video' ? !['video/mp4','video/webm'].includes(file.type) && !/\.(mp4|webm)$/i.test(file.name) : !file.name.toLowerCase().endsWith('.glb')) return;
    onFile(file);
  }
  return <div onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); receive(event.dataTransfer.files?.[0]); }} className="rounded-xl border-2 border-dashed border-gray-300 bg-[#fcfbfa] p-4 transition hover:border-[#eea08a] sm:p-5">
    {preview ? <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">{kind === 'video' ? <video controls playsInline preload="metadata" src={preview} className="max-h-80 w-full bg-black"/> : <ProductModelViewer src={preview} alt="Interactive product 3D preview"/>}<div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 p-3"><div className="flex min-w-0 items-center gap-2 text-sm text-gray-700">{icon}<span className="truncate">{fileName ?? (kind === 'video' ? 'Product video' : 'GLB model')}</span></div><div className="flex items-center gap-2"><label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-[#e6a08c]">Replace<input type="file" accept={accept} disabled={busy} className="sr-only" onChange={(event) => { receive(event.target.files?.[0]); event.target.value = ''; }}/></label><button type="button" onClick={onRemove} disabled={busy} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 hover:border-red-200 hover:text-red-600 disabled:opacity-50"><Trash2 size={14}/>Remove</button></div></div></div> : <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg px-4 py-6 text-center text-gray-500 hover:bg-white"><span className="grid size-10 place-items-center rounded-xl bg-[#fff0eb] text-[#bd6249]">{icon}</span><span className="text-sm font-semibold text-gray-800">{busy ? 'Uploading…' : `Drop ${kind === 'video' ? 'a video' : 'a 3D model'} here`}</span><span className="text-xs">or browse files · {kind === 'video' ? 'MP4 or WebM, up to 500 MB' : 'GLB, up to 100 MB'}</span><input type="file" accept={accept} disabled={busy} className="sr-only" onChange={(event) => { receive(event.target.files?.[0]); event.target.value = ''; }}/></label>}
    {!preview && <p className="mt-2 text-center text-[11px] text-gray-400">Stored in your connected Supabase Storage bucket.</p>}
  </div>;
}
