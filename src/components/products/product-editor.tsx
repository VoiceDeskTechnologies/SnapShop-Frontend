'use client';

import { useActionState, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bold, Box, Film, ImagePlus, Italic, List, Sparkles, Plus, Trash2, Upload, Search, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { saveProductEditor, generateProductDescription, getProductDescriptionCredits, completeProductImageUpload, reorderProductImages, deleteProductGalleryImage, prepareProductAssetUpload, completeProductAssetUpload, removeProductAsset, type FormState } from '@/app/actions';
import { Button } from '@/components/ui/ui';
import { ProductModelViewer } from '@/components/storefront/product-model-viewer';

type Variant = { id?: string; title: string; sku: string; barcode: string; price: string; compareAt: string; cost: string; weight: string; options: Record<string, string>; quantity: string; imageId?: string | null; imageAlt?: string | null };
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

export function ProductEditor({ store, product }: { store: { id: string; slug: string; currency: string }; product?: ProductRecord }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveProductEditor, initial);
  const [descriptionState, generateAction, generating] = useActionState(generateProductDescription, initial);
  const [variants, setVariants] = useState<Variant[]>(product?.variants?.length ? product.variants.map((v) => ({ id: v.id, title: v.title, sku: v.sku ?? '', barcode: v.barcode ?? '', price: (Number(v.price_cents) / 100).toFixed(2), compareAt: v.compare_at_price_cents ? (Number(v.compare_at_price_cents) / 100).toFixed(2) : '', cost: v.cost_cents ? (Number(v.cost_cents) / 100).toFixed(2) : '', weight: v.weight_grams == null ? '' : String(v.weight_grams), options: v.options ?? {}, quantity: String(v.quantity ?? 0), imageId: v.image_id, imageAlt: v.image_alt })) : [emptyVariant()]);
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>(() => optionDefinitions(product?.variants ?? []));
  const [variantError, setVariantError] = useState('');
  const [pendingVariantImages, setPendingVariantImages] = useState<Record<string, { file: File; preview: string; alt: string }>>({});
  const [title, setTitle] = useState(product?.title ?? '');
  const [handle, setHandle] = useState(product?.handle ?? '');
  const [handleTouched, setHandleTouched] = useState(Boolean(product?.handle));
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
  const imageCount = images.filter(Boolean).length;
  const searchTitle = title || 'Product title';
  const searchDescription = description || 'Add a description to help customers understand your product.';
  const searchUrl = `snapshop.store/shop/${store.slug}/products/${handle || 'product'}`;
  const editorSeo: Record<string, unknown> = { ...(product?.seo ?? {}) };
  delete editorSeo.videoAssetId; delete editorSeo.modelAssetId;
  const savedVideo = assets.find((asset) => asset.asset_type === 'video'); const savedModel = assets.find((asset) => asset.asset_type === 'model');
  if (savedVideo) editorSeo.videoAssetId = savedVideo.id;
  if (savedModel) editorSeo.modelAssetId = savedModel.id;
  const setVariant = (index: number, patch: Partial<Variant>) => setVariants((rows) => rows.map((row, i) => i === index ? { ...row, ...patch } : row));
  const setOption = (index: number, patch: Partial<VariantOption>) => setVariantOptions((rows) => rows.map((option, i) => i === index ? { ...option, ...patch } : option));
  const buildVariants = () => {
    const normalized = variantOptions.map((option) => ({ name: option.name.trim(), values: [...new Set(option.values.map((value) => value.trim()).filter(Boolean))] }));
    if (!normalized.length || normalized.some((option) => !option.name || !option.values.length)) { setVariantError('Add an option name and at least one value for each option.'); return; }
    if (new Set(normalized.map((option) => option.name.toLowerCase())).size !== normalized.length) { setVariantError('Each option needs a different name.'); return; }
    const combinations = variantCombinations(normalized);
    if (combinations.length > 100) { setVariantError('A product can have up to 100 variants. Remove some option values and try again.'); return; }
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
        if (!response.ok) throw new Error('Google Cloud Storage rejected the upload. Check the bucket CORS settings and retry.');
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
        setMediaMessage('Variant image uploaded to Google Cloud Storage.'); router.refresh();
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
        if (!response.ok) throw new Error('Google Cloud Storage could not accept this upload. Check the bucket CORS settings and retry.');
      } catch (error) { setMediaMessage(error instanceof Error ? error.message : 'The image could not be uploaded.'); await removeProductAsset(prepared.productId, prepared.assetId); return; }
      const completed = await completeProductImageUpload(prepared.productId, prepared.assetId);
      if (!completed.ok) { setMediaMessage(completed.error); await removeProductAsset(prepared.productId, prepared.assetId); return; }
      setMediaMessage('Image uploaded to Google Cloud Storage.'); setImages((current) => { const next = [...current]; next[completed.position] = { id: completed.id, position: completed.position, alt }; return next; });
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
        if (!response.ok) throw new Error('Google Cloud Storage rejected the upload. Check the bucket CORS settings and try again.');
      } catch (error) {
        setMediaMessage(error instanceof Error ? error.message : 'The file could not be uploaded.');
        URL.revokeObjectURL(preview);
        await removeProductAsset(prepared.productId, prepared.assetId);
        if (assetType === 'video') setVideoPreview(assets.find((asset) => asset.asset_type === 'video')?.preview_url ?? null); else setModelPreview(assets.find((asset) => asset.asset_type === 'model')?.preview_url ?? null);
        return;
      }
      const completed = await completeProductAssetUpload(prepared.productId, prepared.assetId);
      if (!completed.ok) { setMediaMessage(completed.error); URL.revokeObjectURL(preview); await removeProductAsset(prepared.productId, prepared.assetId); if (assetType === 'video') setVideoPreview(assets.find((asset) => asset.asset_type === 'video')?.preview_url ?? null); else setModelPreview(assets.find((asset) => asset.asset_type === 'model')?.preview_url ?? null); return; }
      setMediaMessage(`${assetType === 'video' ? 'Product video' : '3D model'} uploaded to Google Cloud Storage.`);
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

  return <><form action={action} className="mx-auto max-w-7xl pb-12">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div><Link href="/products" className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900"><ArrowLeft size={15}/> Products</Link><div className="flex items-center gap-2"><h1 className="text-2xl font-semibold">{product ? 'Edit product' : 'Add product'}</h1><span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{product?.status ?? 'Unsaved'}</span></div></div>
      <div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => router.push('/products')}>Discard</Button><Button type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save'}</Button></div>
    </div>
    {(state.error || state.success) && <p role="status" className={`mb-4 rounded-lg p-3 text-sm ${state.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{state.error || state.success}</p>}
    <input type="hidden" name="productId" value={activeProductId ?? ''}/><input type="hidden" name="variants" value={serializedVariants}/><input type="hidden" name="seo" value={JSON.stringify(editorSeo)}/>
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-5">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold">Product information</h2><label className={label}>Title<input className={input} name="title" value={title} onChange={(e) => { setTitle(e.target.value); if (!handleTouched) setHandle(makeHandle(e.target.value)); }} required maxLength={255}/></label>
          <div className="mt-4"><div className="mb-2 flex items-center justify-between"><label className={label + ' mb-0'} htmlFor="product-description">Description</label><button type="button" onClick={() => { setAiProduct(title); setAiOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFA07A]/60 bg-[#FFF3ED] px-3 py-1.5 text-xs font-semibold text-[#A9431B] hover:bg-[#FFE7DB]"><Sparkles size={14}/> Generate with AI</button></div>
            <div className="overflow-hidden rounded-lg border border-gray-300"><div className="flex items-center gap-1 border-b border-gray-200 bg-gray-50 px-2 py-1.5"><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => toolbar('**')} aria-label="Bold"><Bold size={15}/></button><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => toolbar('_')} aria-label="Italic"><Italic size={15}/></button><button type="button" className="rounded p-1.5 hover:bg-gray-200" onClick={() => setDescription((d) => `${d}\n• `)} aria-label="Bulleted list"><List size={15}/></button><span className="mx-1 h-5 border-l"/><span className="text-xs text-gray-500">Product description</span></div><textarea id="product-description" name="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={9} maxLength={20000} className="w-full resize-y p-3 text-sm outline-none" placeholder="Describe your product and its benefits…"/></div></div>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4"><h2 className="font-semibold">Media</h2><p className="mt-1 text-xs text-gray-500">The large first tile is the main product image shown across your storefront. Drag images to swap their positions.</p></div>
          <>
            <div className="grid w-full max-w-[272px] grid-cols-5 gap-2 sm:max-w-[368px] sm:gap-3">
              {Array.from({ length: 7 }, (_, position) => {
                const media = images[position]; const main = position === 0;
                return <div key={media?.id ?? `slot-${position}`} data-gallery-position={position} onPointerDown={() => setDraggedImageIndex(position)} onPointerMove={(event) => { if (event.pointerType !== 'touch' || draggedImageIndex === null) return; const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gallery-position]'); const to = Number(target?.getAttribute('data-gallery-position')); if (Number.isInteger(to) && target && to !== draggedImageIndex) changeGalleryOrder(draggedImageIndex, to); }} onPointerUp={(event) => { if (event.pointerType !== 'touch') { setDraggedImageIndex(null); return; } if (draggedImageIndex !== null) { const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-gallery-position]'); const to = Number(target?.getAttribute('data-gallery-position')); if (Number.isInteger(to) && target) changeGalleryOrder(draggedImageIndex, to); else setDraggedImageIndex(null); } }} onPointerCancel={() => setDraggedImageIndex(null)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const file = event.dataTransfer.files?.[0]; if (file) { uploadGalleryImage(position, file, title); return; } const from = Number(event.dataTransfer.getData('text/plain')); if (Number.isInteger(from)) changeGalleryOrder(from, position); }} className={`relative aspect-square w-full overflow-hidden rounded-lg border-2 bg-gray-50 ${main ? 'col-span-2 row-span-2 border-[#FFA07A]' : 'border-dashed border-gray-300'} ${draggedImageIndex === position ? 'opacity-50' : ''}`}>
                  {media ? <><Image src={activeProductId ? `/products/${activeProductId}/images/${media.id}` : ''} alt={media.alt || `${title} image ${position + 1}`} width={400} height={400} unoptimized draggable onDragStart={(event) => { event.dataTransfer.setData('text/plain', String(position)); setDraggedImageIndex(position); }} onDragEnd={() => setDraggedImageIndex(null)} className="size-full cursor-grab touch-none object-contain active:cursor-grabbing"/><span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-gray-700">{main ? 'Main image' : `Image ${position + 1}`}</span><button type="button" aria-label={`Remove image ${position + 1}`} disabled={uploadingVariant} onClick={() => removeGalleryImage(media.id)} className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-gray-600 hover:text-red-600"><Trash2 size={14}/></button><label className="absolute inset-x-2 bottom-2 cursor-pointer rounded-md bg-white/90 px-2 py-1.5 text-center text-[11px] text-gray-700 hover:text-[#A9431B]">Replace image<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadGalleryImage(position, file, media.alt); event.target.value = ''; }}/></label></> : <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 p-2 text-center text-xs text-gray-500 hover:bg-[#FFF8F4]"><Upload size={main ? 24 : 18}/><span className={main ? 'text-[10px] leading-tight sm:text-xs' : 'sr-only'}>{main ? 'Add main image' : 'Add image'}</span><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.target.files?.[0]; if (file) uploadGalleryImage(position, file, title); event.target.value = ''; }}/></label>}
                </div>;
              })}
            </div>
            {mediaMessage && <p role="status" className="mt-3 text-xs text-gray-600">{mediaMessage}</p>}
            {imageCount < 7 && <p className="mt-3 text-xs text-gray-500">{7 - imageCount} of 7 image slots available. Upload into an open tile; the first image becomes the main image.</p>}
          </>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="font-semibold">Product video</h2><p className="mt-1 text-xs leading-5 text-gray-500">Add an MP4 or WebM video file. It uploads directly to your Google Cloud Storage bucket.</p></div><ProductAssetBox kind="video" icon={<Film size={18}/>} fileName={assets.find((asset) => asset.asset_type === 'video')?.file_name} preview={videoPreview} busy={uploadingVariant} onFile={(file) => uploadProductAsset('video', file)} onRemove={() => removeProductAssetFromEditor('video')}/></section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-4"><h2 className="font-semibold">Interactive 3D model</h2><p className="mt-1 text-xs leading-5 text-gray-500">Upload a self-contained GLB model. Customers can rotate and inspect it on desktop or touch devices.</p></div><ProductAssetBox kind="model" icon={<Box size={18}/>} fileName={assets.find((asset) => asset.asset_type === 'model')?.file_name} preview={modelPreview} busy={uploadingVariant} onFile={(file) => uploadProductAsset('model', file)} onRemove={() => removeProductAssetFromEditor('model')}/></section>
        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5 sm:px-6"><div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fff2ec] text-[#a94e32]"><Box size={17}/></span><div><h2 className="font-semibold">Variants</h2><p className="mt-1 max-w-2xl text-xs leading-5 text-gray-500">Set up options like size and color. SnapShop creates each combination so you can manage its price, inventory, and image.</p></div></div></div>
          <div className="space-y-4 p-4 sm:p-5">
            {variantOptions.length === 0 ? <div className="rounded-xl border border-dashed border-[#e6ddd6] bg-[#fcfaf8] p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-gray-800">Does this product come in options?</h3><p className="mt-1 text-xs leading-5 text-gray-500">Add size, color, material, or another option. Products without options keep one default variant.</p></div><div className="flex gap-2"><button type="button" onClick={() => { setVariantOptions([{ name: 'Size', values: [] }]); setVariantError(''); }} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50">Add size</button><button type="button" onClick={() => { setVariantOptions([{ name: 'Color', values: [] }]); setVariantError(''); }} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50">Add color</button></div></div></div> : <div className="space-y-3">{variantOptions.map((option, index) => <div key={`option-${index}`} className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4"><div className="flex items-start gap-3"><span className="mt-7 grid size-7 shrink-0 place-items-center rounded-lg bg-gray-100 text-[11px] font-semibold text-gray-600">{index + 1}</span><div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-[minmax(150px,.7fr)_minmax(0,1.3fr)]"><label className={label}>Option name<input className={input} value={option.name} maxLength={80} onChange={(event) => { setOption(index, { name: event.target.value }); setVariantError(''); }} placeholder="Size, Color, Material"/></label><label className={label}>Option values <span className="font-normal text-gray-400">(separate with commas)</span><input className={input} value={option.values.join(', ')} onChange={(event) => { setOption(index, { values: event.target.value.split(',').map((value) => value.trim()).filter(Boolean) }); setVariantError(''); }} placeholder={index === 0 && option.name.toLowerCase() === 'size' ? 'XS, S, M, L, XL' : index === 0 && option.name.toLowerCase() === 'color' ? 'Black, Cream, Red' : 'Enter values separated by commas'}/></label></div><button type="button" onClick={() => { setVariantOptions((rows) => rows.filter((_, optionIndex) => optionIndex !== index)); setVariantError(''); }} aria-label={`Remove ${option.name || `option ${index + 1}`}`} className="mt-6 grid size-9 shrink-0 place-items-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-600"><X size={16}/></button></div><div className="ml-10 mt-1 flex flex-wrap gap-1.5">{option.values.map((value, valueIndex) => <span key={`${value}-${valueIndex}`} className="rounded-full bg-[#f5f2ef] px-2.5 py-1 text-[10px] font-medium text-gray-600">{value}</span>)}</div></div>)}</div>}
            {variantOptions.length > 0 && <div className="flex flex-wrap items-center justify-between gap-3"><button type="button" disabled={variantOptions.length >= 3} onClick={() => { setVariantOptions((rows) => [...rows, { name: '', values: [] }]); setVariantError(''); }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#9a4b31] hover:bg-[#fff6f1] disabled:cursor-not-allowed disabled:opacity-40"><Plus size={14}/>Add another option</button><Button type="button" onClick={buildVariants}><Sparkles size={14}/>Generate variants</Button></div>}
            {variantError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{variantError}</p>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4"><div><h3 className="text-sm font-semibold">Variant details</h3><p className="mt-1 text-[11px] text-gray-500">Edit pricing and inventory for each option combination.</p></div><span className="rounded-full bg-[#f5f2ef] px-2.5 py-1 text-[10px] font-semibold text-gray-600">{variants.length} {variants.length === 1 ? 'variant' : 'variants'}</span></div>
            <div tabIndex={0} role="region" aria-label="Variant details" className="relative overflow-x-auto overscroll-x-contain rounded-xl border border-gray-200"><table className="w-full min-w-[1080px] text-left text-xs"><thead className="bg-[#f8f7f5] text-[10px] font-semibold uppercase tracking-wide text-gray-500"><tr><th className="sm:sticky sm:left-0 z-10 min-w-44 bg-[#f8f7f5] px-3 py-3">Variant</th><th className="w-40 px-2 py-3">Image &amp; alt text</th><th className="w-28 px-2 py-3">Price ({store.currency.trim()})</th><th className="w-28 px-2 py-3">Compare at</th><th className="w-24 px-2 py-3">Cost</th><th className="w-32 px-2 py-3">SKU</th><th className="w-32 px-2 py-3">Barcode</th><th className="w-24 px-2 py-3">Quantity</th><th className="w-24 px-2 py-3">Weight (g)</th><th className="w-11 px-2 py-3"><span className="sr-only">Actions</span></th></tr></thead><tbody className="divide-y divide-gray-100">{variants.map((variant, index) => <tr key={variant.id ?? `variant-${index}`} className="align-middle hover:bg-[#fffdfb]"><th scope="row" className="sm:sticky sm:left-0 z-[1] bg-white px-3 py-3 text-left"><span className="block max-w-40 truncate text-xs font-semibold text-gray-800">{variant.title || 'Default'}</span>{Object.keys(variant.options).length > 0 && <span className="mt-1 block max-w-40 truncate text-[10px] font-normal text-gray-500">{Object.entries(variant.options).map(([name, value]) => `${name}: ${value}`).join(' · ')}</span>}</th><td className="px-2 py-2"><div className="flex items-center gap-2"><label title={`Add or replace image for ${variant.title}`} className={`grid size-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-white text-gray-500 ${uploadingVariant ? 'cursor-wait opacity-50' : 'cursor-pointer hover:border-[#e88f70] hover:text-[#a94e32]'}`}>{pendingVariantImages[stableVariantKey(variant.options)] ? <Image src={pendingVariantImages[stableVariantKey(variant.options)]!.preview} alt={pendingVariantImages[stableVariantKey(variant.options)]!.alt} width={36} height={36} unoptimized className="size-full object-cover"/> : product?.id && variant.imageId ? <Image src={`/products/${product.id}/images/${variant.imageId}`} alt={variant.imageAlt ?? `${variant.title} variant`} width={36} height={36} unoptimized className="size-full object-cover"/> : <ImagePlus size={16}/>}<input type="file" aria-label={`Choose image for ${variant.title}`} accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploadingVariant} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) chooseVariantImage(variant, file); event.currentTarget.value = ''; }}/></label><input aria-label={`${variant.title} image alt text`} maxLength={160} value={variant.imageAlt ?? ''} onChange={(event) => setVariant(index, { imageAlt: event.target.value })} placeholder="Alt text" className="w-24 rounded-lg border border-gray-200 px-2 py-2 text-[10px] outline-none focus:border-[#e88f70]"/></div></td><td className="px-2 py-2"><input aria-label={`${variant.title} price`} className="w-24 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" type="number" min="0" step="0.01" value={variant.price} onChange={(event) => setVariant(index, { price: event.target.value })} required/></td><td className="px-2 py-2"><input aria-label={`${variant.title} compare-at price`} className="w-24 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" type="number" min="0" step="0.01" value={variant.compareAt} onChange={(event) => setVariant(index, { compareAt: event.target.value })}/></td><td className="px-2 py-2"><input aria-label={`${variant.title} cost per item`} className="w-20 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" type="number" min="0" step="0.01" value={variant.cost} onChange={(event) => setVariant(index, { cost: event.target.value })}/></td><td className="px-2 py-2"><input aria-label={`${variant.title} SKU`} className="w-28 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" value={variant.sku} onChange={(event) => setVariant(index, { sku: event.target.value })}/></td><td className="px-2 py-2"><input aria-label={`${variant.title} barcode`} className="w-28 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" value={variant.barcode} onChange={(event) => setVariant(index, { barcode: event.target.value })}/></td><td className="px-2 py-2"><input aria-label={`${variant.title} quantity`} className="w-20 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" type="number" min="0" value={variant.quantity} onChange={(event) => setVariant(index, { quantity: event.target.value })}/></td><td className="px-2 py-2"><input aria-label={`${variant.title} weight in grams`} className="w-20 rounded-lg border border-gray-200 px-2.5 py-2 text-xs outline-none focus:border-[#e88f70]" type="number" min="0" value={variant.weight} onChange={(event) => setVariant(index, { weight: event.target.value })}/></td><td className="px-2 py-2"><button type="button" onClick={() => setVariants((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} aria-label={`Remove ${variant.title}`} disabled={variants.length < 2} className="grid size-8 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={14}/></button></td></tr>)}</tbody></table></div>
            {variantOptions.length > 0 && <p className="text-[11px] leading-5 text-gray-500">To apply edited option names or values, select <strong>Generate variants</strong>. Existing variant prices, inventory, SKUs, and images are kept when their option combination still exists.</p>}
            {variantOptions.some((option) => option.name.trim().toLowerCase() === 'color') && variants.some((variant) => !variant.id) && <p className="rounded-lg bg-[#fff8f3] px-3 py-2 text-[11px] leading-5 text-[#76523f]">Save the product once to create variant records. Then add a product image for each color from this table.</p>}
          </div>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><div className="mb-3 flex items-center gap-2"><Search size={17} className="text-gray-500"/><h2 className="font-semibold">Search engine listing</h2></div><p className="mb-4 text-xs text-gray-500">Search engines use your product title and description. The preview updates as you edit them.</p><div className="rounded-lg border border-gray-200 p-4"><p className="truncate text-sm text-[#1a0dab]">{searchTitle}</p><p className="mt-1 truncate text-xs text-emerald-800">https://{searchUrl}</p><p className="mt-1 line-clamp-2 whitespace-pre-line text-xs text-gray-600">{searchDescription}</p></div></section>
      </div>
      <aside className="space-y-5"><section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold">Product availability</h2><label className={label}>Status<select className={input} name="status" defaultValue={product?.status ?? 'draft'}><option value="draft">Draft</option><option value="active">Active</option><option value="archived">Archived</option></select></label><p className="mt-2 text-xs text-gray-500">Active products can be shown on your published storefront.</p></section><section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold">Organization</h2><label className={label}>Product type<select className={input} name="productType" defaultValue={product?.product_type ?? 'physical'}><option value="physical">Physical</option><option value="digital">Digital</option></select></label><label className={label + ' mt-4'}>Vendor<input name="vendor" className={input} defaultValue={product?.vendor ?? ''} maxLength={120}/></label><label className={label + ' mt-4'}>Tags<input name="tags" className={input} defaultValue={(product?.tags ?? []).join(', ')} placeholder="summer, new"/><span className="mt-1 block text-xs text-gray-500">Separate tags with commas.</span></label></section><section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-2 font-semibold">URL handle</h2><p className="mb-2 text-xs text-gray-500">The last part of the product link.</p><div className="flex items-center rounded-lg border border-gray-300 px-3 text-sm text-gray-500"><span className="shrink-0">/products/</span><input name="handle" className="min-w-0 flex-1 py-2 text-gray-900 outline-none" value={handle} onChange={(e) => { setHandleTouched(true); setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')); }} required maxLength={120}/></div></section></aside>
    </div>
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
    {!preview && <p className="mt-2 text-center text-[11px] text-gray-400">Stored in your connected Google Cloud Storage bucket.</p>}
  </div>;
}
