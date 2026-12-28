<<<<<<< HEAD
'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { api } from '@/lib/api';
import { toCents } from '@/lib/format';
import { STORE_COOKIE, getContext, getIdentity } from '@/lib/session';
import { createSupabaseServer } from '@/lib/supabase/server';
import { isFashionLayout, type FashionLayout, type StorefrontAppearance } from '@/lib/hyperion';
import { createFashionThemeSections, type StorefrontSection } from '@/lib/storefront-sections';
import type { CatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { SETTINGS_SECTIONS, type StoreSettingsSection } from '@/lib/settings-sections';
import type { ManualPaymentMethod } from '@/lib/manual-payment-banks';

export async function createForumTopic(data: FormData) {
  const parsed = z.object({ title: z.string().trim().min(8).max(180), body: z.string().trim().min(20).max(12000), category: z.enum(['getting-started','storefront','products','orders','payments','themes','shipping','marketing','account','other']) }).safeParse({ title: data.get('title'), body: data.get('body'), category: data.get('category') });
  if (!parsed.success) redirect('/help-support?forumError=check_question');
  const { store } = await getContext();
  const result = await api<{ topic: { id: string } }>(`/stores/${store.id}/forum/topics`, { method: 'POST', body: parsed.data });
  if (!result.ok) redirect(`/help-support?forumError=${encodeURIComponent(result.error)}`);
  revalidatePath('/help-support'); redirect(`/help-support/forum/${result.data.topic.id}?posted=1`);
}

export async function replyToForumTopic(data: FormData) {
  const parsed = z.object({ topicId: z.string().uuid(), body: z.string().trim().min(2).max(6000) }).safeParse({ topicId: data.get('topicId'), body: data.get('body') });
  if (!parsed.success) redirect('/help-support?forumError=check_reply');
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/forum/topics/${parsed.data.topicId}/replies`, { method: 'POST', body: { body: parsed.data.body } });
  if (!result.ok) redirect(`/help-support/forum/${parsed.data.topicId}?forumError=${encodeURIComponent(result.error)}`);
  revalidatePath(`/help-support/forum/${parsed.data.topicId}`); redirect(`/help-support/forum/${parsed.data.topicId}?replied=1`);
}

export async function connectStorePayPal() {
  const { store } = await getContext();
  const result = await api<{ actionUrl: string }>(`/stores/${encodeURIComponent(store.id)}/paypal/connect`, { method: 'POST', body: {} });
  if (!result.ok || !/^https:\/\/(www\.)?(sandbox\.)?paypal\.com\//.test(result.data?.actionUrl ?? '')) {
    if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
    redirect(`/settings/payments?paypalError=${encodeURIComponent(result.ok ? 'invalid_onboarding_url' : result.error)}`);
  }
  redirect(result.data.actionUrl);
}

export async function setStorePayPalEnabled(data: FormData) {
  const { store } = await getContext();
  const enabled = String(data.get('enabled') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/paypal`, { method: 'PATCH', body: { enabled } });
  revalidatePath('/settings/payments');
  revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  redirect(`/settings/payments?${result.ok ? 'paypalSaved=1' : `paypalError=${encodeURIComponent(result.error)}`}`);
}

export async function setSnapPaymentsEnabled(data: FormData) {
  const enabled = z.enum(['true', 'false']).safeParse(data.get('enabled'));
  if (!enabled.success) redirect('/settings/payments?snapError=invalid_value');
  const { store } = await getContext();
  const current = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!current.ok) redirect(`/settings/payments?snapError=${encodeURIComponent(current.error)}`);
  const values = { ...current.data.values, payment_snap_enabled: enabled.data === 'true' };
  const saved = await api(`/stores/${encodeURIComponent(store.id)}/settings/payments`, { method: 'PUT', body: { values } });
  if (!saved.ok) redirect(`/settings/payments?snapError=${encodeURIComponent(saved.error)}`);
  revalidatePath('/settings/payments');
  revalidatePath('/payouts');
  revalidatePath('/dashboard');
  redirect('/settings/payments?snapSaved=1');
}

export async function connectStoreStripe() {
  const { store } = await getContext();
  const result = await api<{ actionUrl: string }>(`/stores/${encodeURIComponent(store.id)}/stripe/connect`, { method: 'POST', body: {} });
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  if (!result.ok || !/^https:\/\/connect\.stripe\.com\//.test(result.data?.actionUrl ?? '')) redirect(`/settings/payments?stripeError=${encodeURIComponent(result.ok ? 'invalid_onboarding_url' : result.error)}`);
  redirect(result.data.actionUrl);
}

export async function setStoreStripeEnabled(data: FormData) {
  const { store } = await getContext(); const enabled = String(data.get('enabled') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/stripe`, { method: 'PATCH', body: { enabled } });
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  revalidatePath('/settings/payments'); revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  redirect(`/settings/payments?${result.ok ? 'stripeSaved=1' : `stripeError=${encodeURIComponent(result.error)}`}`);
}

export async function saveManualPaymentMethods(methods: ManualPaymentMethod[]): Promise<{ ok: true } | { ok: false; error: string }> {
  const methodSchema = z.object({
    id: z.string().uuid(), kind: z.enum(['bank_transfer', 'custom']), bankCode: z.string().trim().min(1).max(80), name: z.string().trim().min(1).max(100),
    accountName: z.string().trim().max(120), accountNumber: z.string().trim().max(80), branch: z.string().trim().max(120), accountType: z.string().trim().max(60),
    routingCode: z.string().trim().max(80), instructions: z.string().trim().max(1000), enabled: z.boolean(),
  });
  const parsed = z.array(methodSchema).max(30).safeParse(methods);
  if (!parsed.success || parsed.data.some((method) => method.enabled && (method.kind === 'bank_transfer' ? (!method.accountName || !method.accountNumber) : (!method.instructions || !method.name)))) {
    return { ok: false, error: 'Complete the recipient and account details for each active bank transfer, or add instructions to each active custom method.' };
  }
  const { store } = await getContext();
  const current = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!current.ok) return { ok: false, error: 'Could not load the current payment settings. Refresh and try again.' };
  const saved = await api(`/stores/${encodeURIComponent(store.id)}/settings/payments`, { method: 'PUT', body: { values: { ...current.data.values, manualPaymentMethods: parsed.data } } });
  if (!saved.ok && saved.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  if (!saved.ok) return { ok: false, error: `Could not save the bank transfer methods (${saved.error}).` };
  revalidatePath('/settings/payments'); revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  return { ok: true };
}

export async function confirmManualPayment(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders?paymentError=invalid_order');
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/manual-payment`, { method: 'PATCH', body: {} });
  revalidatePath('/orders');
  redirect(`/orders?${result.ok ? 'manualPaymentConfirmed=1' : `paymentError=${encodeURIComponent(result.error)}`}`);
}

export async function fulfillOrder(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders');
  const items = [...data.entries()].flatMap(([key, value]) => {
    if (!key.startsWith('quantity:') || typeof value !== 'string') return [];
    const quantity = Number(value);
    return Number.isInteger(quantity) && quantity > 0 ? [{ orderItemId: key.slice('quantity:'.length), quantity }] : [];
  });
  const body = z.object({
    items: z.array(z.object({ orderItemId: z.string().uuid(), quantity: z.number().int().min(1).max(999) })).min(1).max(50),
    trackingCompany: z.string().trim().max(100).default(''), trackingNumber: z.string().trim().max(120).default(''), trackingUrl: z.string().trim().max(2000).default(''),
  }).safeParse({ items, trackingCompany: data.get('trackingCompany') ?? '', trackingNumber: data.get('trackingNumber') ?? '', trackingUrl: data.get('trackingUrl') ?? '' });
  if (!body.success) redirect(`/orders/${encodeURIComponent(orderId.data)}?fulfilmentError=invalid_request`);
  const { store } = await getContext();
  const result = await api<{ fulfilmentStatus: string }>(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/fulfill`, { method: 'POST', body: body.data });
  revalidatePath('/orders');
  revalidatePath(`/orders/${encodeURIComponent(orderId.data)}`);
  redirect(`/orders/${encodeURIComponent(orderId.data)}?${result.ok ? `fulfilled=${encodeURIComponent(result.data.fulfilmentStatus)}` : `fulfilmentError=${encodeURIComponent(result.error)}`}`);
}

export async function cancelManualOrder(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders');
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/cancel`, { method: 'POST', body: {} });
  revalidatePath('/orders');
  revalidatePath(`/orders/${encodeURIComponent(orderId.data)}`);
  redirect(`/orders/${encodeURIComponent(orderId.data)}?${result.ok ? 'cancelled=1' : `cancellationError=${encodeURIComponent(result.error)}`}`);
}

export async function retryFulfillmentEmail(data: FormData) {
  const parsed = z.object({ orderId: z.string().uuid(), fulfillmentId: z.string().uuid() }).safeParse({ orderId: data.get('orderId'), fulfillmentId: data.get('fulfillmentId') });
  if (!parsed.success) redirect('/orders');
  const { store } = await getContext();
  const result = await api<{ emailStatus: string; emailReason?: string | null }>(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(parsed.data.orderId)}/fulfillments/${encodeURIComponent(parsed.data.fulfillmentId)}/notify`, { method: 'POST', body: {} });
  revalidatePath(`/orders/${encodeURIComponent(parsed.data.orderId)}`);
  if (!result.ok) redirect(`/orders/${encodeURIComponent(parsed.data.orderId)}?emailError=${encodeURIComponent(result.error)}`);
  redirect(`/orders/${encodeURIComponent(parsed.data.orderId)}?emailStatus=${encodeURIComponent(result.data.emailStatus)}`);
}

export async function createDiscountCode(data: FormData) {
  const { store } = await getContext();
  const type = String(data.get('type') ?? 'percentage');
  const rawValue = Number(data.get('value'));
  const value = type === 'percentage' ? Math.round(rawValue * 100) : toCents(String(data.get('value') ?? ''));
  if (value === null || !Number.isSafeInteger(value) || value <= 0 || (type === 'percentage' && value > 10000)) redirect('/marketing/discounts?error=invalid_value');
  const limit = String(data.get('usageLimit') ?? '').trim();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/discount-codes`, { method: 'POST', body: {
    code: String(data.get('code') ?? '').trim(), type, value, currency: type === 'fixed' ? store.currency : null,
    minimumSubtotalCents: Math.max(0, toCents(String(data.get('minimumSubtotal') ?? '0')) ?? 0), usageLimit: limit ? Number(limit) : null,
    startsAt: String(data.get('startsAt') ?? '') ? new Date(`${String(data.get('startsAt'))}T00:00:00.000Z`).toISOString() : null,
    expiresAt: String(data.get('expiresAt') ?? '') ? new Date(Date.parse(`${String(data.get('expiresAt'))}T00:00:00.000Z`) + 86_400_000).toISOString() : null, active: data.get('active') === 'on',
  } });
  revalidatePath('/marketing/discounts');
  redirect(`/marketing/discounts?${result.ok ? 'saved=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export async function setDiscountCodeActive(data: FormData) {
  const { store } = await getContext(); const id = String(data.get('discountId') ?? ''); const active = String(data.get('active') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/discount-codes/${encodeURIComponent(id)}`, { method: 'PATCH', body: { active } });
  revalidatePath('/marketing/discounts');
  redirect(`/marketing/discounts?${result.ok ? 'saved=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
  productId?: string;
  description?: string;
  creditsUsed?: number;
  imageId?: string;
  imagePosition?: number;
  collectionId?: string;
  orderNumber?: number;
}

function fieldErrors(err: z.ZodError): FormState {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0])] = i.message;
  return { fieldErrors: out };
}

export async function createManualOrder(_: FormState, formData: FormData): Promise<FormState> {
  let items: unknown;
  try { items = JSON.parse(String(formData.get('items') ?? '[]')); } catch { return { error: 'Choose at least one product.' }; }
  const parsed = z.object({
    email: z.string().trim().email('Enter a valid email address').max(254).or(z.literal('')).optional(),
    firstName: z.string().trim().max(100).optional(),
    lastName: z.string().trim().max(100).optional(),
    phone: z.string().trim().max(40).optional(),
    paymentStatus: z.enum(['pending', 'paid']),
    items: z.array(z.object({ variantId: z.string().uuid(), quantity: z.coerce.number().int().min(1).max(999) })).min(1).max(50),
  }).safeParse({
    email: formData.get('email'), firstName: formData.get('firstName'), lastName: formData.get('lastName'), phone: formData.get('phone'),
    paymentStatus: formData.get('paymentStatus'), items,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the order details.' };
  const { store } = await getContext();
  const result = await api<{ order: { order_number: number } }>(`/stores/${store.id}/orders`, { method: 'POST', body: { ...parsed.data, email: parsed.data.email || null } });
  if (!result.ok) return { error: result.error === 'insufficient_inventory' ? 'There is not enough stock to create this paid order. Reduce the quantity or update inventory.' : result.error === 'invalid_order_products' ? 'One or more selected products are no longer available.' : `Could not create the order (${result.error}).` };
  revalidatePath('/orders'); revalidatePath('/customers'); revalidatePath('/dashboard');
  return { success: `Order #${result.data.order.order_number} created.`, orderNumber: result.data.order.order_number };
}

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  (await cookies()).delete(STORE_COOKIE);
  redirect('/login');
}

export async function switchStore(formData: FormData) {
  const { stores } = await getContext();
  const id = String(formData.get('storeId'));
  // Only accept stores the user actually belongs to.
  if (stores.some((s) => s.id === id)) {
    (await cookies()).set(STORE_COOKIE, id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  }
  redirect('/dashboard');
}

const storeSchema = z.object({
  name: z.string().trim().min(1, 'Enter a store name').max(120),
  currency: z.string().regex(/^[A-Za-z]{3}$/, 'Choose a currency').transform((value) => value.toUpperCase()),
  country: z.string().regex(/^[A-Za-z]{2}$/, 'Choose a country').transform((value) => value.toUpperCase()),
});

export async function createStore(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = storeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { user } = await getIdentity();
  const address = user.address ? { line1: user.address.line1 ?? '', line2: user.address.line2 ?? '', city: user.address.city ?? '', region: user.address.region ?? '', postal_code: user.address.postal_code ?? '', country_code: parsed.data.country } : null;
  const res = await api<{ id: string }>('/stores', { method: 'POST', body: { ...parsed.data, address } });
  if (!res.ok) {
    return { error: res.status === 409 ? 'A store with that name already exists. Try a different name.' : `Could not create the store (${res.error}).` };
  }
  (await cookies()).set(STORE_COOKIE, res.data.id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  redirect('/dashboard');
}

const productSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(255),
  price: z.string().refine((v) => toCents(v) !== null, 'Enter a valid price'),
  sku: z.string().max(100).optional(),
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative').default(0),
  status: z.enum(['draft', 'active']).default('draft'),
});

export async function createProduct(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { store } = await getContext();
  const { price, sku, ...rest } = parsed.data;
  const res = await api(`/stores/${store.id}/products`, {
    method: 'POST',
    body: { ...rest, priceCents: toCents(price), sku: sku || null },
  });
  if (!res.ok) return { error: res.status === 409 ? 'That SKU or product handle is already in use.' : `Could not save the product (${res.error}).` };
  revalidatePath('/products');
  revalidatePath('/dashboard');
  return { success: 'Product created.' };
}

const editorVariantSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(1).max(255), sku: z.string().max(100).nullable(), barcode: z.string().max(100).nullable(), priceCents: z.number().int().min(0), compareAtPriceCents: z.number().int().min(0).nullable(), costCents: z.number().int().min(0).nullable(), weightGrams: z.number().int().min(0).nullable(), options: z.record(z.string(), z.string()), quantity: z.number().int().min(0), imageAlt: z.string().max(160).optional(), position: z.number().int().min(0) });
export async function saveProductEditor(_: FormState, formData: FormData): Promise<FormState> {
  const idValue = String(formData.get('productId') ?? '');
  let variants: unknown;
  try { variants = JSON.parse(String(formData.get('variants') ?? '[]')); } catch { return { error: 'Variant information could not be read.' }; }
  const parsed = z.object({
    productId: z.string().uuid().optional(), title: z.string().trim().min(1).max(255), handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), description: z.string().max(20000), status: z.enum(['draft','active','archived']), productType: z.enum(['physical','digital']), vendor: z.string().max(120), tags: z.string().max(3000), variants: z.array(editorVariantSchema).min(1).max(100),
  }).safeParse({ productId: idValue || undefined, title: formData.get('title'), handle: formData.get('handle'), description: formData.get('description'), status: formData.get('status'), productType: formData.get('productType'), vendor: formData.get('vendor') ?? '', tags: formData.get('tags'), variants });
  if (!parsed.success) return { error: 'Check the product details and variant prices.' };
  const { store } = await getContext(); const firstVariant = parsed.data.variants[0]!; const existingSeo = (formData.get('seo') as string | null); let seo: Record<string,string> = { title: '', description: '' }; try { if (existingSeo) seo = JSON.parse(existingSeo) as Record<string,string>; } catch { return { error: 'Product search details could not be read.' }; } const body = { title: parsed.data.title, handle: parsed.data.handle, description: parsed.data.description, status: parsed.data.status, productType: parsed.data.productType, vendor: parsed.data.vendor || null, tags: parsed.data.tags.split(',').map((tag) => tag.trim()).filter(Boolean), seo, priceCents: firstVariant.priceCents, sku: firstVariant.sku, quantity: firstVariant.quantity };
  let productId = parsed.data.productId;
  const saved = await api<{ id: string }>(`/stores/${store.id}/products${productId ? `/${productId}` : ''}`, { method: productId ? 'PATCH' : 'POST', body });
  if (!saved.ok) return { error: `Could not save product (${saved.error}).` };
  productId = productId ?? saved.data.id;
  const sync = await api(`/stores/${store.id}/products/${productId}/variants`, { method: 'PUT', body: { variants: parsed.data.variants } });
  if (!sync.ok) return { error: `Product saved, but variants could not be saved (${sync.error}).` };
  revalidatePath('/products'); revalidatePath(`/shop/${store.slug}/products/${parsed.data.handle}`);
  return { success: 'Product saved.', productId };
}

export async function generateProductDescription(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ product: z.string().trim().min(2).max(500), details: z.string().max(5000), length: z.enum(['short','medium','long']), tone: z.enum(['professional','fun','creative','friendly','luxurious','persuasive']) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Add a product name and check your choices.' };
  const { store } = await getContext(); const res = await api<{ description: string; creditsUsed: number }>(`/stores/${store.id}/ai/product-description`, { method: 'POST', body: parsed.data });
  if (!res.ok) return { error: res.error === 'insufficient_credits' ? 'There are not enough plan credits for this description.' : res.error === 'ai_not_configured' ? 'Connect an AI provider in platform settings to generate descriptions.' : `Could not generate description (${res.error}).` };
  return { description: res.data.description, creditsUsed: res.data.creditsUsed };
}

export async function getProductDescriptionCredits() {
  const { store } = await getContext();
  const res = await api<{ available: boolean; reason: string | null; credits: number | null; availableCredits: number | null }>(`/stores/${store.id}/ai/product-description/credits`);
  return res.ok ? res.data : null;
}

export async function prepareProductAssetUpload(input: { productId?: string; variantId?: string; title: string; price: string; assetType: 'image' | 'video' | 'model'; fileName: string; contentType: string; sizeBytes: number; position?: number; alt?: string }) {
  const parsed = z.object({ productId: z.string().uuid().optional(), variantId: z.string().uuid().optional(), title: z.string().trim().max(255), price: z.string().max(32), assetType: z.enum(['image','video','model']), fileName: z.string().trim().min(1).max(180), contentType: z.string().max(120), sizeBytes: z.number().int().positive(), position: z.number().int().min(0).max(6).optional(), alt: z.string().max(160).optional().default('') }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: 'Choose a valid product media file.' };
  const { store } = await getContext(); let productId = parsed.data.productId;
  if (!productId) {
    const rawPrice = String(parsed.data.price || '0'); const priceCents = toCents(rawPrice);
    const base = (parsed.data.title || 'Untitled product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'untitled-product';
    const handle = `${base}-${crypto.randomUUID().slice(0, 8)}`;
    const created = await api<{ id: string }>(`/stores/${encodeURIComponent(store.id)}/products`, { method: 'POST', body: { title: parsed.data.title || 'Untitled product', handle, status: 'draft', description: '', productType: 'physical', tags: [], priceCents: priceCents ?? 0, quantity: 0 } });
    if (!created.ok) return { ok: false as const, error: `Could not prepare the product draft (${created.error}).` };
    productId = created.data.id;
  }
  const upload = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(productId)}/assets/upload-url`, { method: 'POST', body: { assetType: parsed.data.assetType, fileName: parsed.data.fileName, contentType: parsed.data.contentType, sizeBytes: parsed.data.sizeBytes, ...(parsed.data.position === undefined ? {} : { position: parsed.data.position }), ...(parsed.data.variantId ? { variantId: parsed.data.variantId } : {}), alt: parsed.data.alt } });
  if (!upload.ok) return { ok: false as const, error: upload.error === 'google_storage_not_configured' ? 'Google Cloud Storage is not configured on the API yet.' : upload.error === 'unsupported_image_file' ? 'Choose a PNG, JPEG or WebP image under 3 MB.' : upload.error === 'unsupported_video_file' ? 'Choose an MP4, MOV or WebM video under 500 MB.' : upload.error === 'unsupported_model_file' ? 'Choose a GLB 3D model under 100 MB.' : `Could not prepare the upload (${upload.error}).`, productId };
  return { ok: true as const, productId, ...upload.data };
}

export async function completeProductImageUpload(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product image upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; image: { id: string; position?: number; variantId?: string; alt: string } }>(`/stores/${store.id}/products/${parsed.data.productId}/assets/${parsed.data.assetId}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'invalid_image' ? 'The image could not be read. Try a valid PNG, JPEG or WebP file.' : `Could not verify the product image (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return { ok: true as const, ...result.data.image, position: result.data.image.position ?? -1 };
}

export async function completeProductAssetUpload(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product media upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; asset_type: 'video' | 'model'; file_name: string; content_type: string; size_bytes: number } }>(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(parsed.data.productId)}/assets/${encodeURIComponent(parsed.data.assetId)}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'uploaded_asset_validation_failed' ? 'The uploaded file did not pass verification. Try uploading it again.' : `Could not verify the uploaded file (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return result.data;
}

export async function removeProductAsset(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product media.' };
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(parsed.data.productId)}/assets/${encodeURIComponent(parsed.data.assetId)}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove product media (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return { ok: true as const };
}

export async function uploadProductVariantImage(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().safeParse(formData.get('productId')); const variantId = z.string().uuid().safeParse(formData.get('variantId'));
  if (!productId.success || !variantId.success) return { error: 'Save the product and variant before adding an image.' };
  const image = await imagePayload(formData); if (!image.ok) return { error: image.error };
  const { store } = await getContext(); const res = await api(`/stores/${store.id}/products/${productId.data}/variants/${variantId.data}/image`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: `Could not upload variant image (${res.error}).` };
  revalidatePath('/products'); return { success: 'Variant image saved.' };
}

export async function deleteProduct(formData: FormData) {
  const { store } = await getContext();
  const id = z.string().uuid().parse(formData.get('productId'));
  await api(`/stores/${store.id}/products/${id}`, { method: 'DELETE' });
  revalidatePath('/products');
}

export async function saveCollection(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().optional().safeParse(formData.get('collectionId') || undefined);
  let productIds: unknown;
  try { productIds = JSON.parse(String(formData.get('productIds') ?? '[]')); } catch { return { error: 'Selected products could not be read.' }; }
  const parsed = z.object({ title: z.string().trim().min(1).max(255), handle: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), description: z.string().max(20000), status: z.enum(['draft','active']), productIds: z.array(z.string().uuid()).max(500) }).safeParse({ title: formData.get('title'), handle: formData.get('handle'), description: formData.get('description') ?? '', status: formData.get('status'), productIds });
  if (!productId.success || !parsed.success) return { error: 'Check the collection details and selected products.' };
  const { store } = await getContext(); const body = parsed.data;
  const result = await api<{ id: string }>(`/stores/${store.id}/collections${productId.data ? `/${productId.data}` : ''}`, { method: productId.data ? 'PATCH' : 'POST', body });
  if (!result.ok) return { error: result.error === 'conflict' ? 'A collection already uses that URL.' : `Could not save collection (${result.error}).` };
  revalidatePath('/collections'); revalidatePath('/shop');
  return { success: 'Collection saved.', collectionId: productId.data ?? result.data.id };
}

export async function deleteCollection(formData: FormData) {
  const id = z.string().uuid().parse(formData.get('collectionId')); const { store } = await getContext();
  const result = await api(`/stores/${store.id}/collections/${id}`, { method: 'DELETE' });
  revalidatePath('/collections');
  redirect(`/collections?${result.ok ? 'deleted=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export async function uploadProductImage(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const position = z.coerce.number().int().min(0).max(6).default(0).safeParse(formData.get('position') ?? 0);
  if (!position.success) return { error: 'Choose one of the seven image positions.' };
  let productId = z.string().uuid().safeParse(formData.get('productId'));
  const { store } = await getContext();
  if (!productId.success && formData.get('productId')) return { error: 'Invalid product.' };
  if (!productId.success) {
    const title = z.string().trim().max(255).safeParse(formData.get('title'));
    const rawPrice = String(formData.get('price') ?? '0');
    const priceCents = toCents(rawPrice);
    const base = (title.success && title.data ? title.data : 'Untitled product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'untitled-product';
    const handle = `${base}-${crypto.randomUUID().slice(0, 8)}`;
    const created = await api<{ id: string }>(`/stores/${store.id}/products`, { method: 'POST', body: { title: title.success && title.data ? title.data : 'Untitled product', handle, status: 'draft', description: '', productType: 'physical', tags: [], priceCents: priceCents ?? 0, quantity: 0 } });
    if (!created.ok) return { error: `Could not prepare the product draft for images (${created.error}).` };
    productId = { success: true, data: created.data.id };
  }
  const res = await api<{ id: string }>(`/stores/${store.id}/products/${productId.data}/image?position=${position.data}`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the image (${res.error}).` };
  revalidatePath('/products');
  revalidatePath(`/products/${productId.data}`);
  return { success: 'Product image saved. Continue editing and save the product when ready.', productId: productId.data, imageId: res.data.id, imagePosition: position.data };
}

export async function reorderProductImages(productId: string, slots: (string | null)[]) {
  const parsed = z.object({ productId: z.string().uuid(), slots: z.array(z.string().uuid().nullable()).length(7) }).safeParse({ productId, slots });
  if (!parsed.success || new Set(parsed.data.slots.filter(Boolean)).size !== parsed.data.slots.filter(Boolean).length) return { ok: false as const, error: 'Invalid image order.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/products/${parsed.data.productId}/images/order`, { method: 'PUT', body: { slots: parsed.data.slots } });
  if (!result.ok) return { ok: false as const, error: `Could not reorder images (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${productId}`);
  return { ok: true as const };
}

export async function deleteProductGalleryImage(productId: string, imageId: string) {
  const parsed = z.object({ productId: z.string().uuid(), imageId: z.string().uuid() }).safeParse({ productId, imageId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid image.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/products/${productId}/images/${imageId}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove the image (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${productId}`);
  return { ok: true as const };
}

export async function removeProductImage(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().safeParse(formData.get('productId'));
  if (!productId.success) return { error: 'Invalid product.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/products/${productId.data}/image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the image (${res.error}).` };
  revalidatePath('/products');
  return { success: 'Product image removed.' };
}

const customerSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
  acceptsMarketing: z.string().optional(),
});

export async function createCustomer(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = customerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { store } = await getContext();
  const { acceptsMarketing, firstName, lastName, email, phone } = parsed.data;
  const res = await api(`/stores/${store.id}/customers`, {
    method: 'POST',
    body: { email, firstName: firstName || null, lastName: lastName || null, phone: phone || null, acceptsMarketing: acceptsMarketing === 'on' },
  });
  if (!res.ok) return { error: res.status === 409 ? 'A customer with that email already exists.' : `Could not save the customer (${res.error}).` };
  revalidatePath('/customers');
  return { success: 'Customer added.' };
}

export async function saveSettings(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({ name:z.string().trim().min(1).max(120), timezone:z.string().trim().min(1).max(100), locale:z.string().trim().min(2).max(35), country:z.string().regex(/^[A-Za-z]{2}$/).transform(value=>value.toUpperCase()), currency:z.string().regex(/^[A-Za-z]{3}$/).transform(value=>value.toUpperCase()) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Check the store name, country, currency, timezone and language format.' };
  const res = await api(`/stores/${store.id}/settings`, { method: 'PATCH', body: parsed.data });
  if (!res.ok) return { error: `Could not save settings (${res.error}). Check the store details.` };
  revalidatePath('/settings');
  revalidatePath('/dashboard');
  return { success: 'Settings saved.' };
}

export async function saveStoreSettings(_: FormState, formData: FormData): Promise<FormState> {
  const section = z.string().safeParse(formData.get('section'));
  if (!section.success || !Object.hasOwn(SETTINGS_SECTIONS, section.data)) return { error: 'Choose a valid settings section.' };
  const sectionKey = section.data as StoreSettingsSection;
  const definition = SETTINGS_SECTIONS[sectionKey];
  if (!definition) return { error: 'Choose a valid settings section.' };
  const fields = definition.groups.flatMap((group) => group.fields);
  const values: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = formData.getAll(field.key).at(-1);
    values[field.key] = field.type === 'checkbox' ? raw === 'true' : typeof raw === 'string' ? raw.trim() : '';
  }
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/settings/${sectionKey}`, { method: 'PUT', body: { values } });
  if (!res.ok) return { error: `Could not save ${definition.title.toLowerCase()} settings (${res.error}).` };
  revalidatePath(`/settings/${sectionKey}`);
  revalidatePath('/settings');
  return { success: 'Settings saved.' };
}

function locationPayload(formData: FormData) {
  return z.object({
    name: z.string().trim().min(1).max(120),
    line1: z.string().max(200), line2: z.string().max(200), city: z.string().max(120),
    region: z.string().max(120), postalCode: z.string().max(32), countryCode: z.string().length(2),
    isDefault: z.boolean(), active: z.boolean(),
  }).safeParse({
    name: formData.get('name'), line1: formData.get('line1'), line2: formData.get('line2'),
    city: formData.get('city'), region: formData.get('region'), postalCode: formData.get('postalCode'),
    countryCode: formData.get('countryCode'), isDefault: formData.get('isDefault') === 'on', active: formData.get('active') === 'on',
  });
}

export async function createLocation(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = locationPayload(formData);
  if (!parsed.success) return { error: 'Enter a location name and a two-letter country code.' };
  const { name, isDefault, active, ...fields } = parsed.data;
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/locations`, { method: 'POST', body: {
    name, isDefault, active, address: { line1: fields.line1, line2: fields.line2, city: fields.city, region: fields.region, postalCode: fields.postalCode, countryCode: fields.countryCode },
  } });
  if (!res.ok) return { error: `Could not create location (${res.error}).` };
  revalidatePath('/settings/locations');
  revalidatePath('/settings/shipping');
  return { success: 'Location added.' };
}

export async function saveLocation(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().safeParse(formData.get('locationId'));
  const parsed = locationPayload(formData);
  if (!id.success || !parsed.success) return { error: 'Check the location name and country code.' };
  const { name, isDefault, active, ...fields } = parsed.data;
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/locations/${id.data}`, { method: 'PUT', body: {
    name, isDefault, active, address: { line1: fields.line1, line2: fields.line2, city: fields.city, region: fields.region, postalCode: fields.postalCode, countryCode: fields.countryCode },
  } });
  if (!res.ok) return { error: `Could not save location (${res.error}).` };
  revalidatePath('/settings/locations');
  revalidatePath('/settings/shipping');
  return { success: 'Location saved.' };
}

export async function saveContactSettings(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const value = (name: string) => {
    const field = formData.get(name);
    return typeof field === 'string' ? field.trim() || null : null;
  };
  const res = await api(`/stores/${store.id}/settings/contact`, {
    method: 'PUT',
    body: { email: value('email'), phone: value('phone'), address: value('address'), showOnStorefront: formData.get('showOnStorefront') === 'on' },
  });
  if (!res.ok) return { error: `Could not save contact details (${res.error}). Check the email and field lengths.` };
  revalidatePath('/settings');
  return { success: 'Contact details saved.' };
}

export async function savePolicy(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('policyId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid policy.' };
  const res = await api(`/stores/${store.id}/policies${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: {
      title: formData.get('title'),
      body: formData.get('body'),
      ...(!id && { kind: formData.get('kind'), handle: formData.get('handle') }),
    },
  });
  if (!res.ok) return { error: res.status === 409
    ? 'That policy or URL already exists.'
    : `Could not save policy (${res.error}). Check the title, URL and content.` };
  revalidatePath('/settings/policies');
  return { success: 'Draft saved. Publish the saved draft to make it visible.' };
}

export async function changePolicy(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({
    policyId: z.string().uuid(),
    operation: z.enum(['publish', 'unpublish', 'delete']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid policy operation.' };
  const { policyId, operation } = parsed.data;
  const res = await api(`/stores/${store.id}/policies/${policyId}${operation === 'delete' ? '' : `/${operation}`}`, {
    method: operation === 'delete' ? 'DELETE' : 'POST',
  });
  if (!res.ok) return { error: res.error === 'incomplete_policy'
    ? 'Add policy text and replace every template placeholder before publishing.'
    : `Could not ${operation} policy (${res.error}).` };
  revalidatePath('/settings/policies');
  return { success: operation === 'delete' ? 'Policy deleted.' : operation === 'publish' ? 'Saved draft published.' : 'Policy unpublished.' };
}

export async function installPlatformApp(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), permissions:z.string(), permissionApproval:z.literal('on') }).safeParse({slug:formData.get('slug'),permissions:formData.get('permissions'),permissionApproval:formData.get('permissionApproval')});
  if (!parsed.success) return {error:'Choose a valid application and review its requested permissions.'};
  let permissions: string[];
  try { const value:unknown=JSON.parse(parsed.data.permissions); if (!Array.isArray(value)||value.some((entry)=>typeof entry!=='string')) return {error:'Application permissions are invalid.'}; permissions=value; }
  catch { return {error:'Application permissions are invalid.'}; }
  const {store}=await getContext();
  const result=await api(`/stores/${store.id}/apps/${encodeURIComponent(parsed.data.slug)}/install`,{method:'POST',body:{permissions,permissionApproval:true}});
  if (!result.ok) return {error:result.status===409?'This app is already installed.':result.status===402?'This app requires a paid plan before it can be installed.':`Could not install this app (${result.error}).`};
  revalidatePath('/apps'); revalidatePath('/apps/installed'); revalidatePath(`/apps/${parsed.data.slug}`);
  return {success:'App installed. Open its workspace to configure it.'};
}

export async function saveAppSettings(_: FormState, formData: FormData): Promise<FormState> {
  const parsed=z.object({slug:z.string(),installationId:z.string().uuid()}).safeParse({slug:formData.get('slug'),installationId:formData.get('installationId')});
  if(!parsed.success)return{error:'Invalid application installation.'};
  const values=(key:string)=>formData.get(key)==='on';
  const text=(key:string)=>String(formData.get(key)??'').trim();
  const number=(key:string,fallback=0)=>{const value=Number(formData.get(key));return Number.isFinite(value)?value:fallback;};
  const settingsBySlug:Record<string,Record<string,unknown>>=({
    'snap-reviews':{moderation:values('moderation'),verifiedPurchaseOnly:values('verifiedPurchaseOnly'),requestDelayDays:number('requestDelayDays',7)},
    wishlist:{wishlistEnabled:values('wishlistEnabled'),guestListsEnabled:values('guestListsEnabled')},
    'product-bundles':{bundlesEnabled:values('bundlesEnabled'),placement:text('placement')},
    'upsell-cross-sell':{offersEnabled:values('offersEnabled'),placement:text('placement')},
    'back-in-stock':{alertsEnabled:values('alertsEnabled'),requireEmailConsent:values('requireEmailConsent')},
    'snap-email-marketing':{providerStatus:'not_connected',consentRequired:true},
    'whatsapp-notifications':{providerStatus:'not_connected',optInRequired:true},
    'snap-order-tracking':{trackingPageEnabled:values('trackingPageEnabled')},
    'loyalty-rewards':{pointsPerCurrencyUnit:number('pointsPerCurrencyUnit',1),redemptionEnabled:values('redemptionEnabled'),pointsPerReward:number('pointsPerReward',100)},
    'snap-seo':{defaultTitleSuffix:text('defaultTitleSuffix'),autoGenerateDescriptions:values('autoGenerateDescriptions')},
    'snap-image-optimizer':{outputFormat:text('outputFormat'),quality:number('quality',82),autoOptimizeUploads:values('autoOptimizeUploads')},
    'returns-exchanges':{returnWindowDays:number('returnWindowDays',30),requireApproval:values('requireApproval'),exchangesEnabled:values('exchangesEnabled')},
  });
  const settings=settingsBySlug[parsed.data.slug];
  if(!settings)return{error:'Settings are not available for this application.'};
  const {store}=await getContext();
  const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/settings`,{method:'PUT',body:{settings}});
  if(!result.ok)return{error:`Could not save application settings (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');
  return{success:'Application settings saved.'};
}

export async function createAppRecord(_: FormState, formData: FormData): Promise<FormState> {
  const parsed=z.object({slug:z.string(),installationId:z.string().uuid(),recordType:z.string().min(1).max(60),title:z.string().trim().min(1).max(180),status:z.string().min(1).max(60)}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Check the application record details and try again.'};
  const value=(key:string)=>String(formData.get(key)??'').trim();
  const numeric=(key:string)=>{const raw=value(key);return raw===''?null:Number(raw);};
  const orderNumber=value('orderNumber')||parsed.data.title;
  const common:Record<string,Record<string,unknown>>={
    'snap-reviews':{productId:value('productId'),customerEmail:value('customerEmail'),rating:numeric('rating'),review:value('review')},
    wishlist:{product:value('product'),customerEmail:value('customerEmail'),valueCents:numeric('valueCents')},
    'product-bundles':{products:value('products').split(',').map((product)=>product.trim()).filter(Boolean),priceCents:numeric('priceCents'),compareAtCents:numeric('compareAtCents')},
    'upsell-cross-sell':{product:value('product'),placement:value('placement'),discountPercent:numeric('discountPercent')},
    'back-in-stock':{product:parsed.data.title,customerEmail:value('customerEmail'),consent:formData.get('consent')==='on'},
    'snap-email-marketing':{subject:value('subject'),segment:value('segment'),content:value('content')},
    'whatsapp-notifications':{templateCategory:value('templateCategory'),message:value('message'),providerTemplateName:value('providerTemplateName')||null},
    'snap-order-tracking':{orderNumber,carrier:value('carrier'),trackingNumber:value('trackingNumber')},
    'loyalty-rewards':{points:numeric('points'),reward:value('reward'),customerEmail:value('customerEmail')},
    'snap-seo':{path:value('path'),seoTitle:value('seoTitle'),metaDescription:value('metaDescription'),redirectTo:value('redirectTo')},
    'snap-image-optimizer':{imageUrl:value('imageUrl'),originalBytes:numeric('originalBytes')},
    'returns-exchanges':{orderNumber,reason:value('reason'),resolution:value('resolution')},
  };
  const data=common[parsed.data.slug];if(!data)return{error:'This application does not support that operation.'};
  const {store}=await getContext();
  const title=['snap-order-tracking','returns-exchanges'].includes(parsed.data.slug)?`Order #${orderNumber}`:parsed.data.title;
  const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/records`,{method:'POST',body:{recordType:parsed.data.recordType,title,status:parsed.data.status,data}});
  if(!result.ok)return{error:`Could not save the application record (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');
  return{success:'Saved to the application workspace.'};
}

export async function optimizeAppImage(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({imageId:z.string().uuid()}).safeParse({imageId:formData.get('imageId')});if(!parsed.success)return{error:'Choose a valid product image.'};
  const {store}=await getContext();const result=await api<{bytesSaved:number}>(`/stores/${store.id}/apps/snap-image-optimizer/images/${parsed.data.imageId}/optimize`,{method:'POST',body:{}});
  if(!result.ok)return{error:result.error==='image_optimizer_not_active'?'Configure and activate Snap Image Optimizer first.':`Image optimization failed (${result.error}).`};
  revalidatePath('/apps/snap-image-optimizer/settings');revalidatePath('/apps/snap-image-optimizer');revalidatePath('/products');
  return{success:`Image optimized. ${result.data.bytesSaved.toLocaleString()} bytes saved.`};
}

export async function saveSeoMetadata(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({productId:z.string().uuid(),title:z.string().trim().max(70),description:z.string().trim().max(320),noIndex:z.enum(['on','off']).transform((value)=>value==='on')}).safeParse({productId:formData.get('productId'),title:formData.get('title'),description:formData.get('description'),noIndex:formData.get('noIndex')==='on'?'on':'off'});
  if(!parsed.success)return{error:'Enter a search title up to 70 characters and a description up to 320 characters.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/snap-seo/products/${parsed.data.productId}/metadata`,{method:'PUT',body:{title:parsed.data.title,description:parsed.data.description,noIndex:parsed.data.noIndex}});
  if(!result.ok)return{error:`Could not save product metadata (${result.error}).`};
  revalidatePath('/apps/snap-seo/settings');revalidatePath('/products');revalidatePath(`/shop/${encodeURIComponent(store.slug)}`);
  return{success:'Product metadata saved and included in its storefront page metadata.'};
}

export async function updateAppRecordStatus(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({slug:z.string(),recordId:z.string().uuid(),status:z.string().min(1).max(60)}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid record update.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/records/${parsed.data.recordId}`,{method:'PATCH',body:{status:parsed.data.status}});
  if(!result.ok)return{error:`Could not update record (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);return{success:'Record status updated.'};
}

export async function setInstalledAppStatus(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({installationId:z.string().uuid(),slug:z.string(),status:z.enum(['installed','paused'])}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid app status change.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/status`,{method:'POST',body:{status:parsed.data.status}});
  if(!result.ok)return{error:`Could not update app status (${result.error}).`};
  revalidatePath('/apps/installed');revalidatePath(`/apps/${parsed.data.slug}/settings`);return{success:parsed.data.status==='paused'?'App paused.':'App resumed.'};
}

export async function uninstallPlatformApp(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({installationId:z.string().uuid(),slug:z.string()}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid app installation.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}`,{method:'DELETE'});
  if(!result.ok)return{error:`Could not uninstall app (${result.error}).`};
  revalidatePath('/apps');revalidatePath('/apps/installed');revalidatePath(`/apps/${parsed.data.slug}`);return{success:'App uninstalled.'};
}

export async function saveAppIntegration(_:FormState,formData:FormData):Promise<FormState>{
  const slug=String(formData.get('slug')??'');const {store}=await getContext();let body:Record<string,string>;
  if(slug==='snap-email-marketing'){
    const parsed=z.object({apiKey:z.string().trim().min(8).max(500),fromEmail:z.string().email().max(254),fromName:z.string().trim().min(1).max(120)}).safeParse({apiKey:formData.get('apiKey'),fromEmail:formData.get('fromEmail'),fromName:formData.get('fromName')});if(!parsed.success)return{error:'Enter a valid Resend API key, sender email and sender name.'};body=parsed.data;
  }else if(slug==='whatsapp-notifications'){
    const parsed=z.object({accessToken:z.string().trim().min(20).max(4000),phoneNumberId:z.string().trim().regex(/^\d{5,30}$/),graphVersion:z.string().regex(/^v\d+\.0$/)}).safeParse({accessToken:formData.get('accessToken'),phoneNumberId:formData.get('phoneNumberId'),graphVersion:formData.get('graphVersion')||'v26.0'});if(!parsed.success)return{error:'Enter a valid WhatsApp Cloud API token and phone number ID.'};body=parsed.data;
  }else if(slug==='snap-order-tracking'){
    const parsed=z.object({apiKey:z.string().trim().min(12).max(500)}).safeParse({apiKey:formData.get('apiKey')});if(!parsed.success)return{error:'Enter a valid AfterShip Tracking API key.'};body=parsed.data;
  }else return{error:'This application has no external provider connection.'};
  const result=await api<{integration:{status:string}}>(`/stores/${store.id}/apps/${slug}/integration`,{method:'PUT',body});if(!result.ok)return{error:result.status===422?'The provider could not verify these credentials. Check the key, permissions and sender setup.':`Could not connect provider (${result.error}).`};
  revalidatePath(`/apps/${slug}/settings`);revalidatePath('/apps/installed');return{success:'Provider verified and connected. The app is ready to use.'};
}

export async function disconnectAppIntegration(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({slug:z.enum(['snap-email-marketing','whatsapp-notifications','snap-order-tracking'])}).safeParse({slug:formData.get('slug')});if(!parsed.success)return{error:'Invalid provider connection.'};const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/${parsed.data.slug}/integration`,{method:'DELETE'});if(!result.ok)return{error:`Could not disconnect provider (${result.error}).`};revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');return{success:'Provider credentials removed.'};
}

export async function sendAppCampaign(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({recordId:z.string().uuid(),slug:z.literal('snap-email-marketing')}).safeParse({recordId:formData.get('recordId'),slug:formData.get('slug')});if(!parsed.success)return{error:'Choose a valid campaign.'};const {store}=await getContext();const result=await api<{sent:number;status:string;failed?:number}>(`/stores/${store.id}/apps/email/campaigns/${parsed.data.recordId}/send`,{method:'POST',body:{}});if(!result.ok)return{error:result.error==='no_opted_in_email_recipients'?'No customers have opted in to email marketing yet.':`Campaign send failed (${result.error}).`};revalidatePath('/apps/snap-email-marketing/settings');return result.data.status==='sent'?{success:`Campaign accepted by Resend for ${result.data.sent} opted-in customers.`}:{error:`Resend accepted ${result.data.sent} messages and reported ${result.data.failed??0} failures. Review campaign status before retrying.`};
}

export async function sendWhatsAppTemplate(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({to:z.string().trim(),templateName:z.string().trim(),language:z.string().trim(),parameters:z.string(),consentConfirmed:z.literal('on')}).safeParse({to:formData.get('to'),templateName:formData.get('templateName'),language:formData.get('language'),parameters:formData.get('parameters')??'',consentConfirmed:formData.get('consentConfirmed')});if(!parsed.success)return{error:'Enter the recipient, approved template and confirm the customer opted in.'};const {store}=await getContext();const params=parsed.data.parameters.split('|').map((v)=>v.trim()).filter(Boolean);const result=await api<{status:string}>(`/stores/${store.id}/apps/whatsapp/messages`,{method:'POST',body:{to:parsed.data.to,templateName:parsed.data.templateName,language:parsed.data.language||'en_US',parameters:params,consentConfirmed:true}});if(!result.ok)return{error:`WhatsApp send failed (${result.error}).`};revalidatePath('/apps/whatsapp-notifications/settings');return{success:'WhatsApp accepted the approved template message.'};
}

export async function syncAfterShipTracking(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({recordId:z.string().uuid()}).safeParse({recordId:formData.get('recordId')});if(!parsed.success)return{error:'Choose a valid shipment.'};const {store}=await getContext();const result=await api<{status:string;tag:string;checkpointCount:number}>(`/stores/${store.id}/apps/order-tracking/records/${parsed.data.recordId}/sync`,{method:'POST',body:{}});if(!result.ok)return{error:`Could not sync shipment (${result.error}).`};revalidatePath('/apps/snap-order-tracking/settings');return{success:`Tracking updated: ${result.data.tag} (${result.data.checkpointCount} checkpoints).`};
}

export async function unsubscribeCampaignEmail(_:FormState,formData:FormData):Promise<FormState>{
  const token=z.string().min(20).max(2048).safeParse(formData.get('token'));if(!token.success)return{error:'This unsubscribe link is invalid.'};try{const response=await fetch(`${process.env.NEXT_PUBLIC_API_URL??'http://localhost:4000'}/v1/public/apps/email/unsubscribe`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token.data}),cache:'no-store'});if(!response.ok)return{error:'We could not update your email preferences. Please try again.'};return{success:'You have been unsubscribed from these marketing emails.'};}catch{return{error:'The unsubscribe service is temporarily unavailable.'};}
}

export async function setPolicyFooterVisibility(policyId: string, visible: boolean): Promise<{ ok: boolean; error?: string }> {
  const id = z.string().uuid().safeParse(policyId);
  if (!id.success) return { ok: false, error: 'Invalid policy.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/policies/${id.data}/footer-visibility`, { method: 'PATCH', body: { visible } });
  if (!res.ok) return { ok: false, error: `Could not update policy visibility (${res.error}).` };
  revalidatePath('/online-store/editor');
  revalidatePath('/settings/policies');
  return { ok: true };
}

export async function createSnapbotConversation(): Promise<{ ok: true; id: string; title: string } | { ok: false; error: string }> {
  const { store } = await getContext();
  const result = await api<{ id: string; title: string }>(`/stores/${store.id}/snapbot/conversations`, { method: 'POST', body: {} });
  return result.ok ? { ok: true, ...result.data } : { ok: false, error: result.error };
}

export async function getSnapbotMessages(conversationId: string): Promise<{ ok: true; items: { id: string; role: 'user' | 'assistant'; content: string; created_at: string }[] } | { ok: false; error: string }> {
  const id = z.string().uuid().safeParse(conversationId);
  if (!id.success) return { ok: false, error: 'Invalid conversation.' };
  const { store } = await getContext();
  const result = await api<{ items: { id: string; role: 'user' | 'assistant'; content: string; created_at: string }[] }>(`/stores/${store.id}/snapbot/conversations/${id.data}/messages`);
  return result.ok ? { ok: true, items: result.data.items } : { ok: false, error: result.error };
}

export async function sendSnapbotMessage(conversationId: string, content: string): Promise<{ ok: true; message: { id: string; role: 'assistant'; content: string; created_at: string }; creditsUsed: number } | { ok: false; error: string }> {
  const parsed = z.object({ conversationId: z.string().uuid(), content: z.string().trim().min(1).max(12000) }).safeParse({ conversationId, content });
  if (!parsed.success) return { ok: false, error: 'Enter a message before sending.' };
  const { store } = await getContext();
  const result = await api<{ message: { id: string; role: 'assistant'; content: string; created_at: string }; creditsUsed: number }>(`/stores/${store.id}/snapbot/conversations/${parsed.data.conversationId}/messages`, { method: 'POST', body: { content: parsed.data.content } });
  return result.ok ? { ok: true, ...result.data } : { ok: false, error: result.error };
}

export async function createRole(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/roles`, {
    method: 'POST', body: { name: formData.get('name'), permissions: formData.getAll('permissions') },
  });
  if (!res.ok) return { error: `Could not create role (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: 'Role created.' };
}

export async function inviteStaff(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const origin = process.env.NEXT_PUBLIC_WEB_URL;
  if (!origin) return { error: 'Invitation links are temporarily unavailable. Please try again later.' };
  const res = await api<{ token: string }>(`/stores/${store.id}/invitations`, {
    method: 'POST', body: { email: formData.get('email'), roleId: formData.get('roleId') },
  });
  if (!res.ok) return { error: `Could not create invitation (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: `Copy this private link and send it to the invited person: ${origin.replace(/\/$/, '')}/invite/${res.data.token}` };
}

export async function revokeInvitation(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('invitationId'));
  if (!id.success) return { error: 'Invalid invitation.' };
  const res = await api(`/stores/${store.id}/invitations/${id.data}/revoke`, { method: 'POST' });
  if (!res.ok) return { error: `Could not revoke invitation (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: 'Invitation revoked.' };
}

export async function acceptInvitation(_: FormState, formData: FormData): Promise<FormState> {
  const res = await api<{ storeId: string }>('/invitations/accept', { method: 'POST', body: { token: formData.get('token') } });
  if (!res.ok) return { error: `Unable to accept invitation (${res.error}). Sign in with the verified email address that was invited.` };
  (await cookies()).set(STORE_COOKIE, res.data.storeId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  redirect('/dashboard');
}

export async function addDomain(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/domains`, { method: 'POST', body: { hostname: formData.get('hostname') } });
  if (!res.ok) return { error: `Could not add domain (${res.error}).` };
  revalidatePath('/settings/domains');
  return { success: 'Domain added. Add its DNS verification record below.' };
}

export async function verifyDomain(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('domainId'));
  if (!id.success) return { error: 'Invalid domain.' };
  const res = await api(`/stores/${store.id}/domains/${id.data}/verify`, { method: 'POST' });
  if (!res.ok) return { error: `Ownership verification failed (${res.error}). Check the TXT record and try again.` };
  revalidatePath('/settings/domains');
  return { success: 'Domain ownership verified. Hosting and TLS are not provisioned.' };
}

const shippingZoneSchema = z.object({ id: z.string().uuid().optional(), name: z.string().trim().min(1).max(120), countryCodes: z.string().trim(), regions: z.string().trim(), active: z.boolean() });
const optionalPrice = z.string().refine((v) => !v || toCents(v) !== null, 'Enter a valid amount');
const optionalInteger = z.preprocess((v) => v === '' ? null : v, z.coerce.number().int().min(0).nullable());
const rateSchema = z.object({ zoneId: z.string().uuid(), name: z.string().trim().min(1).max(120), rateType: z.enum(['flat', 'free', 'price', 'weight']), price: z.string().refine((v) => toCents(v) !== null, 'Enter a valid amount'), minOrder: optionalPrice, maxOrder: optionalPrice, minWeight: optionalInteger, maxWeight: optionalInteger, deliveryEstimate: z.string().max(200), active: z.boolean() });

export async function saveShippingZone(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = shippingZoneSchema.safeParse({ id: formData.get('id') || undefined, name: formData.get('name'), countryCodes: formData.get('countryCodes'), regions: formData.get('regions'), active: formData.get('active') === 'on' });
  if (!parsed.success) return { error: 'Enter a zone name and comma-separated country codes.' };
  const { store } = await getContext();
  const { id, ...v } = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/zones${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body: { name: v.name, countryCodes: v.countryCodes ? v.countryCodes.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) : [], regions: v.regions ? v.regions.split(',').map((s) => s.trim()).filter(Boolean) : [], active: v.active } });
  if (!res.ok) return { error: res.status === 409 ? 'An active zone already covers one of those countries.' : `Could not save shipping zone (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Shipping zone saved.' };
}

export async function deleteShippingRecord(formData: FormData) {
  const kind = z.enum(['zones', 'rates', 'packages']).parse(formData.get('kind'));
  const id = z.string().uuid().parse(formData.get('id'));
  const { store } = await getContext();
  await api(`/stores/${store.id}/shipping/${kind}/${id}`, { method: 'DELETE' });
  revalidatePath('/settings/shipping');
}

export async function saveShippingRate(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = rateSchema.safeParse({ zoneId: formData.get('zoneId'), name: formData.get('name'), rateType: formData.get('rateType'), price: formData.get('price'), minOrder: formData.get('minOrder') ?? '', maxOrder: formData.get('maxOrder') ?? '', minWeight: formData.get('minWeight') ?? '', maxWeight: formData.get('maxWeight') ?? '', deliveryEstimate: formData.get('deliveryEstimate'), active: formData.get('active') === 'on' });
  if (!parsed.success) return { error: 'Check the rate details and amount.' };
  const { store } = await getContext(); const v = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/zones/${v.zoneId}/rates`, { method: 'POST', body: { name: v.name, rateType: v.rateType, priceCents: v.rateType === 'free' ? 0 : toCents(v.price), minOrderCents: v.minOrder ? toCents(v.minOrder) : null, maxOrderCents: v.maxOrder ? toCents(v.maxOrder) : null, minWeightGrams: v.minWeight, maxWeightGrams: v.maxWeight, deliveryEstimate: v.deliveryEstimate, active: v.active } });
  if (!res.ok) return { error: `Could not save rate (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Shipping rate added.' };
}

export async function createShippingPackage(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ name: z.string().trim().min(1).max(120), packageType: z.enum(['box','envelope','soft_pack','other']), length: z.coerce.number().int().min(0), width: z.coerce.number().int().min(0), height: z.coerce.number().int().min(0), weight: z.coerce.number().int().min(0), isDefault: z.boolean() }).safeParse({ name: formData.get('name'), packageType: formData.get('packageType'), length: formData.get('length'), width: formData.get('width'), height: formData.get('height'), weight: formData.get('weight'), isDefault: formData.get('isDefault') === 'on' });
  if (!parsed.success) return { error: 'Check package name, dimensions and weight.' };
  const { store } = await getContext(); const v = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/packages`, { method: 'POST', body: { name: v.name, packageType: v.packageType, lengthMm: v.length, widthMm: v.width, heightMm: v.height, weightGrams: v.weight, isDefault: v.isDefault, active: true } });
  if (!res.ok) return { error: `Could not add package (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Package added.' };
}

export async function saveNavigationMenu(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().optional().safeParse(formData.get('menuId') || undefined);
  const body = z.object({ name: z.string().trim().min(1).max(80), location: z.enum(['main', 'footer', 'customer', 'mobile', 'custom']), isPrimary: z.boolean(), items: z.string().max(100000) }).safeParse({ name: formData.get('name'), location: formData.get('location'), isPrimary: formData.get('isPrimary') === 'on', items: formData.get('items') });
  if (!id.success || !body.success) return { error: 'Check the menu details.' };
  let items: unknown; try { items = JSON.parse(body.data.items); } catch { return { error: 'Menu items could not be read.' }; }
  if (!Array.isArray(items)) return { error: 'Menu items must be a list.' };
  const { store } = await getContext(); const menuId = id.data;
  const res = await api(`/stores/${store.id}/navigation-menus${menuId ? `/${menuId}` : ''}`, { method: menuId ? 'PUT' : 'POST', body: { name: body.data.name, location: body.data.location, isPrimary: body.data.isPrimary, items } });
  if (!res.ok) return { error: `Could not save menu (${res.error}).` };
  revalidatePath('/settings/navigation'); return { success: 'Menu saved.' };
}

export async function deleteNavigationMenu(formData: FormData) {
  const id = z.string().uuid().parse(formData.get('menuId')); const { store } = await getContext();
  await api(`/stores/${store.id}/navigation-menus/${id}`, { method: 'DELETE' }); revalidatePath('/settings/navigation');
}

export async function saveThemeEditorConfig(config: unknown, expectedVersion: number, description = 'Draft saved') {
  const parsed = z.object({ expectedVersion: z.number().int().min(0), description: z.string().trim().max(240) }).safeParse({ expectedVersion, description });
  if (!parsed.success) return { ok: false as const, error: 'The editor state could not be saved.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; version: number }>(`/stores/${store.id}/theme-editor/config`, { method: 'PUT', body: { ...parsed.data, config } });
  if (!result.ok) return { ok: false as const, error: result.status === 409 ? 'This theme changed in another session. Reload the editor before saving.' : `Could not save the theme draft (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const, version: result.data.version };
}

export async function getThemeEditorConfig() {
  const { store } = await getContext();
  return api<{ theme: { id: string; slug: string; version: string }; config: { contractVersion: number; themeId: string; themeVersion: string; settings: Record<string, unknown>; templates: Record<string, { name?: string; sections: unknown[] }>; sectionGroups: Record<string, unknown>; appEmbeds: unknown[]; sourceVersion: number; metadata: Record<string, unknown> } | null; version: number; publishedVersion: number | null; publishedAt: string | null; migrationWarnings: string[] }>(`/stores/${store.id}/theme-editor/config`);
}

export async function getThemeEditorRevisions() {
  const { store } = await getContext();
  const result = await api<{ items: { id: string; revision_number: number; revision_type: 'draft'|'published'|'restored'; description: string; created_at: string }[] }>(`/stores/${store.id}/theme-editor/revisions`);
  return result.ok ? result.data.items : [];
}

export async function restoreThemeEditorRevision(revisionId: string) {
  const parsed = z.string().uuid().safeParse(revisionId); if (!parsed.success) return { ok: false as const, error: 'Choose a valid theme revision.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; version: number }>(`/stores/${store.id}/theme-editor/revisions/${parsed.data}/restore`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: `Could not restore this revision (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const, version: result.data.version };
}

export async function saveEditorNavigationMenu(items: { id: string; label: string; href: string; type: 'home'|'product'|'collection'|'category'|'page'|'blog'|'article'|'external'|'custom'; children: unknown[] }[]) {
  const parsed = z.array(z.object({ id: z.string().uuid(), label: z.string().trim().min(1).max(80), href: z.string().trim().min(1).max(500), type: z.enum(['home','product','collection','category','page','blog','article','external','custom']), children: z.array(z.unknown()).max(100).default([]) })).max(100).safeParse(items);
  if (!parsed.success) return { ok: false as const, error: 'Check menu labels and destinations.' };
  const { store } = await getContext();
  const existing = await api<{ items: { id: string; name: string; location: string; is_primary: boolean }[] }>(`/stores/${store.id}/navigation-menus`);
  if (!existing.ok) return { ok: false as const, error: `Could not load the store menu (${existing.error}).` };
  const primary = existing.data.items.find((menu) => menu.is_primary && menu.location === 'main') ?? existing.data.items.find((menu) => menu.location === 'main');
  const body = { name: primary?.name ?? 'Main menu', location: 'main', isPrimary: true, items: parsed.data };
  const saved = await api(`/stores/${store.id}/navigation-menus${primary ? `/${primary.id}` : ''}`, { method: primary ? 'PUT' : 'POST', body });
  if (!saved.ok) return { ok: false as const, error: `Could not save the header menu (${saved.error}).` };
  revalidatePath('/settings/navigation'); revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const };
}

export async function dismissOptionalSetupTask(_: FormState, formData: FormData): Promise<FormState> {
  const taskId = z.enum(['custom_domain']).safeParse(formData.get('taskId'));
  if (!taskId.success) return { error: 'Invalid setup task.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/setup-checklist/${taskId.data}/dismiss`, { method: 'POST' });
  if (!res.ok) return { error: `Could not dismiss this suggestion (${res.error}).` };
  revalidatePath('/dashboard'); return { success: 'Suggestion dismissed.' };
}

export async function saveStorefront(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront`, {
    method: 'PUT', body: { headline: formData.get('headline'), description: formData.get('description') },
  });
  if (!res.ok) return { error: `Could not save storefront (${res.error}).` };
  revalidatePath('/online-store');
  return { success: 'Draft saved. Publish it to make it visible.' };
}

async function imagePayload(formData: FormData): Promise<{ ok: true; data: { data: string; alt: string } } | { ok: false; error: string }> {
  const file = formData.get('image');
  const alt = z.string().trim().max(160).safeParse(formData.get('alt'));
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Choose a PNG, JPEG or WebP image.' };
  if (file.size > 3 * 1024 * 1024) return { ok: false, error: 'Choose an image no larger than 3 MB.' };
  if (!alt.success) return { ok: false, error: 'Image description must be 160 characters or fewer.' };
  return { ok: true, data: { data: Buffer.from(await file.arrayBuffer()).toString('base64'), alt: alt.data } };
}

export async function uploadStorefrontHero(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/hero-image`, {
    method: 'POST', body: image.data,
  });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'The image could not be processed. Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the image (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { success: 'Banner image uploaded to the draft and shown in the editor preview.' };
}

export async function getThemePreviewProduct(productId: string) {
  if (!z.string().uuid().safeParse(productId).success) return null;
  const { store } = await getContext();
  type Detail = import('@/lib/theme-preview').PreviewProductDetail;
  const result = await api<{
    product: Pick<Detail['product'], 'title' | 'description' | 'vendor' | 'product_type' | 'tags'> & { handle: string; status: string };
    variants: (Omit<Detail['product']['variants'][number], 'available'> & { quantity: string | number })[];
    images: NonNullable<Detail['product']['images']>;
  }>(`/stores/${store.id}/products/${productId}`);
  if (!result.ok || result.data.product.status !== 'active') return null;
  const { product, variants, images } = result.data;
  const { handle, title, description, vendor, product_type, tags } = product;
  return {
    handle,
    product: {
      title, description, vendor, product_type, tags, images,
      price_cents: variants[0]?.price_cents ?? null,
      image_id: images[0]?.id ?? null, image_alt: images[0]?.alt ?? null,
      variants: variants.map(({ id, title, sku, price_cents, compare_at_price_cents, options, quantity, image_id, image_alt }) => ({
        id, title, sku, price_cents, compare_at_price_cents, options, available: product_type === 'digital' ? 999 : Number(quantity), image_id, image_alt,
      })),
    },
  } satisfies Detail;
}

export async function listStorefrontMedia(mediaType: 'image' | 'video', query: string) {
  const search = z.object({ mediaType: z.enum(['image', 'video']), query: z.string().trim().max(120) }).safeParse({ mediaType, query });
  if (!search.success) return { ok: false as const, error: 'Search text is too long.' };
  const { store } = await getContext();
  const params = new URLSearchParams(search.data);
  const response = await api<{ items: { id: string; name: string; alt: string; url: string }[] }>(`/stores/${store.id}/storefront/media?${params}`);
  return response.ok ? { ok: true as const, items: response.data.items } : { ok: false as const, error: 'Could not load storefront media.' };
}

export async function prepareStorefrontMediaUpload(input: { usage: 'hero' | 'logo' | 'section'; mediaType: 'image' | 'video'; fileName: string; contentType: string; sizeBytes: number; alt?: string }) {
  const parsed = z.object({ usage: z.enum(['hero','logo','section']), mediaType: z.enum(['image','video']), fileName: z.string().trim().min(1).max(180), contentType: z.string().max(120), sizeBytes: z.number().int().positive(), alt: z.string().max(160).optional().default('') }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: 'Choose a supported image or video file.' };
  const { store } = await getContext();
  const result = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${store.id}/storefront/media/upload-url`, { method: 'POST', body: parsed.data });
  if (!result.ok) return { ok: false as const, error: result.error === 'google_storage_not_configured' ? 'Google Cloud Storage is not configured on the API yet.' : result.error === 'unsupported_image_file' ? 'Choose a PNG, JPEG or WebP image under 3 MB.' : result.error === 'unsupported_video_file' ? 'Choose an MP4 or WebM video under 500 MB.' : `Could not prepare the upload (${result.error}).` };
  return { ok: true as const, ...result.data };
}

export async function completeStorefrontMediaUpload(assetId: string) {
  const parsed = z.string().uuid().safeParse(assetId);
  if (!parsed.success) return { ok: false as const, error: 'Invalid media upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; usage: string; mediaType: 'image' | 'video'; fileName: string; contentType: string; alt: string; url: string } }>(`/stores/${store.id}/storefront/media/${parsed.data}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'invalid_image' ? 'The image could not be read. Try a valid PNG, JPEG or WebP file.' : `Could not verify the upload (${result.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true as const, ...result.data.asset };
}

export async function removeStorefrontMedia(assetId: string) {
  const parsed = z.string().uuid().safeParse(assetId);
  if (!parsed.success) return { ok: false as const, error: 'Invalid media file.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/storefront/media/${parsed.data}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove media (${result.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true as const };
}

export async function prepareCollectionImageUpload(collectionId: string, input: { fileName: string; contentType: string; sizeBytes: number; alt: string }) {
  const parsed = z.object({ collectionId: z.string().uuid(), fileName: z.string().trim().min(1).max(180), contentType: z.enum(['image/png','image/jpeg','image/webp']), sizeBytes: z.number().int().positive().max(3 * 1024 * 1024), alt: z.string().max(160) }).safeParse({ collectionId, ...input });
  if (!parsed.success) return { ok: false as const, error: 'Choose a PNG, JPEG or WebP image under 3 MB.' };
  const { store } = await getContext();
  const result = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${store.id}/collections/${parsed.data.collectionId}/image/upload-url`, { method: 'POST', body: { fileName: parsed.data.fileName, contentType: parsed.data.contentType, sizeBytes: parsed.data.sizeBytes, alt: parsed.data.alt } });
  return result.ok ? { ok: true as const, ...result.data } : { ok: false as const, error: `Could not prepare the collection image (${result.error}).` };
}

export async function completeCollectionImageUpload(collectionId: string, assetId: string) {
  const parsed = z.object({ collectionId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ collectionId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid collection image upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; fileName: string; alt: string } }>(`/stores/${store.id}/collections/${parsed.data.collectionId}/image/${parsed.data.assetId}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: `Could not verify the collection image (${result.error}).` };
  revalidatePath('/collections'); revalidatePath('/shop');
  return { ok: true as const, ...result.data.asset };
}

export async function removeCollectionImage(collectionId: string) {
  const parsed = z.string().uuid().safeParse(collectionId); if (!parsed.success) return { ok: false as const, error: 'Invalid collection.' };
  const { store } = await getContext(); const result = await api(`/stores/${store.id}/collections/${parsed.data}/image`, { method: 'DELETE' });
  return result.ok ? { ok: true as const } : { ok: false as const, error: `Could not remove collection image (${result.error}).` };
}

export async function removeStorefrontHero(): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/hero-image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the image (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { success: 'Banner image removed from the draft.' };
}

export async function uploadStorefrontLogo(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/logo-image`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'The image could not be processed. Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the logo (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { success: 'Logo uploaded to the draft and shown in the editor preview.' };
}

export async function removeStorefrontLogo(): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/logo-image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the logo (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { success: 'Logo removed from the draft.' };
}

export async function saveAnnouncement(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ text: z.string().trim().max(180), motion: z.enum(['still', 'scroll']) })
    .safeParse({ text: formData.get('text'), motion: formData.get('motion') });
  if (!parsed.success) return { error: 'Check the announcement text and motion setting.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/announcement`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { error: `Could not save announcement (${res.error}).` };
  revalidatePath('/online-store');
  return { success: 'Announcement saved to your draft. Publish it to make it visible.' };
}

export async function saveStorefrontSections(sections: unknown, pageHandle?: string | null): Promise<{ ok: true } | { ok: false; error: string }> {
  const sectionSchema = z.object({
    id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    type: z.enum(['announcement', 'header', 'menu', 'hero', 'slideshow', 'featured-products', 'collection-grid', 'collection-list', 'fashion-categories', 'rich-text', 'image-text', 'video', 'image-gallery', 'benefits', 'faq', 'testimonials', 'promotional-banner', 'logo-showcase', 'socials', 'footer']),
    enabled: z.boolean(),
    blocks: z.array(z.object({
      id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
      type: z.literal('link'),
      enabled: z.boolean(),
      settings: z.object({ label: z.string().max(100), href: z.string().max(2000) }).strict(),
    }).strict()).max(20).optional(),
    settings: z.record(z.string(), z.union([z.string().max(2000), z.number().finite().min(0).max(2000), z.boolean()])),
  }).strict();
  const parsed = z.array(sectionSchema).max(30).safeParse(sections);
  if (!parsed.success || new Set(parsed.data.map(({ id }) => id)).size !== parsed.data.length) {
    return { ok: false, error: 'Some section settings are invalid. Review them and try again.' };
  }
  const { store } = await getContext();
  const handle = pageHandle == null ? null : z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).safeParse(pageHandle);
  if (handle !== null && !handle.success) return { ok: false, error: 'Choose a valid content page.' };
  const res = await api(`/stores/${store.id}/storefront/sections`, { method: 'PUT', body: { sections: parsed.data, pageHandle: handle === null ? null : handle.data } });
  if (!res.ok) return { ok: false, error: `Could not save sections (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontCartSettings(settings: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({
    mode: z.enum(['page', 'drawer', 'popout']),
    drawerPosition: z.enum(['left', 'right']),
    openAnimation: z.enum(['slide', 'fade', 'none']),
    overlay: z.boolean(), autoOpenAfterAdd: z.boolean(), continueShopping: z.boolean(),
    showDiscountField: z.boolean(), showShippingEstimate: z.boolean(), showFreeShippingProgress: z.boolean(),
    showPayPalCheckout: z.boolean().default(false),
    showRecommendations: z.boolean(), showQuantityControls: z.boolean(),
    checkoutButtonStyle: z.enum(['primary', 'outline']),
  showCartNote: z.boolean().optional(), showVendor: z.boolean().optional(), freeShippingThresholdCents: z.number().int().min(0).max(100000000).optional(),
  }).strict().safeParse(settings);
  if (!parsed.success) return { ok: false, error: 'Check the cart display settings and try again.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/cart-settings`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { ok: false, error: `Could not save cart settings (${res.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontCatalogFilters(settings: CatalogFilterSettings): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({ layout: z.enum(['collapsible','inline','sidebar']), filters: z.array(z.enum(['vendor','type','category','availability','size','color','price'])).max(7), showSort: z.boolean() }).strict().safeParse(settings);
  if (!parsed.success) return { ok: false, error: 'Check the catalog filter settings and try again.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/catalog-filters`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { ok: false, error: `Could not save catalog filters (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontAppearance(appearance: StorefrontAppearance): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({
    headingFont: z.enum(['serif','sans','display','grotesk','rounded','mono']), bodyFont: z.enum(['sans','serif','rounded','mono']), bodySize: z.number().int().min(12).max(20), headingScale: z.number().int().min(80).max(130),
    textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), buttonTextColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    buttonStyle: z.enum(['solid','outline','pill']), buttonRadius: z.number().int().min(0).max(24),
    headerLayout: z.enum(['logo-left','logo-center','stacked']), headerHeight: z.number().int().min(56).max(104), headerBorder: z.boolean(), showSearch: z.boolean(), showBag: z.boolean(), showAccount: z.boolean(),
  }).strict().safeParse(appearance);
  if (!parsed.success) return { ok: false, error: 'Check the typography, color and button settings and try again.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/storefront/appearance`, { method: 'PUT', body: parsed.data });
  if (!result.ok) return { ok: false, error: `Could not save theme appearance (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true };
}

export async function saveStorefrontDesign(_: FormState, formData: FormData): Promise<FormState> {
  const selection = formData.get('design');
  if (typeof selection !== 'string' || !selection.startsWith('fashion-snapshop:') || !isFashionLayout(selection.slice('fashion-snapshop:'.length))) {
    return { error: 'Choose a valid storefront design.' };
  }
  const { store } = await getContext();
  const fashionLayout = selection.slice('fashion-snapshop:'.length) as FashionLayout;
  const design = { theme: 'fashion-snapshop', layout: fashionLayout };
  let initialSections: StorefrontSection[] | undefined;
  const current = await api<{ draft: { design?: { theme: string; layout?: string }; headline: string; description: string; heroImageId?: string; logoImageId?: string; logoImageAlt?: string; announcement?: { text: string; motion: 'still' | 'scroll' }; sections?: StorefrontSection[] } }>(`/stores/${store.id}/storefront`);
  if (!current.ok) return { error: `Could not load the storefront draft (${current.error}).` };
  const selectedTheme = 'fashion-snapshop';
  const currentTheme = current.data.draft.design?.theme ?? 'default';
  if (selectedTheme !== currentTheme) {
    const announcement = current.data.draft.announcement;
    initialSections = createFashionThemeSections(current.data.draft.headline, current.data.draft.description, fashionLayout, announcement);
    if (initialSections && current.data.draft.heroImageId) initialSections = initialSections.map((section) => section.type === 'hero'
      ? { ...section, settings: { ...section.settings, imageUrl: `/online-store/editor/hero-image/${encodeURIComponent(current.data.draft.heroImageId!)}` } }
      : section);
    if (initialSections && current.data.draft.logoImageId) initialSections = initialSections.map((section) => section.type === 'header'
      ? { ...section, settings: { ...section.settings, logoUrl: `/online-store/editor/logo-image/${encodeURIComponent(current.data.draft.logoImageId!)}`, logoAlt: current.data.draft.logoImageAlt || store.name } }
      : section);
  }
  const res = await api(`/stores/${store.id}/storefront/design`, { method: 'PUT', body: { ...design, ...(initialSections ? { initialSections } : {}) } });
  if (!res.ok) return { error: `Could not save storefront design (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  revalidatePath('/themes/fashion-snapshop');
  return { success: 'Design saved to your draft. Publish it from Online Store to make it visible.' };
}

export async function publishStorefront(): Promise<FormState> {
  return publishDraft();
}

export async function publishEditorDraft(expectedVersion: number) {
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) return { error: 'Invalid draft revision.' };
  return publishDraft(expectedVersion);
}

async function publishDraft(expectedVersion?: number): Promise<FormState & { version?: number }> {
  const { store } = await getContext();
  const res = await api<{ version: number }>(`/stores/${store.id}/storefront/publish`, { method: 'POST', body: { expectedVersion } });
  if (!res.ok && res.status === 409) return { error: 'Another session changed this draft. Reload and review it before publishing.' };
  if (!res.ok) return { error: `Could not publish storefront (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  revalidatePath('/online-store/code');
  return { success: 'Storefront published.', version: res.data.version };
}

export async function saveThemeCode(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    path: z.enum(['layout/theme.liquid', 'templates/index.liquid', 'assets/theme.css']),
    content: z.string().max(100_000),
  }).safeParse({ path: formData.get('path'), content: formData.get('content') });
  if (!parsed.success) return { error: 'Choose a valid theme file and keep it under 100,000 characters.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/theme-code`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { error: res.error === 'invalid_liquid_template' ? 'The Liquid template has a syntax error. Check its tags and try again.' : `Could not save theme code (${res.error}).` };
  revalidatePath('/online-store/code');
  revalidatePath('/online-store');
  return { success: 'Code saved to the unpublished draft. Publish your storefront to make it live.' };
}

export async function saveContentPage(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('pageId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid page.' };
  const res = await api(`/stores/${store.id}/pages${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: {
      title: formData.get('title'),
      body: formData.get('body'),
      ...(!id && { handle: formData.get('handle') }),
    },
  });
  if (!res.ok) return { error: res.status === 409 ? 'That page URL is already in use.' : `Could not save page (${res.error}). Check the title, URL and content.` };
  revalidatePath('/content');
  return { success: 'Draft saved. Publish it to make it visible.' };
}

export async function changeContentPage(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({
    pageId: z.string().uuid(),
    operation: z.enum(['publish', 'unpublish', 'delete']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid page operation.' };
  const { pageId, operation } = parsed.data;
  const res = await api(`/stores/${store.id}/pages/${pageId}${operation === 'delete' ? '' : `/${operation}`}`, {
    method: operation === 'delete' ? 'DELETE' : 'POST',
  });
  if (!res.ok) return { error: `Could not ${operation} page (${res.error}).` };
  revalidatePath('/content');
  return { success: operation === 'delete' ? 'Page deleted.' : operation === 'publish' ? 'Saved draft published.' : 'Page unpublished.' };
}

export async function saveCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('campaignId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid campaign.' };
  const res = await api(`/stores/${store.id}/campaigns${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: { name: formData.get('name'), subject: formData.get('subject'), body: formData.get('body'), template: formData.get('template') },
  });
  if (!res.ok) return { error: `Could not save campaign (${res.error}). Check the name, subject and message.` };
  revalidatePath('/marketing');
  return { success: 'Campaign draft saved.' };
}

export async function sendMarketingCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().safeParse(formData.get('campaignId'));
  if (!id.success) return { error: 'Choose a valid campaign.' };
  const { store } = await getContext();
  const result = await api<{ status: string; sent: number }>(`/stores/${store.id}/campaigns/${id.data}/send`, { method: 'POST', body: {} });
  if (!result.ok) {
    const message = result.error === 'email_provider_not_connected' ? 'Connect Resend in Snap Email Marketing before sending.' : result.error === 'no_opted_in_email_recipients' ? 'No customers have opted in to email marketing yet.' : result.error === 'audience_too_large' ? 'This campaign is limited to 500 opted-in customers per send.' : `Could not send this campaign (${result.error}).`;
    return { error: message };
  }
  revalidatePath('/marketing');
  return { success: `Email accepted for ${result.data.sent} opted-in customers.` };
}

export async function deleteCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('campaignId'));
  if (!id.success) return { error: 'Invalid campaign.' };
  const res = await api(`/stores/${store.id}/campaigns/${id.data}`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not delete campaign (${res.error}).` };
  revalidatePath('/marketing');
  return { success: 'Campaign draft deleted.' };
}

export async function updateMarketingConsent(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({ customerId: z.string().uuid(), consent: z.enum(['true', 'false']) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid consent update.' };
  const res = await api(`/stores/${store.id}/customers/${parsed.data.customerId}/marketing-consent`, {
    method: 'PATCH', body: { acceptsMarketing: parsed.data.consent === 'true' },
  });
  if (!res.ok) return { error: `Could not update marketing consent (${res.error}).` };
  revalidatePath('/customers');
  return { success: 'Marketing preference updated.' };
}

export async function saveNotificationTemplate(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    key: z.string().regex(/^[a-z0-9_]{2,80}$/), subject: z.string().trim().min(1).max(180),
    previewText: z.string().max(240), content: z.string().max(30000), enabled: z.enum(['true', 'false']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Check the subject, preview text, and email content.' };
  let content: unknown;
  try { content = JSON.parse(parsed.data.content); } catch { return { error: 'The email content could not be saved.' }; }
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/notification-templates/${parsed.data.key}`, {
    method: 'PUT', body: { subject: parsed.data.subject, previewText: parsed.data.previewText, content, enabled: parsed.data.enabled === 'true' },
  });
  if (!result.ok) return { error: `Could not save this template (${result.error}).` };
  revalidatePath('/settings/notifications');
  return { success: 'Template saved for this store.' };
}

export async function restoreNotificationTemplate(_: FormState, formData: FormData): Promise<FormState> {
  const key = z.string().regex(/^[a-z0-9_]{2,80}$/).safeParse(formData.get('key'));
  if (!key.success) return { error: 'Choose a valid template.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/notification-templates/${key.data}`, { method: 'DELETE' });
  if (!result.ok) return { error: `Could not restore the default (${result.error}).` };
  revalidatePath('/settings/notifications');
  return { success: 'SnapShop default restored.' };
}
=======
'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { api } from '@/lib/api';
import { toCents } from '@/lib/format';
import { STORE_COOKIE, getContext, getIdentity } from '@/lib/session';
import { createSupabaseServer } from '@/lib/supabase/server';
import { isFashionLayout, type FashionLayout, type StorefrontAppearance } from '@/lib/hyperion';
import { createFashionThemeSections, type StorefrontSection } from '@/lib/storefront-sections';
import type { CatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { SETTINGS_SECTIONS, type StoreSettingsSection } from '@/lib/settings-sections';
import type { ManualPaymentMethod } from '@/lib/manual-payment-banks';

export async function createForumTopic(data: FormData) {
  const parsed = z.object({ title: z.string().trim().min(8).max(180), body: z.string().trim().min(20).max(12000), category: z.enum(['getting-started','storefront','products','orders','payments','themes','shipping','marketing','account','other']) }).safeParse({ title: data.get('title'), body: data.get('body'), category: data.get('category') });
  if (!parsed.success) redirect('/help-support?forumError=check_question');
  const { store } = await getContext();
  const result = await api<{ topic: { id: string } }>(`/stores/${store.id}/forum/topics`, { method: 'POST', body: parsed.data });
  if (!result.ok) redirect(`/help-support?forumError=${encodeURIComponent(result.error)}`);
  revalidatePath('/help-support'); redirect(`/help-support/forum/${result.data.topic.id}?posted=1`);
}

export async function replyToForumTopic(data: FormData) {
  const parsed = z.object({ topicId: z.string().uuid(), body: z.string().trim().min(2).max(6000) }).safeParse({ topicId: data.get('topicId'), body: data.get('body') });
  if (!parsed.success) redirect('/help-support?forumError=check_reply');
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/forum/topics/${parsed.data.topicId}/replies`, { method: 'POST', body: { body: parsed.data.body } });
  if (!result.ok) redirect(`/help-support/forum/${parsed.data.topicId}?forumError=${encodeURIComponent(result.error)}`);
  revalidatePath(`/help-support/forum/${parsed.data.topicId}`); redirect(`/help-support/forum/${parsed.data.topicId}?replied=1`);
}

export async function connectStorePayPal() {
  const { store } = await getContext();
  const result = await api<{ actionUrl: string }>(`/stores/${encodeURIComponent(store.id)}/paypal/connect`, { method: 'POST', body: {} });
  if (!result.ok || !/^https:\/\/(www\.)?(sandbox\.)?paypal\.com\//.test(result.data?.actionUrl ?? '')) {
    if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
    redirect(`/settings/payments?paypalError=${encodeURIComponent(result.ok ? 'invalid_onboarding_url' : result.error)}`);
  }
  redirect(result.data.actionUrl);
}

export async function setStorePayPalEnabled(data: FormData) {
  const { store } = await getContext();
  const enabled = String(data.get('enabled') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/paypal`, { method: 'PATCH', body: { enabled } });
  revalidatePath('/settings/payments');
  revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  redirect(`/settings/payments?${result.ok ? 'paypalSaved=1' : `paypalError=${encodeURIComponent(result.error)}`}`);
}

export async function setSnapPaymentsEnabled(data: FormData) {
  const enabled = z.enum(['true', 'false']).safeParse(data.get('enabled'));
  if (!enabled.success) redirect('/settings/payments?snapError=invalid_value');
  const { store } = await getContext();
  const current = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!current.ok) redirect(`/settings/payments?snapError=${encodeURIComponent(current.error)}`);
  const values = { ...current.data.values, payment_snap_enabled: enabled.data === 'true' };
  const saved = await api(`/stores/${encodeURIComponent(store.id)}/settings/payments`, { method: 'PUT', body: { values } });
  if (!saved.ok) redirect(`/settings/payments?snapError=${encodeURIComponent(saved.error)}`);
  revalidatePath('/settings/payments');
  revalidatePath('/payouts');
  revalidatePath('/dashboard');
  redirect('/settings/payments?snapSaved=1');
}

export async function connectStoreStripe() {
  const { store } = await getContext();
  const result = await api<{ actionUrl: string }>(`/stores/${encodeURIComponent(store.id)}/stripe/connect`, { method: 'POST', body: {} });
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  if (!result.ok || !/^https:\/\/connect\.stripe\.com\//.test(result.data?.actionUrl ?? '')) redirect(`/settings/payments?stripeError=${encodeURIComponent(result.ok ? 'invalid_onboarding_url' : result.error)}`);
  redirect(result.data.actionUrl);
}

export async function setStoreStripeEnabled(data: FormData) {
  const { store } = await getContext(); const enabled = String(data.get('enabled') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/stripe`, { method: 'PATCH', body: { enabled } });
  if (!result.ok && result.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  revalidatePath('/settings/payments'); revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  redirect(`/settings/payments?${result.ok ? 'stripeSaved=1' : `stripeError=${encodeURIComponent(result.error)}`}`);
}

export async function saveManualPaymentMethods(methods: ManualPaymentMethod[]): Promise<{ ok: true } | { ok: false; error: string }> {
  const methodSchema = z.object({
    id: z.string().uuid(), kind: z.enum(['bank_transfer', 'custom']), bankCode: z.string().trim().min(1).max(80), name: z.string().trim().min(1).max(100),
    accountName: z.string().trim().max(120), accountNumber: z.string().trim().max(80), branch: z.string().trim().max(120), accountType: z.string().trim().max(60),
    routingCode: z.string().trim().max(80), instructions: z.string().trim().max(1000), enabled: z.boolean(),
  });
  const parsed = z.array(methodSchema).max(30).safeParse(methods);
  if (!parsed.success || parsed.data.some((method) => method.enabled && (method.kind === 'bank_transfer' ? (!method.accountName || !method.accountNumber) : (!method.instructions || !method.name)))) {
    return { ok: false, error: 'Complete the recipient and account details for each active bank transfer, or add instructions to each active custom method.' };
  }
  const { store } = await getContext();
  const current = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!current.ok) return { ok: false, error: 'Could not load the current payment settings. Refresh and try again.' };
  const saved = await api(`/stores/${encodeURIComponent(store.id)}/settings/payments`, { method: 'PUT', body: { values: { ...current.data.values, manualPaymentMethods: parsed.data } } });
  if (!saved.ok && saved.error === 'plan_required') redirect('/settings/payments?planRequired=1');
  if (!saved.ok) return { ok: false, error: `Could not save the bank transfer methods (${saved.error}).` };
  revalidatePath('/settings/payments'); revalidatePath(`/shop/${encodeURIComponent(store.slug)}/checkout`);
  return { ok: true };
}

export async function confirmManualPayment(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders?paymentError=invalid_order');
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/manual-payment`, { method: 'PATCH', body: {} });
  revalidatePath('/orders');
  redirect(`/orders?${result.ok ? 'manualPaymentConfirmed=1' : `paymentError=${encodeURIComponent(result.error)}`}`);
}

export async function fulfillOrder(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders');
  const items = [...data.entries()].flatMap(([key, value]) => {
    if (!key.startsWith('quantity:') || typeof value !== 'string') return [];
    const quantity = Number(value);
    return Number.isInteger(quantity) && quantity > 0 ? [{ orderItemId: key.slice('quantity:'.length), quantity }] : [];
  });
  const body = z.object({
    items: z.array(z.object({ orderItemId: z.string().uuid(), quantity: z.number().int().min(1).max(999) })).min(1).max(50),
    trackingCompany: z.string().trim().max(100).default(''), trackingNumber: z.string().trim().max(120).default(''), trackingUrl: z.string().trim().max(2000).default(''),
  }).safeParse({ items, trackingCompany: data.get('trackingCompany') ?? '', trackingNumber: data.get('trackingNumber') ?? '', trackingUrl: data.get('trackingUrl') ?? '' });
  if (!body.success) redirect(`/orders/${encodeURIComponent(orderId.data)}?fulfilmentError=invalid_request`);
  const { store } = await getContext();
  const result = await api<{ fulfilmentStatus: string }>(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/fulfill`, { method: 'POST', body: body.data });
  revalidatePath('/orders');
  revalidatePath(`/orders/${encodeURIComponent(orderId.data)}`);
  redirect(`/orders/${encodeURIComponent(orderId.data)}?${result.ok ? `fulfilled=${encodeURIComponent(result.data.fulfilmentStatus)}` : `fulfilmentError=${encodeURIComponent(result.error)}`}`);
}

export async function cancelManualOrder(data: FormData) {
  const orderId = z.string().uuid().safeParse(data.get('orderId'));
  if (!orderId.success) redirect('/orders');
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId.data)}/cancel`, { method: 'POST', body: {} });
  revalidatePath('/orders');
  revalidatePath(`/orders/${encodeURIComponent(orderId.data)}`);
  redirect(`/orders/${encodeURIComponent(orderId.data)}?${result.ok ? 'cancelled=1' : `cancellationError=${encodeURIComponent(result.error)}`}`);
}

export async function retryFulfillmentEmail(data: FormData) {
  const parsed = z.object({ orderId: z.string().uuid(), fulfillmentId: z.string().uuid() }).safeParse({ orderId: data.get('orderId'), fulfillmentId: data.get('fulfillmentId') });
  if (!parsed.success) redirect('/orders');
  const { store } = await getContext();
  const result = await api<{ emailStatus: string; emailReason?: string | null }>(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(parsed.data.orderId)}/fulfillments/${encodeURIComponent(parsed.data.fulfillmentId)}/notify`, { method: 'POST', body: {} });
  revalidatePath(`/orders/${encodeURIComponent(parsed.data.orderId)}`);
  if (!result.ok) redirect(`/orders/${encodeURIComponent(parsed.data.orderId)}?emailError=${encodeURIComponent(result.error)}`);
  redirect(`/orders/${encodeURIComponent(parsed.data.orderId)}?emailStatus=${encodeURIComponent(result.data.emailStatus)}`);
}

export async function createDiscountCode(data: FormData) {
  const { store } = await getContext();
  const type = String(data.get('type') ?? 'percentage');
  const rawValue = Number(data.get('value'));
  const value = type === 'percentage' ? Math.round(rawValue * 100) : toCents(String(data.get('value') ?? ''));
  if (value === null || !Number.isSafeInteger(value) || value <= 0 || (type === 'percentage' && value > 10000)) redirect('/marketing/discounts?error=invalid_value');
  const limit = String(data.get('usageLimit') ?? '').trim();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/discount-codes`, { method: 'POST', body: {
    code: String(data.get('code') ?? '').trim(), type, value, currency: type === 'fixed' ? store.currency : null,
    minimumSubtotalCents: Math.max(0, toCents(String(data.get('minimumSubtotal') ?? '0')) ?? 0), usageLimit: limit ? Number(limit) : null,
    startsAt: String(data.get('startsAt') ?? '') ? new Date(`${String(data.get('startsAt'))}T00:00:00.000Z`).toISOString() : null,
    expiresAt: String(data.get('expiresAt') ?? '') ? new Date(Date.parse(`${String(data.get('expiresAt'))}T00:00:00.000Z`) + 86_400_000).toISOString() : null, active: data.get('active') === 'on',
  } });
  revalidatePath('/marketing/discounts');
  redirect(`/marketing/discounts?${result.ok ? 'saved=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export async function setDiscountCodeActive(data: FormData) {
  const { store } = await getContext(); const id = String(data.get('discountId') ?? ''); const active = String(data.get('active') ?? '') === 'true';
  const result = await api(`/stores/${encodeURIComponent(store.id)}/discount-codes/${encodeURIComponent(id)}`, { method: 'PATCH', body: { active } });
  revalidatePath('/marketing/discounts');
  redirect(`/marketing/discounts?${result.ok ? 'saved=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: string;
  productId?: string;
  description?: string;
  creditsUsed?: number;
  imageId?: string;
  imagePosition?: number;
  collectionId?: string;
  orderNumber?: number;
}

function fieldErrors(err: z.ZodError): FormState {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0])] = i.message;
  return { fieldErrors: out };
}

export async function createManualOrder(_: FormState, formData: FormData): Promise<FormState> {
  let items: unknown;
  try { items = JSON.parse(String(formData.get('items') ?? '[]')); } catch { return { error: 'Choose at least one product.' }; }
  const parsed = z.object({
    email: z.string().trim().email('Enter a valid email address').max(254).or(z.literal('')).optional(),
    firstName: z.string().trim().max(100).optional(),
    lastName: z.string().trim().max(100).optional(),
    phone: z.string().trim().max(40).optional(),
    paymentStatus: z.enum(['pending', 'paid']),
    items: z.array(z.object({ variantId: z.string().uuid(), quantity: z.coerce.number().int().min(1).max(999) })).min(1).max(50),
  }).safeParse({
    email: formData.get('email'), firstName: formData.get('firstName'), lastName: formData.get('lastName'), phone: formData.get('phone'),
    paymentStatus: formData.get('paymentStatus'), items,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the order details.' };
  const { store } = await getContext();
  const result = await api<{ order: { order_number: number } }>(`/stores/${store.id}/orders`, { method: 'POST', body: { ...parsed.data, email: parsed.data.email || null } });
  if (!result.ok) return { error: result.error === 'insufficient_inventory' ? 'There is not enough stock to create this paid order. Reduce the quantity or update inventory.' : result.error === 'invalid_order_products' ? 'One or more selected products are no longer available.' : `Could not create the order (${result.error}).` };
  revalidatePath('/orders'); revalidatePath('/customers'); revalidatePath('/dashboard');
  return { success: `Order #${result.data.order.order_number} created.`, orderNumber: result.data.order.order_number };
}

export async function signOut() {
  const supabase = await createSupabaseServer();
  await supabase.auth.signOut();
  (await cookies()).delete(STORE_COOKIE);
  redirect('/login');
}

export async function switchStore(formData: FormData) {
  const { stores } = await getContext();
  const id = String(formData.get('storeId'));
  // Only accept stores the user actually belongs to.
  if (stores.some((s) => s.id === id)) {
    (await cookies()).set(STORE_COOKIE, id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  }
  redirect('/dashboard');
}

const storeSchema = z.object({
  name: z.string().trim().min(1, 'Enter a store name').max(120),
  currency: z.string().regex(/^[A-Za-z]{3}$/, 'Choose a currency').transform((value) => value.toUpperCase()),
  country: z.string().regex(/^[A-Za-z]{2}$/, 'Choose a country').transform((value) => value.toUpperCase()),
});

export async function createStore(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = storeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { user } = await getIdentity();
  const address = user.address ? { line1: user.address.line1 ?? '', line2: user.address.line2 ?? '', city: user.address.city ?? '', region: user.address.region ?? '', postal_code: user.address.postal_code ?? '', country_code: parsed.data.country } : null;
  const res = await api<{ id: string }>('/stores', { method: 'POST', body: { ...parsed.data, address } });
  if (!res.ok) {
    return { error: res.status === 409 ? 'A store with that name already exists. Try a different name.' : `Could not create the store (${res.error}).` };
  }
  (await cookies()).set(STORE_COOKIE, res.data.id, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  redirect('/dashboard');
}

const productSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(255),
  price: z.string().refine((v) => toCents(v) !== null, 'Enter a valid price'),
  sku: z.string().max(100).optional(),
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative').default(0),
  status: z.enum(['draft', 'active']).default('draft'),
});

export async function createProduct(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { store } = await getContext();
  const { price, sku, ...rest } = parsed.data;
  const res = await api(`/stores/${store.id}/products`, {
    method: 'POST',
    body: { ...rest, priceCents: toCents(price), sku: sku || null },
  });
  if (!res.ok) return { error: res.status === 409 ? 'That SKU or product handle is already in use.' : `Could not save the product (${res.error}).` };
  revalidatePath('/products');
  revalidatePath('/dashboard');
  return { success: 'Product created.' };
}

const editorVariantSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(1).max(255), sku: z.string().max(100).nullable(), barcode: z.string().max(100).nullable(), priceCents: z.number().int().min(0), compareAtPriceCents: z.number().int().min(0).nullable(), costCents: z.number().int().min(0).nullable(), weightGrams: z.number().int().min(0).nullable(), options: z.record(z.string(), z.string()), quantity: z.number().int().min(0), imageAlt: z.string().max(160).optional(), position: z.number().int().min(0) });
export async function saveProductEditor(_: FormState, formData: FormData): Promise<FormState> {
  const idValue = String(formData.get('productId') ?? '');
  let variants: unknown;
  try { variants = JSON.parse(String(formData.get('variants') ?? '[]')); } catch { return { error: 'Variant information could not be read.' }; }
  const parsed = z.object({
    productId: z.string().uuid().optional(), title: z.string().trim().min(1).max(255), handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), description: z.string().max(20000), status: z.enum(['draft','active','archived']), productType: z.enum(['physical','digital']), vendor: z.string().max(120), tags: z.string().max(3000), variants: z.array(editorVariantSchema).min(1).max(100),
  }).safeParse({ productId: idValue || undefined, title: formData.get('title'), handle: formData.get('handle'), description: formData.get('description'), status: formData.get('status'), productType: formData.get('productType'), vendor: formData.get('vendor') ?? '', tags: formData.get('tags'), variants });
  if (!parsed.success) return { error: 'Check the product details and variant prices.' };
  const { store } = await getContext(); const firstVariant = parsed.data.variants[0]!; const existingSeo = (formData.get('seo') as string | null); let seo: Record<string,string> = { title: '', description: '' }; try { if (existingSeo) seo = JSON.parse(existingSeo) as Record<string,string>; } catch { return { error: 'Product search details could not be read.' }; } const body = { title: parsed.data.title, handle: parsed.data.handle, description: parsed.data.description, status: parsed.data.status, productType: parsed.data.productType, vendor: parsed.data.vendor || null, tags: parsed.data.tags.split(',').map((tag) => tag.trim()).filter(Boolean), seo, priceCents: firstVariant.priceCents, sku: firstVariant.sku, quantity: firstVariant.quantity };
  let productId = parsed.data.productId;
  const saved = await api<{ id: string }>(`/stores/${store.id}/products${productId ? `/${productId}` : ''}`, { method: productId ? 'PATCH' : 'POST', body });
  if (!saved.ok) return { error: `Could not save product (${saved.error}).` };
  productId = productId ?? saved.data.id;
  const sync = await api(`/stores/${store.id}/products/${productId}/variants`, { method: 'PUT', body: { variants: parsed.data.variants } });
  if (!sync.ok) return { error: `Product saved, but variants could not be saved (${sync.error}).` };
  revalidatePath('/products'); revalidatePath(`/shop/${store.slug}/products/${parsed.data.handle}`);
  return { success: 'Product saved.', productId };
}

export async function generateProductDescription(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ product: z.string().trim().min(2).max(500), details: z.string().max(5000), length: z.enum(['short','medium','long']), tone: z.enum(['professional','fun','creative','friendly','luxurious','persuasive']) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Add a product name and check your choices.' };
  const { store } = await getContext(); const res = await api<{ description: string; creditsUsed: number }>(`/stores/${store.id}/ai/product-description`, { method: 'POST', body: parsed.data });
  if (!res.ok) return { error: res.error === 'insufficient_credits' ? 'There are not enough plan credits for this description.' : res.error === 'ai_not_configured' ? 'Connect an AI provider in platform settings to generate descriptions.' : `Could not generate description (${res.error}).` };
  return { description: res.data.description, creditsUsed: res.data.creditsUsed };
}

export async function getProductDescriptionCredits() {
  const { store } = await getContext();
  const res = await api<{ available: boolean; reason: string | null; credits: number | null; availableCredits: number | null }>(`/stores/${store.id}/ai/product-description/credits`);
  return res.ok ? res.data : null;
}

export async function prepareProductAssetUpload(input: { productId?: string; variantId?: string; title: string; price: string; assetType: 'image' | 'video' | 'model'; fileName: string; contentType: string; sizeBytes: number; position?: number; alt?: string }) {
  const parsed = z.object({ productId: z.string().uuid().optional(), variantId: z.string().uuid().optional(), title: z.string().trim().max(255), price: z.string().max(32), assetType: z.enum(['image','video','model']), fileName: z.string().trim().min(1).max(180), contentType: z.string().max(120), sizeBytes: z.number().int().positive(), position: z.number().int().min(0).max(6).optional(), alt: z.string().max(160).optional().default('') }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: 'Choose a valid product media file.' };
  const { store } = await getContext(); let productId = parsed.data.productId;
  if (!productId) {
    const rawPrice = String(parsed.data.price || '0'); const priceCents = toCents(rawPrice);
    const base = (parsed.data.title || 'Untitled product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'untitled-product';
    const handle = `${base}-${crypto.randomUUID().slice(0, 8)}`;
    const created = await api<{ id: string }>(`/stores/${encodeURIComponent(store.id)}/products`, { method: 'POST', body: { title: parsed.data.title || 'Untitled product', handle, status: 'draft', description: '', productType: 'physical', tags: [], priceCents: priceCents ?? 0, quantity: 0 } });
    if (!created.ok) return { ok: false as const, error: `Could not prepare the product draft (${created.error}).` };
    productId = created.data.id;
  }
  const upload = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(productId)}/assets/upload-url`, { method: 'POST', body: { assetType: parsed.data.assetType, fileName: parsed.data.fileName, contentType: parsed.data.contentType, sizeBytes: parsed.data.sizeBytes, ...(parsed.data.position === undefined ? {} : { position: parsed.data.position }), ...(parsed.data.variantId ? { variantId: parsed.data.variantId } : {}), alt: parsed.data.alt } });
  if (!upload.ok) return { ok: false as const, error: upload.error === 'google_storage_not_configured' ? 'Google Cloud Storage is not configured on the API yet.' : upload.error === 'unsupported_image_file' ? 'Choose a PNG, JPEG or WebP image under 3 MB.' : upload.error === 'unsupported_video_file' ? 'Choose an MP4, MOV or WebM video under 500 MB.' : upload.error === 'unsupported_model_file' ? 'Choose a GLB 3D model under 100 MB.' : `Could not prepare the upload (${upload.error}).`, productId };
  return { ok: true as const, productId, ...upload.data };
}

export async function completeProductImageUpload(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product image upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; image: { id: string; position?: number; variantId?: string; alt: string } }>(`/stores/${store.id}/products/${parsed.data.productId}/assets/${parsed.data.assetId}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'invalid_image' ? 'The image could not be read. Try a valid PNG, JPEG or WebP file.' : `Could not verify the product image (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return { ok: true as const, ...result.data.image, position: result.data.image.position ?? -1 };
}

export async function completeProductAssetUpload(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product media upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; asset_type: 'video' | 'model'; file_name: string; content_type: string; size_bytes: number } }>(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(parsed.data.productId)}/assets/${encodeURIComponent(parsed.data.assetId)}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'uploaded_asset_validation_failed' ? 'The uploaded file did not pass verification. Try uploading it again.' : `Could not verify the uploaded file (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return result.data;
}

export async function removeProductAsset(productId: string, assetId: string) {
  const parsed = z.object({ productId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ productId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid product media.' };
  const { store } = await getContext();
  const result = await api(`/stores/${encodeURIComponent(store.id)}/products/${encodeURIComponent(parsed.data.productId)}/assets/${encodeURIComponent(parsed.data.assetId)}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove product media (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${parsed.data.productId}`);
  return { ok: true as const };
}

export async function uploadProductVariantImage(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().safeParse(formData.get('productId')); const variantId = z.string().uuid().safeParse(formData.get('variantId'));
  if (!productId.success || !variantId.success) return { error: 'Save the product and variant before adding an image.' };
  const image = await imagePayload(formData); if (!image.ok) return { error: image.error };
  const { store } = await getContext(); const res = await api(`/stores/${store.id}/products/${productId.data}/variants/${variantId.data}/image`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: `Could not upload variant image (${res.error}).` };
  revalidatePath('/products'); return { success: 'Variant image saved.' };
}

export async function deleteProduct(formData: FormData) {
  const { store } = await getContext();
  const id = z.string().uuid().parse(formData.get('productId'));
  await api(`/stores/${store.id}/products/${id}`, { method: 'DELETE' });
  revalidatePath('/products');
}

export async function saveCollection(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().optional().safeParse(formData.get('collectionId') || undefined);
  let productIds: unknown;
  try { productIds = JSON.parse(String(formData.get('productIds') ?? '[]')); } catch { return { error: 'Selected products could not be read.' }; }
  const parsed = z.object({ title: z.string().trim().min(1).max(255), handle: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120), description: z.string().max(20000), status: z.enum(['draft','active']), productIds: z.array(z.string().uuid()).max(500) }).safeParse({ title: formData.get('title'), handle: formData.get('handle'), description: formData.get('description') ?? '', status: formData.get('status'), productIds });
  if (!productId.success || !parsed.success) return { error: 'Check the collection details and selected products.' };
  const { store } = await getContext(); const body = parsed.data;
  const result = await api<{ id: string }>(`/stores/${store.id}/collections${productId.data ? `/${productId.data}` : ''}`, { method: productId.data ? 'PATCH' : 'POST', body });
  if (!result.ok) return { error: result.error === 'conflict' ? 'A collection already uses that URL.' : `Could not save collection (${result.error}).` };
  revalidatePath('/collections'); revalidatePath('/shop');
  return { success: 'Collection saved.', collectionId: productId.data ?? result.data.id };
}

export async function deleteCollection(formData: FormData) {
  const id = z.string().uuid().parse(formData.get('collectionId')); const { store } = await getContext();
  const result = await api(`/stores/${store.id}/collections/${id}`, { method: 'DELETE' });
  revalidatePath('/collections');
  redirect(`/collections?${result.ok ? 'deleted=1' : `error=${encodeURIComponent(result.error)}`}`);
}

export async function uploadProductImage(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const position = z.coerce.number().int().min(0).max(6).default(0).safeParse(formData.get('position') ?? 0);
  if (!position.success) return { error: 'Choose one of the seven image positions.' };
  let productId = z.string().uuid().safeParse(formData.get('productId'));
  const { store } = await getContext();
  if (!productId.success && formData.get('productId')) return { error: 'Invalid product.' };
  if (!productId.success) {
    const title = z.string().trim().max(255).safeParse(formData.get('title'));
    const rawPrice = String(formData.get('price') ?? '0');
    const priceCents = toCents(rawPrice);
    const base = (title.success && title.data ? title.data : 'Untitled product').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'untitled-product';
    const handle = `${base}-${crypto.randomUUID().slice(0, 8)}`;
    const created = await api<{ id: string }>(`/stores/${store.id}/products`, { method: 'POST', body: { title: title.success && title.data ? title.data : 'Untitled product', handle, status: 'draft', description: '', productType: 'physical', tags: [], priceCents: priceCents ?? 0, quantity: 0 } });
    if (!created.ok) return { error: `Could not prepare the product draft for images (${created.error}).` };
    productId = { success: true, data: created.data.id };
  }
  const res = await api<{ id: string }>(`/stores/${store.id}/products/${productId.data}/image?position=${position.data}`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the image (${res.error}).` };
  revalidatePath('/products');
  revalidatePath(`/products/${productId.data}`);
  return { success: 'Product image saved. Continue editing and save the product when ready.', productId: productId.data, imageId: res.data.id, imagePosition: position.data };
}

export async function reorderProductImages(productId: string, slots: (string | null)[]) {
  const parsed = z.object({ productId: z.string().uuid(), slots: z.array(z.string().uuid().nullable()).length(7) }).safeParse({ productId, slots });
  if (!parsed.success || new Set(parsed.data.slots.filter(Boolean)).size !== parsed.data.slots.filter(Boolean).length) return { ok: false as const, error: 'Invalid image order.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/products/${parsed.data.productId}/images/order`, { method: 'PUT', body: { slots: parsed.data.slots } });
  if (!result.ok) return { ok: false as const, error: `Could not reorder images (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${productId}`);
  return { ok: true as const };
}

export async function deleteProductGalleryImage(productId: string, imageId: string) {
  const parsed = z.object({ productId: z.string().uuid(), imageId: z.string().uuid() }).safeParse({ productId, imageId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid image.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/products/${productId}/images/${imageId}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove the image (${result.error}).` };
  revalidatePath('/products'); revalidatePath(`/products/${productId}`);
  return { ok: true as const };
}

export async function removeProductImage(_: FormState, formData: FormData): Promise<FormState> {
  const productId = z.string().uuid().safeParse(formData.get('productId'));
  if (!productId.success) return { error: 'Invalid product.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/products/${productId.data}/image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the image (${res.error}).` };
  revalidatePath('/products');
  return { success: 'Product image removed.' };
}

const customerSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  firstName: z.string().max(100).optional(),
  lastName: z.string().max(100).optional(),
  phone: z.string().trim().max(40).optional(),
  acceptsMarketing: z.string().optional(),
});

export async function createCustomer(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = customerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { store } = await getContext();
  const { acceptsMarketing, firstName, lastName, email, phone } = parsed.data;
  const res = await api(`/stores/${store.id}/customers`, {
    method: 'POST',
    body: { email, firstName: firstName || null, lastName: lastName || null, phone: phone || null, acceptsMarketing: acceptsMarketing === 'on' },
  });
  if (!res.ok) return { error: res.status === 409 ? 'A customer with that email already exists.' : `Could not save the customer (${res.error}).` };
  revalidatePath('/customers');
  return { success: 'Customer added.' };
}

export async function saveSettings(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({ name:z.string().trim().min(1).max(120), timezone:z.string().trim().min(1).max(100), locale:z.string().trim().min(2).max(35), country:z.string().regex(/^[A-Za-z]{2}$/).transform(value=>value.toUpperCase()), currency:z.string().regex(/^[A-Za-z]{3}$/).transform(value=>value.toUpperCase()) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Check the store name, country, currency, timezone and language format.' };
  const res = await api(`/stores/${store.id}/settings`, { method: 'PATCH', body: parsed.data });
  if (!res.ok) return { error: `Could not save settings (${res.error}). Check the store details.` };
  revalidatePath('/settings');
  revalidatePath('/dashboard');
  return { success: 'Settings saved.' };
}

export async function saveStoreSettings(_: FormState, formData: FormData): Promise<FormState> {
  const section = z.string().safeParse(formData.get('section'));
  if (!section.success || !Object.hasOwn(SETTINGS_SECTIONS, section.data)) return { error: 'Choose a valid settings section.' };
  const sectionKey = section.data as StoreSettingsSection;
  const definition = SETTINGS_SECTIONS[sectionKey];
  if (!definition) return { error: 'Choose a valid settings section.' };
  const fields = definition.groups.flatMap((group) => group.fields);
  const values: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = formData.getAll(field.key).at(-1);
    values[field.key] = field.type === 'checkbox' ? raw === 'true' : typeof raw === 'string' ? raw.trim() : '';
  }
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/settings/${sectionKey}`, { method: 'PUT', body: { values } });
  if (!res.ok) return { error: `Could not save ${definition.title.toLowerCase()} settings (${res.error}).` };
  revalidatePath(`/settings/${sectionKey}`);
  revalidatePath('/settings');
  return { success: 'Settings saved.' };
}

function locationPayload(formData: FormData) {
  return z.object({
    name: z.string().trim().min(1).max(120),
    line1: z.string().max(200), line2: z.string().max(200), city: z.string().max(120),
    region: z.string().max(120), postalCode: z.string().max(32), countryCode: z.string().length(2),
    isDefault: z.boolean(), active: z.boolean(),
  }).safeParse({
    name: formData.get('name'), line1: formData.get('line1'), line2: formData.get('line2'),
    city: formData.get('city'), region: formData.get('region'), postalCode: formData.get('postalCode'),
    countryCode: formData.get('countryCode'), isDefault: formData.get('isDefault') === 'on', active: formData.get('active') === 'on',
  });
}

export async function createLocation(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = locationPayload(formData);
  if (!parsed.success) return { error: 'Enter a location name and a two-letter country code.' };
  const { name, isDefault, active, ...fields } = parsed.data;
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/locations`, { method: 'POST', body: {
    name, isDefault, active, address: { line1: fields.line1, line2: fields.line2, city: fields.city, region: fields.region, postalCode: fields.postalCode, countryCode: fields.countryCode },
  } });
  if (!res.ok) return { error: `Could not create location (${res.error}).` };
  revalidatePath('/settings/locations');
  revalidatePath('/settings/shipping');
  return { success: 'Location added.' };
}

export async function saveLocation(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().safeParse(formData.get('locationId'));
  const parsed = locationPayload(formData);
  if (!id.success || !parsed.success) return { error: 'Check the location name and country code.' };
  const { name, isDefault, active, ...fields } = parsed.data;
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/locations/${id.data}`, { method: 'PUT', body: {
    name, isDefault, active, address: { line1: fields.line1, line2: fields.line2, city: fields.city, region: fields.region, postalCode: fields.postalCode, countryCode: fields.countryCode },
  } });
  if (!res.ok) return { error: `Could not save location (${res.error}).` };
  revalidatePath('/settings/locations');
  revalidatePath('/settings/shipping');
  return { success: 'Location saved.' };
}

export async function saveContactSettings(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const value = (name: string) => {
    const field = formData.get(name);
    return typeof field === 'string' ? field.trim() || null : null;
  };
  const res = await api(`/stores/${store.id}/settings/contact`, {
    method: 'PUT',
    body: { email: value('email'), phone: value('phone'), address: value('address'), showOnStorefront: formData.get('showOnStorefront') === 'on' },
  });
  if (!res.ok) return { error: `Could not save contact details (${res.error}). Check the email and field lengths.` };
  revalidatePath('/settings');
  return { success: 'Contact details saved.' };
}

export async function savePolicy(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('policyId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid policy.' };
  const res = await api(`/stores/${store.id}/policies${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: {
      title: formData.get('title'),
      body: formData.get('body'),
      ...(!id && { kind: formData.get('kind'), handle: formData.get('handle') }),
    },
  });
  if (!res.ok) return { error: res.status === 409
    ? 'That policy or URL already exists.'
    : `Could not save policy (${res.error}). Check the title, URL and content.` };
  revalidatePath('/settings/policies');
  return { success: 'Draft saved. Publish the saved draft to make it visible.' };
}

export async function changePolicy(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({
    policyId: z.string().uuid(),
    operation: z.enum(['publish', 'unpublish', 'delete']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid policy operation.' };
  const { policyId, operation } = parsed.data;
  const res = await api(`/stores/${store.id}/policies/${policyId}${operation === 'delete' ? '' : `/${operation}`}`, {
    method: operation === 'delete' ? 'DELETE' : 'POST',
  });
  if (!res.ok) return { error: res.error === 'incomplete_policy'
    ? 'Add policy text and replace every template placeholder before publishing.'
    : `Could not ${operation} policy (${res.error}).` };
  revalidatePath('/settings/policies');
  return { success: operation === 'delete' ? 'Policy deleted.' : operation === 'publish' ? 'Saved draft published.' : 'Policy unpublished.' };
}

export async function installPlatformApp(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ slug:z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), permissions:z.string(), permissionApproval:z.literal('on') }).safeParse({slug:formData.get('slug'),permissions:formData.get('permissions'),permissionApproval:formData.get('permissionApproval')});
  if (!parsed.success) return {error:'Choose a valid application and review its requested permissions.'};
  let permissions: string[];
  try { const value:unknown=JSON.parse(parsed.data.permissions); if (!Array.isArray(value)||value.some((entry)=>typeof entry!=='string')) return {error:'Application permissions are invalid.'}; permissions=value; }
  catch { return {error:'Application permissions are invalid.'}; }
  const {store}=await getContext();
  const result=await api(`/stores/${store.id}/apps/${encodeURIComponent(parsed.data.slug)}/install`,{method:'POST',body:{permissions,permissionApproval:true}});
  if (!result.ok) return {error:result.status===409?'This app is already installed.':result.status===402?'This app requires a paid plan before it can be installed.':`Could not install this app (${result.error}).`};
  revalidatePath('/apps'); revalidatePath('/apps/installed'); revalidatePath(`/apps/${parsed.data.slug}`);
  return {success:'App installed. Open its workspace to configure it.'};
}

export async function saveAppSettings(_: FormState, formData: FormData): Promise<FormState> {
  const parsed=z.object({slug:z.string(),installationId:z.string().uuid()}).safeParse({slug:formData.get('slug'),installationId:formData.get('installationId')});
  if(!parsed.success)return{error:'Invalid application installation.'};
  const values=(key:string)=>formData.get(key)==='on';
  const text=(key:string)=>String(formData.get(key)??'').trim();
  const number=(key:string,fallback=0)=>{const value=Number(formData.get(key));return Number.isFinite(value)?value:fallback;};
  const settingsBySlug:Record<string,Record<string,unknown>>=({
    'snap-reviews':{moderation:values('moderation'),verifiedPurchaseOnly:values('verifiedPurchaseOnly'),requestDelayDays:number('requestDelayDays',7)},
    wishlist:{wishlistEnabled:values('wishlistEnabled'),guestListsEnabled:values('guestListsEnabled')},
    'product-bundles':{bundlesEnabled:values('bundlesEnabled'),placement:text('placement')},
    'upsell-cross-sell':{offersEnabled:values('offersEnabled'),placement:text('placement')},
    'back-in-stock':{alertsEnabled:values('alertsEnabled'),requireEmailConsent:values('requireEmailConsent')},
    'snap-email-marketing':{providerStatus:'not_connected',consentRequired:true},
    'whatsapp-notifications':{providerStatus:'not_connected',optInRequired:true},
    'snap-order-tracking':{trackingPageEnabled:values('trackingPageEnabled')},
    'loyalty-rewards':{pointsPerCurrencyUnit:number('pointsPerCurrencyUnit',1),redemptionEnabled:values('redemptionEnabled'),pointsPerReward:number('pointsPerReward',100)},
    'snap-seo':{defaultTitleSuffix:text('defaultTitleSuffix'),autoGenerateDescriptions:values('autoGenerateDescriptions')},
    'snap-image-optimizer':{outputFormat:text('outputFormat'),quality:number('quality',82),autoOptimizeUploads:values('autoOptimizeUploads')},
    'returns-exchanges':{returnWindowDays:number('returnWindowDays',30),requireApproval:values('requireApproval'),exchangesEnabled:values('exchangesEnabled')},
  });
  const settings=settingsBySlug[parsed.data.slug];
  if(!settings)return{error:'Settings are not available for this application.'};
  const {store}=await getContext();
  const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/settings`,{method:'PUT',body:{settings}});
  if(!result.ok)return{error:`Could not save application settings (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');
  return{success:'Application settings saved.'};
}

export async function createAppRecord(_: FormState, formData: FormData): Promise<FormState> {
  const parsed=z.object({slug:z.string(),installationId:z.string().uuid(),recordType:z.string().min(1).max(60),title:z.string().trim().min(1).max(180),status:z.string().min(1).max(60)}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Check the application record details and try again.'};
  const value=(key:string)=>String(formData.get(key)??'').trim();
  const numeric=(key:string)=>{const raw=value(key);return raw===''?null:Number(raw);};
  const orderNumber=value('orderNumber')||parsed.data.title;
  const common:Record<string,Record<string,unknown>>={
    'snap-reviews':{productId:value('productId'),customerEmail:value('customerEmail'),rating:numeric('rating'),review:value('review')},
    wishlist:{product:value('product'),customerEmail:value('customerEmail'),valueCents:numeric('valueCents')},
    'product-bundles':{products:value('products').split(',').map((product)=>product.trim()).filter(Boolean),priceCents:numeric('priceCents'),compareAtCents:numeric('compareAtCents')},
    'upsell-cross-sell':{product:value('product'),placement:value('placement'),discountPercent:numeric('discountPercent')},
    'back-in-stock':{product:parsed.data.title,customerEmail:value('customerEmail'),consent:formData.get('consent')==='on'},
    'snap-email-marketing':{subject:value('subject'),segment:value('segment'),content:value('content')},
    'whatsapp-notifications':{templateCategory:value('templateCategory'),message:value('message'),providerTemplateName:value('providerTemplateName')||null},
    'snap-order-tracking':{orderNumber,carrier:value('carrier'),trackingNumber:value('trackingNumber')},
    'loyalty-rewards':{points:numeric('points'),reward:value('reward'),customerEmail:value('customerEmail')},
    'snap-seo':{path:value('path'),seoTitle:value('seoTitle'),metaDescription:value('metaDescription'),redirectTo:value('redirectTo')},
    'snap-image-optimizer':{imageUrl:value('imageUrl'),originalBytes:numeric('originalBytes')},
    'returns-exchanges':{orderNumber,reason:value('reason'),resolution:value('resolution')},
  };
  const data=common[parsed.data.slug];if(!data)return{error:'This application does not support that operation.'};
  const {store}=await getContext();
  const title=['snap-order-tracking','returns-exchanges'].includes(parsed.data.slug)?`Order #${orderNumber}`:parsed.data.title;
  const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/records`,{method:'POST',body:{recordType:parsed.data.recordType,title,status:parsed.data.status,data}});
  if(!result.ok)return{error:`Could not save the application record (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');
  return{success:'Saved to the application workspace.'};
}

export async function optimizeAppImage(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({imageId:z.string().uuid()}).safeParse({imageId:formData.get('imageId')});if(!parsed.success)return{error:'Choose a valid product image.'};
  const {store}=await getContext();const result=await api<{bytesSaved:number}>(`/stores/${store.id}/apps/snap-image-optimizer/images/${parsed.data.imageId}/optimize`,{method:'POST',body:{}});
  if(!result.ok)return{error:result.error==='image_optimizer_not_active'?'Configure and activate Snap Image Optimizer first.':`Image optimization failed (${result.error}).`};
  revalidatePath('/apps/snap-image-optimizer/settings');revalidatePath('/apps/snap-image-optimizer');revalidatePath('/products');
  return{success:`Image optimized. ${result.data.bytesSaved.toLocaleString()} bytes saved.`};
}

export async function saveSeoMetadata(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({productId:z.string().uuid(),title:z.string().trim().max(70),description:z.string().trim().max(320),noIndex:z.enum(['on','off']).transform((value)=>value==='on')}).safeParse({productId:formData.get('productId'),title:formData.get('title'),description:formData.get('description'),noIndex:formData.get('noIndex')==='on'?'on':'off'});
  if(!parsed.success)return{error:'Enter a search title up to 70 characters and a description up to 320 characters.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/snap-seo/products/${parsed.data.productId}/metadata`,{method:'PUT',body:{title:parsed.data.title,description:parsed.data.description,noIndex:parsed.data.noIndex}});
  if(!result.ok)return{error:`Could not save product metadata (${result.error}).`};
  revalidatePath('/apps/snap-seo/settings');revalidatePath('/products');revalidatePath(`/shop/${encodeURIComponent(store.slug)}`);
  return{success:'Product metadata saved and included in its storefront page metadata.'};
}

export async function updateAppRecordStatus(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({slug:z.string(),recordId:z.string().uuid(),status:z.string().min(1).max(60)}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid record update.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/records/${parsed.data.recordId}`,{method:'PATCH',body:{status:parsed.data.status}});
  if(!result.ok)return{error:`Could not update record (${result.error}).`};
  revalidatePath(`/apps/${parsed.data.slug}/settings`);return{success:'Record status updated.'};
}

export async function setInstalledAppStatus(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({installationId:z.string().uuid(),slug:z.string(),status:z.enum(['installed','paused'])}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid app status change.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}/status`,{method:'POST',body:{status:parsed.data.status}});
  if(!result.ok)return{error:`Could not update app status (${result.error}).`};
  revalidatePath('/apps/installed');revalidatePath(`/apps/${parsed.data.slug}/settings`);return{success:parsed.data.status==='paused'?'App paused.':'App resumed.'};
}

export async function uninstallPlatformApp(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({installationId:z.string().uuid(),slug:z.string()}).safeParse(Object.fromEntries(formData));
  if(!parsed.success)return{error:'Invalid app installation.'};
  const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/installations/${parsed.data.installationId}`,{method:'DELETE'});
  if(!result.ok)return{error:`Could not uninstall app (${result.error}).`};
  revalidatePath('/apps');revalidatePath('/apps/installed');revalidatePath(`/apps/${parsed.data.slug}`);return{success:'App uninstalled.'};
}

export async function saveAppIntegration(_:FormState,formData:FormData):Promise<FormState>{
  const slug=String(formData.get('slug')??'');const {store}=await getContext();let body:Record<string,string>;
  if(slug==='snap-email-marketing'){
    const parsed=z.object({apiKey:z.string().trim().min(8).max(500),fromEmail:z.string().email().max(254),fromName:z.string().trim().min(1).max(120)}).safeParse({apiKey:formData.get('apiKey'),fromEmail:formData.get('fromEmail'),fromName:formData.get('fromName')});if(!parsed.success)return{error:'Enter a valid Resend API key, sender email and sender name.'};body=parsed.data;
  }else if(slug==='whatsapp-notifications'){
    const parsed=z.object({accessToken:z.string().trim().min(20).max(4000),phoneNumberId:z.string().trim().regex(/^\d{5,30}$/),graphVersion:z.string().regex(/^v\d+\.0$/)}).safeParse({accessToken:formData.get('accessToken'),phoneNumberId:formData.get('phoneNumberId'),graphVersion:formData.get('graphVersion')||'v26.0'});if(!parsed.success)return{error:'Enter a valid WhatsApp Cloud API token and phone number ID.'};body=parsed.data;
  }else if(slug==='snap-order-tracking'){
    const parsed=z.object({apiKey:z.string().trim().min(12).max(500)}).safeParse({apiKey:formData.get('apiKey')});if(!parsed.success)return{error:'Enter a valid AfterShip Tracking API key.'};body=parsed.data;
  }else return{error:'This application has no external provider connection.'};
  const result=await api<{integration:{status:string}}>(`/stores/${store.id}/apps/${slug}/integration`,{method:'PUT',body});if(!result.ok)return{error:result.status===422?'The provider could not verify these credentials. Check the key, permissions and sender setup.':`Could not connect provider (${result.error}).`};
  revalidatePath(`/apps/${slug}/settings`);revalidatePath('/apps/installed');return{success:'Provider verified and connected. The app is ready to use.'};
}

export async function disconnectAppIntegration(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({slug:z.enum(['snap-email-marketing','whatsapp-notifications','snap-order-tracking'])}).safeParse({slug:formData.get('slug')});if(!parsed.success)return{error:'Invalid provider connection.'};const {store}=await getContext();const result=await api(`/stores/${store.id}/apps/${parsed.data.slug}/integration`,{method:'DELETE'});if(!result.ok)return{error:`Could not disconnect provider (${result.error}).`};revalidatePath(`/apps/${parsed.data.slug}/settings`);revalidatePath('/apps/installed');return{success:'Provider credentials removed.'};
}

export async function sendAppCampaign(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({recordId:z.string().uuid(),slug:z.literal('snap-email-marketing')}).safeParse({recordId:formData.get('recordId'),slug:formData.get('slug')});if(!parsed.success)return{error:'Choose a valid campaign.'};const {store}=await getContext();const result=await api<{sent:number;status:string;failed?:number}>(`/stores/${store.id}/apps/email/campaigns/${parsed.data.recordId}/send`,{method:'POST',body:{}});if(!result.ok)return{error:result.error==='no_opted_in_email_recipients'?'No customers have opted in to email marketing yet.':`Campaign send failed (${result.error}).`};revalidatePath('/apps/snap-email-marketing/settings');return result.data.status==='sent'?{success:`Campaign accepted by Resend for ${result.data.sent} opted-in customers.`}:{error:`Resend accepted ${result.data.sent} messages and reported ${result.data.failed??0} failures. Review campaign status before retrying.`};
}

export async function sendWhatsAppTemplate(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({to:z.string().trim(),templateName:z.string().trim(),language:z.string().trim(),parameters:z.string(),consentConfirmed:z.literal('on')}).safeParse({to:formData.get('to'),templateName:formData.get('templateName'),language:formData.get('language'),parameters:formData.get('parameters')??'',consentConfirmed:formData.get('consentConfirmed')});if(!parsed.success)return{error:'Enter the recipient, approved template and confirm the customer opted in.'};const {store}=await getContext();const params=parsed.data.parameters.split('|').map((v)=>v.trim()).filter(Boolean);const result=await api<{status:string}>(`/stores/${store.id}/apps/whatsapp/messages`,{method:'POST',body:{to:parsed.data.to,templateName:parsed.data.templateName,language:parsed.data.language||'en_US',parameters:params,consentConfirmed:true}});if(!result.ok)return{error:`WhatsApp send failed (${result.error}).`};revalidatePath('/apps/whatsapp-notifications/settings');return{success:'WhatsApp accepted the approved template message.'};
}

export async function syncAfterShipTracking(_:FormState,formData:FormData):Promise<FormState>{
  const parsed=z.object({recordId:z.string().uuid()}).safeParse({recordId:formData.get('recordId')});if(!parsed.success)return{error:'Choose a valid shipment.'};const {store}=await getContext();const result=await api<{status:string;tag:string;checkpointCount:number}>(`/stores/${store.id}/apps/order-tracking/records/${parsed.data.recordId}/sync`,{method:'POST',body:{}});if(!result.ok)return{error:`Could not sync shipment (${result.error}).`};revalidatePath('/apps/snap-order-tracking/settings');return{success:`Tracking updated: ${result.data.tag} (${result.data.checkpointCount} checkpoints).`};
}

export async function unsubscribeCampaignEmail(_:FormState,formData:FormData):Promise<FormState>{
  const token=z.string().min(20).max(2048).safeParse(formData.get('token'));if(!token.success)return{error:'This unsubscribe link is invalid.'};try{const response=await fetch(`${process.env.NEXT_PUBLIC_API_URL??'http://localhost:4000'}/v1/public/apps/email/unsubscribe`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:token.data}),cache:'no-store'});if(!response.ok)return{error:'We could not update your email preferences. Please try again.'};return{success:'You have been unsubscribed from these marketing emails.'};}catch{return{error:'The unsubscribe service is temporarily unavailable.'};}
}

export async function setPolicyFooterVisibility(policyId: string, visible: boolean): Promise<{ ok: boolean; error?: string }> {
  const id = z.string().uuid().safeParse(policyId);
  if (!id.success) return { ok: false, error: 'Invalid policy.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/policies/${id.data}/footer-visibility`, { method: 'PATCH', body: { visible } });
  if (!res.ok) return { ok: false, error: `Could not update policy visibility (${res.error}).` };
  revalidatePath('/online-store/editor');
  revalidatePath('/settings/policies');
  return { ok: true };
}

export async function createSnapbotConversation(): Promise<{ ok: true; id: string; title: string } | { ok: false; error: string }> {
  const { store } = await getContext();
  const result = await api<{ id: string; title: string }>(`/stores/${store.id}/snapbot/conversations`, { method: 'POST', body: {} });
  return result.ok ? { ok: true, ...result.data } : { ok: false, error: result.error };
}

export async function getSnapbotMessages(conversationId: string): Promise<{ ok: true; items: { id: string; role: 'user' | 'assistant'; content: string; created_at: string }[] } | { ok: false; error: string }> {
  const id = z.string().uuid().safeParse(conversationId);
  if (!id.success) return { ok: false, error: 'Invalid conversation.' };
  const { store } = await getContext();
  const result = await api<{ items: { id: string; role: 'user' | 'assistant'; content: string; created_at: string }[] }>(`/stores/${store.id}/snapbot/conversations/${id.data}/messages`);
  return result.ok ? { ok: true, items: result.data.items } : { ok: false, error: result.error };
}

export async function sendSnapbotMessage(conversationId: string, content: string): Promise<{ ok: true; message: { id: string; role: 'assistant'; content: string; created_at: string }; creditsUsed: number } | { ok: false; error: string }> {
  const parsed = z.object({ conversationId: z.string().uuid(), content: z.string().trim().min(1).max(12000) }).safeParse({ conversationId, content });
  if (!parsed.success) return { ok: false, error: 'Enter a message before sending.' };
  const { store } = await getContext();
  const result = await api<{ message: { id: string; role: 'assistant'; content: string; created_at: string }; creditsUsed: number }>(`/stores/${store.id}/snapbot/conversations/${parsed.data.conversationId}/messages`, { method: 'POST', body: { content: parsed.data.content } });
  return result.ok ? { ok: true, ...result.data } : { ok: false, error: result.error };
}

export async function createRole(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/roles`, {
    method: 'POST', body: { name: formData.get('name'), permissions: formData.getAll('permissions') },
  });
  if (!res.ok) return { error: `Could not create role (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: 'Role created.' };
}

export async function inviteStaff(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const origin = process.env.NEXT_PUBLIC_WEB_URL;
  if (!origin) return { error: 'Invitation links are temporarily unavailable. Please try again later.' };
  const res = await api<{ token: string }>(`/stores/${store.id}/invitations`, {
    method: 'POST', body: { email: formData.get('email'), roleId: formData.get('roleId') },
  });
  if (!res.ok) return { error: `Could not create invitation (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: `Copy this private link and send it to the invited person: ${origin.replace(/\/$/, '')}/invite/${res.data.token}` };
}

export async function revokeInvitation(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('invitationId'));
  if (!id.success) return { error: 'Invalid invitation.' };
  const res = await api(`/stores/${store.id}/invitations/${id.data}/revoke`, { method: 'POST' });
  if (!res.ok) return { error: `Could not revoke invitation (${res.error}).` };
  revalidatePath('/settings/staff');
  revalidatePath('/settings/users');
  return { success: 'Invitation revoked.' };
}

export async function acceptInvitation(_: FormState, formData: FormData): Promise<FormState> {
  const res = await api<{ storeId: string }>('/invitations/accept', { method: 'POST', body: { token: formData.get('token') } });
  if (!res.ok) return { error: `Unable to accept invitation (${res.error}). Sign in with the verified email address that was invited.` };
  (await cookies()).set(STORE_COOKIE, res.data.storeId, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
  redirect('/dashboard');
}

export async function addDomain(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/domains`, { method: 'POST', body: { hostname: formData.get('hostname') } });
  if (!res.ok) return { error: `Could not add domain (${res.error}).` };
  revalidatePath('/settings/domains');
  return { success: 'Domain added. Add its DNS verification record below.' };
}

export async function verifyDomain(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('domainId'));
  if (!id.success) return { error: 'Invalid domain.' };
  const res = await api(`/stores/${store.id}/domains/${id.data}/verify`, { method: 'POST' });
  if (!res.ok) return { error: `Ownership verification failed (${res.error}). Check the TXT record and try again.` };
  revalidatePath('/settings/domains');
  return { success: 'Domain ownership verified. Hosting and TLS are not provisioned.' };
}

const shippingZoneSchema = z.object({ id: z.string().uuid().optional(), name: z.string().trim().min(1).max(120), countryCodes: z.string().trim(), regions: z.string().trim(), active: z.boolean() });
const optionalPrice = z.string().refine((v) => !v || toCents(v) !== null, 'Enter a valid amount');
const optionalInteger = z.preprocess((v) => v === '' ? null : v, z.coerce.number().int().min(0).nullable());
const rateSchema = z.object({ zoneId: z.string().uuid(), name: z.string().trim().min(1).max(120), rateType: z.enum(['flat', 'free', 'price', 'weight']), price: z.string().refine((v) => toCents(v) !== null, 'Enter a valid amount'), minOrder: optionalPrice, maxOrder: optionalPrice, minWeight: optionalInteger, maxWeight: optionalInteger, deliveryEstimate: z.string().max(200), active: z.boolean() });

export async function saveShippingZone(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = shippingZoneSchema.safeParse({ id: formData.get('id') || undefined, name: formData.get('name'), countryCodes: formData.get('countryCodes'), regions: formData.get('regions'), active: formData.get('active') === 'on' });
  if (!parsed.success) return { error: 'Enter a zone name and comma-separated country codes.' };
  const { store } = await getContext();
  const { id, ...v } = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/zones${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body: { name: v.name, countryCodes: v.countryCodes ? v.countryCodes.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean) : [], regions: v.regions ? v.regions.split(',').map((s) => s.trim()).filter(Boolean) : [], active: v.active } });
  if (!res.ok) return { error: res.status === 409 ? 'An active zone already covers one of those countries.' : `Could not save shipping zone (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Shipping zone saved.' };
}

export async function deleteShippingRecord(formData: FormData) {
  const kind = z.enum(['zones', 'rates', 'packages']).parse(formData.get('kind'));
  const id = z.string().uuid().parse(formData.get('id'));
  const { store } = await getContext();
  await api(`/stores/${store.id}/shipping/${kind}/${id}`, { method: 'DELETE' });
  revalidatePath('/settings/shipping');
}

export async function saveShippingRate(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = rateSchema.safeParse({ zoneId: formData.get('zoneId'), name: formData.get('name'), rateType: formData.get('rateType'), price: formData.get('price'), minOrder: formData.get('minOrder') ?? '', maxOrder: formData.get('maxOrder') ?? '', minWeight: formData.get('minWeight') ?? '', maxWeight: formData.get('maxWeight') ?? '', deliveryEstimate: formData.get('deliveryEstimate'), active: formData.get('active') === 'on' });
  if (!parsed.success) return { error: 'Check the rate details and amount.' };
  const { store } = await getContext(); const v = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/zones/${v.zoneId}/rates`, { method: 'POST', body: { name: v.name, rateType: v.rateType, priceCents: v.rateType === 'free' ? 0 : toCents(v.price), minOrderCents: v.minOrder ? toCents(v.minOrder) : null, maxOrderCents: v.maxOrder ? toCents(v.maxOrder) : null, minWeightGrams: v.minWeight, maxWeightGrams: v.maxWeight, deliveryEstimate: v.deliveryEstimate, active: v.active } });
  if (!res.ok) return { error: `Could not save rate (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Shipping rate added.' };
}

export async function createShippingPackage(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ name: z.string().trim().min(1).max(120), packageType: z.enum(['box','envelope','soft_pack','other']), length: z.coerce.number().int().min(0), width: z.coerce.number().int().min(0), height: z.coerce.number().int().min(0), weight: z.coerce.number().int().min(0), isDefault: z.boolean() }).safeParse({ name: formData.get('name'), packageType: formData.get('packageType'), length: formData.get('length'), width: formData.get('width'), height: formData.get('height'), weight: formData.get('weight'), isDefault: formData.get('isDefault') === 'on' });
  if (!parsed.success) return { error: 'Check package name, dimensions and weight.' };
  const { store } = await getContext(); const v = parsed.data;
  const res = await api(`/stores/${store.id}/shipping/packages`, { method: 'POST', body: { name: v.name, packageType: v.packageType, lengthMm: v.length, widthMm: v.width, heightMm: v.height, weightGrams: v.weight, isDefault: v.isDefault, active: true } });
  if (!res.ok) return { error: `Could not add package (${res.error}).` };
  revalidatePath('/settings/shipping'); return { success: 'Package added.' };
}

export async function saveNavigationMenu(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().optional().safeParse(formData.get('menuId') || undefined);
  const body = z.object({ name: z.string().trim().min(1).max(80), location: z.enum(['main', 'footer', 'customer', 'mobile', 'custom']), isPrimary: z.boolean(), items: z.string().max(100000) }).safeParse({ name: formData.get('name'), location: formData.get('location'), isPrimary: formData.get('isPrimary') === 'on', items: formData.get('items') });
  if (!id.success || !body.success) return { error: 'Check the menu details.' };
  let items: unknown; try { items = JSON.parse(body.data.items); } catch { return { error: 'Menu items could not be read.' }; }
  if (!Array.isArray(items)) return { error: 'Menu items must be a list.' };
  const { store } = await getContext(); const menuId = id.data;
  const res = await api(`/stores/${store.id}/navigation-menus${menuId ? `/${menuId}` : ''}`, { method: menuId ? 'PUT' : 'POST', body: { name: body.data.name, location: body.data.location, isPrimary: body.data.isPrimary, items } });
  if (!res.ok) return { error: `Could not save menu (${res.error}).` };
  revalidatePath('/settings/navigation'); return { success: 'Menu saved.' };
}

export async function deleteNavigationMenu(formData: FormData) {
  const id = z.string().uuid().parse(formData.get('menuId')); const { store } = await getContext();
  await api(`/stores/${store.id}/navigation-menus/${id}`, { method: 'DELETE' }); revalidatePath('/settings/navigation');
}

export async function saveThemeEditorConfig(config: unknown, expectedVersion: number, description = 'Draft saved') {
  const parsed = z.object({ expectedVersion: z.number().int().min(0), description: z.string().trim().max(240) }).safeParse({ expectedVersion, description });
  if (!parsed.success) return { ok: false as const, error: 'The editor state could not be saved.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; version: number }>(`/stores/${store.id}/theme-editor/config`, { method: 'PUT', body: { ...parsed.data, config } });
  if (!result.ok) return { ok: false as const, error: result.status === 409 ? 'This theme changed in another session. Reload the editor before saving.' : `Could not save the theme draft (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const, version: result.data.version };
}

export async function getThemeEditorConfig() {
  const { store } = await getContext();
  return api<{ theme: { id: string; slug: string; version: string }; config: { contractVersion: number; themeId: string; themeVersion: string; settings: Record<string, unknown>; templates: Record<string, { name?: string; sections: unknown[] }>; sectionGroups: Record<string, unknown>; appEmbeds: unknown[]; sourceVersion: number; metadata: Record<string, unknown> } | null; version: number; publishedVersion: number | null; publishedAt: string | null; migrationWarnings: string[] }>(`/stores/${store.id}/theme-editor/config`);
}

export async function getThemeEditorRevisions() {
  const { store } = await getContext();
  const result = await api<{ items: { id: string; revision_number: number; revision_type: 'draft'|'published'|'restored'; description: string; created_at: string }[] }>(`/stores/${store.id}/theme-editor/revisions`);
  return result.ok ? result.data.items : [];
}

export async function restoreThemeEditorRevision(revisionId: string) {
  const parsed = z.string().uuid().safeParse(revisionId); if (!parsed.success) return { ok: false as const, error: 'Choose a valid theme revision.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; version: number }>(`/stores/${store.id}/theme-editor/revisions/${parsed.data}/restore`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: `Could not restore this revision (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const, version: result.data.version };
}

export async function saveEditorNavigationMenu(items: { id: string; label: string; href: string; type: 'home'|'product'|'collection'|'category'|'page'|'blog'|'article'|'external'|'custom'; children: unknown[] }[]) {
  const parsed = z.array(z.object({ id: z.string().uuid(), label: z.string().trim().min(1).max(80), href: z.string().trim().min(1).max(500), type: z.enum(['home','product','collection','category','page','blog','article','external','custom']), children: z.array(z.unknown()).max(100).default([]) })).max(100).safeParse(items);
  if (!parsed.success) return { ok: false as const, error: 'Check menu labels and destinations.' };
  const { store } = await getContext();
  const existing = await api<{ items: { id: string; name: string; location: string; is_primary: boolean }[] }>(`/stores/${store.id}/navigation-menus`);
  if (!existing.ok) return { ok: false as const, error: `Could not load the store menu (${existing.error}).` };
  const primary = existing.data.items.find((menu) => menu.is_primary && menu.location === 'main') ?? existing.data.items.find((menu) => menu.location === 'main');
  const body = { name: primary?.name ?? 'Main menu', location: 'main', isPrimary: true, items: parsed.data };
  const saved = await api(`/stores/${store.id}/navigation-menus${primary ? `/${primary.id}` : ''}`, { method: primary ? 'PUT' : 'POST', body });
  if (!saved.ok) return { ok: false as const, error: `Could not save the header menu (${saved.error}).` };
  revalidatePath('/settings/navigation'); revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true as const };
}

export async function dismissOptionalSetupTask(_: FormState, formData: FormData): Promise<FormState> {
  const taskId = z.enum(['custom_domain']).safeParse(formData.get('taskId'));
  if (!taskId.success) return { error: 'Invalid setup task.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/setup-checklist/${taskId.data}/dismiss`, { method: 'POST' });
  if (!res.ok) return { error: `Could not dismiss this suggestion (${res.error}).` };
  revalidatePath('/dashboard'); return { success: 'Suggestion dismissed.' };
}

export async function saveStorefront(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront`, {
    method: 'PUT', body: { headline: formData.get('headline'), description: formData.get('description') },
  });
  if (!res.ok) return { error: `Could not save storefront (${res.error}).` };
  revalidatePath('/online-store');
  return { success: 'Draft saved. Publish it to make it visible.' };
}

async function imagePayload(formData: FormData): Promise<{ ok: true; data: { data: string; alt: string } } | { ok: false; error: string }> {
  const file = formData.get('image');
  const alt = z.string().trim().max(160).safeParse(formData.get('alt'));
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Choose a PNG, JPEG or WebP image.' };
  if (file.size > 3 * 1024 * 1024) return { ok: false, error: 'Choose an image no larger than 3 MB.' };
  if (!alt.success) return { ok: false, error: 'Image description must be 160 characters or fewer.' };
  return { ok: true, data: { data: Buffer.from(await file.arrayBuffer()).toString('base64'), alt: alt.data } };
}

export async function uploadStorefrontHero(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/hero-image`, {
    method: 'POST', body: image.data,
  });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'The image could not be processed. Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the image (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { success: 'Banner image uploaded to the draft and shown in the editor preview.' };
}

export async function getThemePreviewProduct(productId: string) {
  if (!z.string().uuid().safeParse(productId).success) return null;
  const { store } = await getContext();
  type Detail = import('@/lib/theme-preview').PreviewProductDetail;
  const result = await api<{
    product: Pick<Detail['product'], 'title' | 'description' | 'vendor' | 'product_type' | 'tags'> & { handle: string; status: string };
    variants: (Omit<Detail['product']['variants'][number], 'available'> & { quantity: string | number })[];
    images: NonNullable<Detail['product']['images']>;
  }>(`/stores/${store.id}/products/${productId}`);
  if (!result.ok || result.data.product.status !== 'active') return null;
  const { product, variants, images } = result.data;
  const { handle, title, description, vendor, product_type, tags } = product;
  return {
    handle,
    product: {
      title, description, vendor, product_type, tags, images,
      price_cents: variants[0]?.price_cents ?? null,
      image_id: images[0]?.id ?? null, image_alt: images[0]?.alt ?? null,
      variants: variants.map(({ id, title, sku, price_cents, compare_at_price_cents, options, quantity, image_id, image_alt }) => ({
        id, title, sku, price_cents, compare_at_price_cents, options, available: Number(quantity), image_id, image_alt,
      })),
    },
  } satisfies Detail;
}

export async function listStorefrontMedia(mediaType: 'image' | 'video', query: string) {
  const search = z.object({ mediaType: z.enum(['image', 'video']), query: z.string().trim().max(120) }).safeParse({ mediaType, query });
  if (!search.success) return { ok: false as const, error: 'Search text is too long.' };
  const { store } = await getContext();
  const params = new URLSearchParams(search.data);
  const response = await api<{ items: { id: string; name: string; alt: string; url: string }[] }>(`/stores/${store.id}/storefront/media?${params}`);
  return response.ok ? { ok: true as const, items: response.data.items } : { ok: false as const, error: 'Could not load storefront media.' };
}

export async function prepareStorefrontMediaUpload(input: { usage: 'hero' | 'logo' | 'section'; mediaType: 'image' | 'video'; fileName: string; contentType: string; sizeBytes: number; alt?: string }) {
  const parsed = z.object({ usage: z.enum(['hero','logo','section']), mediaType: z.enum(['image','video']), fileName: z.string().trim().min(1).max(180), contentType: z.string().max(120), sizeBytes: z.number().int().positive(), alt: z.string().max(160).optional().default('') }).safeParse(input);
  if (!parsed.success) return { ok: false as const, error: 'Choose a supported image or video file.' };
  const { store } = await getContext();
  const result = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${store.id}/storefront/media/upload-url`, { method: 'POST', body: parsed.data });
  if (!result.ok) return { ok: false as const, error: result.error === 'google_storage_not_configured' ? 'Google Cloud Storage is not configured on the API yet.' : result.error === 'unsupported_image_file' ? 'Choose a PNG, JPEG or WebP image under 3 MB.' : result.error === 'unsupported_video_file' ? 'Choose an MP4 or WebM video under 500 MB.' : `Could not prepare the upload (${result.error}).` };
  return { ok: true as const, ...result.data };
}

export async function completeStorefrontMediaUpload(assetId: string) {
  const parsed = z.string().uuid().safeParse(assetId);
  if (!parsed.success) return { ok: false as const, error: 'Invalid media upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; usage: string; mediaType: 'image' | 'video'; fileName: string; contentType: string; alt: string; url: string } }>(`/stores/${store.id}/storefront/media/${parsed.data}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: result.error === 'invalid_image' ? 'The image could not be read. Try a valid PNG, JPEG or WebP file.' : `Could not verify the upload (${result.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true as const, ...result.data.asset };
}

export async function removeStorefrontMedia(assetId: string) {
  const parsed = z.string().uuid().safeParse(assetId);
  if (!parsed.success) return { ok: false as const, error: 'Invalid media file.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/storefront/media/${parsed.data}`, { method: 'DELETE' });
  if (!result.ok) return { ok: false as const, error: `Could not remove media (${result.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true as const };
}

export async function prepareCollectionImageUpload(collectionId: string, input: { fileName: string; contentType: string; sizeBytes: number; alt: string }) {
  const parsed = z.object({ collectionId: z.string().uuid(), fileName: z.string().trim().min(1).max(180), contentType: z.enum(['image/png','image/jpeg','image/webp']), sizeBytes: z.number().int().positive().max(3 * 1024 * 1024), alt: z.string().max(160) }).safeParse({ collectionId, ...input });
  if (!parsed.success) return { ok: false as const, error: 'Choose a PNG, JPEG or WebP image under 3 MB.' };
  const { store } = await getContext();
  const result = await api<{ assetId: string; uploadUrl: string; contentType: string }>(`/stores/${store.id}/collections/${parsed.data.collectionId}/image/upload-url`, { method: 'POST', body: { fileName: parsed.data.fileName, contentType: parsed.data.contentType, sizeBytes: parsed.data.sizeBytes, alt: parsed.data.alt } });
  return result.ok ? { ok: true as const, ...result.data } : { ok: false as const, error: `Could not prepare the collection image (${result.error}).` };
}

export async function completeCollectionImageUpload(collectionId: string, assetId: string) {
  const parsed = z.object({ collectionId: z.string().uuid(), assetId: z.string().uuid() }).safeParse({ collectionId, assetId });
  if (!parsed.success) return { ok: false as const, error: 'Invalid collection image upload.' };
  const { store } = await getContext();
  const result = await api<{ ok: true; asset: { id: string; fileName: string; alt: string } }>(`/stores/${store.id}/collections/${parsed.data.collectionId}/image/${parsed.data.assetId}/complete`, { method: 'POST', body: {} });
  if (!result.ok) return { ok: false as const, error: `Could not verify the collection image (${result.error}).` };
  revalidatePath('/collections'); revalidatePath('/shop');
  return { ok: true as const, ...result.data.asset };
}

export async function removeCollectionImage(collectionId: string) {
  const parsed = z.string().uuid().safeParse(collectionId); if (!parsed.success) return { ok: false as const, error: 'Invalid collection.' };
  const { store } = await getContext(); const result = await api(`/stores/${store.id}/collections/${parsed.data}/image`, { method: 'DELETE' });
  return result.ok ? { ok: true as const } : { ok: false as const, error: `Could not remove collection image (${result.error}).` };
}

export async function removeStorefrontHero(): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/hero-image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the image (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { success: 'Banner image removed from the draft.' };
}

export async function uploadStorefrontLogo(_: FormState, formData: FormData): Promise<FormState> {
  const image = await imagePayload(formData);
  if (!image.ok) return { error: image.error };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/logo-image`, { method: 'POST', body: image.data });
  if (!res.ok) return { error: res.error === 'invalid_image' ? 'The image could not be processed. Use a valid PNG, JPEG or WebP under 16 megapixels.' : `Could not upload the logo (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { success: 'Logo uploaded to the draft and shown in the editor preview.' };
}

export async function removeStorefrontLogo(): Promise<FormState> {
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/logo-image`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not remove the logo (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { success: 'Logo removed from the draft.' };
}

export async function saveAnnouncement(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({ text: z.string().trim().max(180), motion: z.enum(['still', 'scroll']) })
    .safeParse({ text: formData.get('text'), motion: formData.get('motion') });
  if (!parsed.success) return { error: 'Check the announcement text and motion setting.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/announcement`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { error: `Could not save announcement (${res.error}).` };
  revalidatePath('/online-store');
  return { success: 'Announcement saved to your draft. Publish it to make it visible.' };
}

export async function saveStorefrontSections(sections: unknown, pageHandle?: string | null): Promise<{ ok: true } | { ok: false; error: string }> {
  const sectionSchema = z.object({
    id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
    type: z.enum(['announcement', 'header', 'menu', 'hero', 'slideshow', 'featured-products', 'collection-grid', 'collection-list', 'fashion-categories', 'rich-text', 'image-text', 'video', 'image-gallery', 'benefits', 'faq', 'testimonials', 'promotional-banner', 'logo-showcase', 'socials', 'footer']),
    enabled: z.boolean(),
    blocks: z.array(z.object({
      id: z.string().regex(/^[a-zA-Z0-9_-]{1,80}$/),
      type: z.literal('link'),
      enabled: z.boolean(),
      settings: z.object({ label: z.string().max(100), href: z.string().max(2000) }).strict(),
    }).strict()).max(20).optional(),
    settings: z.record(z.string(), z.union([z.string().max(2000), z.number().finite().min(0).max(2000), z.boolean()])),
  }).strict();
  const parsed = z.array(sectionSchema).max(30).safeParse(sections);
  if (!parsed.success || new Set(parsed.data.map(({ id }) => id)).size !== parsed.data.length) {
    return { ok: false, error: 'Some section settings are invalid. Review them and try again.' };
  }
  const { store } = await getContext();
  const handle = pageHandle == null ? null : z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).safeParse(pageHandle);
  if (handle !== null && !handle.success) return { ok: false, error: 'Choose a valid content page.' };
  const res = await api(`/stores/${store.id}/storefront/sections`, { method: 'PUT', body: { sections: parsed.data, pageHandle: handle === null ? null : handle.data } });
  if (!res.ok) return { ok: false, error: `Could not save sections (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontCartSettings(settings: unknown): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({
    mode: z.enum(['page', 'drawer', 'popout']),
    drawerPosition: z.enum(['left', 'right']),
    openAnimation: z.enum(['slide', 'fade', 'none']),
    overlay: z.boolean(), autoOpenAfterAdd: z.boolean(), continueShopping: z.boolean(),
    showDiscountField: z.boolean(), showShippingEstimate: z.boolean(), showFreeShippingProgress: z.boolean(),
    showPayPalCheckout: z.boolean().default(false),
    showRecommendations: z.boolean(), showQuantityControls: z.boolean(),
    checkoutButtonStyle: z.enum(['primary', 'outline']),
  }).strict().safeParse(settings);
  if (!parsed.success) return { ok: false, error: 'Check the cart display settings and try again.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/cart-settings`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { ok: false, error: `Could not save cart settings (${res.error}).` };
  revalidatePath('/online-store'); revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontCatalogFilters(settings: CatalogFilterSettings): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({ layout: z.enum(['collapsible','inline','sidebar']), filters: z.array(z.enum(['vendor','type','category','availability','size','color','price'])).max(7), showSort: z.boolean() }).strict().safeParse(settings);
  if (!parsed.success) return { ok: false, error: 'Check the catalog filter settings and try again.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/storefront/catalog-filters`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { ok: false, error: `Could not save catalog filters (${res.error}).` };
  revalidatePath('/online-store/editor');
  return { ok: true };
}

export async function saveStorefrontAppearance(appearance: StorefrontAppearance): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = z.object({
    headingFont: z.enum(['serif','sans','display','grotesk','rounded','mono']), bodyFont: z.enum(['sans','serif','rounded','mono']), bodySize: z.number().int().min(12).max(20), headingScale: z.number().int().min(80).max(130),
    textColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), backgroundColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/), buttonTextColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    buttonStyle: z.enum(['solid','outline','pill']), buttonRadius: z.number().int().min(0).max(24),
    headerLayout: z.enum(['logo-left','logo-center','stacked']), headerHeight: z.number().int().min(56).max(104), headerBorder: z.boolean(), showSearch: z.boolean(), showBag: z.boolean(), showAccount: z.boolean(),
  }).strict().safeParse(appearance);
  if (!parsed.success) return { ok: false, error: 'Check the typography, color and button settings and try again.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/storefront/appearance`, { method: 'PUT', body: parsed.data });
  if (!result.ok) return { ok: false, error: `Could not save theme appearance (${result.error}).` };
  revalidatePath('/online-store/editor'); revalidatePath(`/shop/${store.slug}`);
  return { ok: true };
}

export async function saveStorefrontDesign(_: FormState, formData: FormData): Promise<FormState> {
  const selection = formData.get('design');
  if (typeof selection !== 'string' || !selection.startsWith('fashion-snapshop:') || !isFashionLayout(selection.slice('fashion-snapshop:'.length))) {
    return { error: 'Choose a valid storefront design.' };
  }
  const { store } = await getContext();
  const fashionLayout = selection.slice('fashion-snapshop:'.length) as FashionLayout;
  const design = { theme: 'fashion-snapshop', layout: fashionLayout };
  let initialSections: StorefrontSection[] | undefined;
  const current = await api<{ draft: { design?: { theme: string; layout?: string }; headline: string; description: string; heroImageId?: string; logoImageId?: string; logoImageAlt?: string; announcement?: { text: string; motion: 'still' | 'scroll' }; sections?: StorefrontSection[] } }>(`/stores/${store.id}/storefront`);
  if (!current.ok) return { error: `Could not load the storefront draft (${current.error}).` };
  const selectedTheme = 'fashion-snapshop';
  const currentTheme = current.data.draft.design?.theme ?? 'default';
  if (selectedTheme !== currentTheme) {
    const announcement = current.data.draft.announcement;
    initialSections = createFashionThemeSections(current.data.draft.headline, current.data.draft.description, fashionLayout, announcement);
    if (initialSections && current.data.draft.heroImageId) initialSections = initialSections.map((section) => section.type === 'hero'
      ? { ...section, settings: { ...section.settings, imageUrl: `/online-store/editor/hero-image/${encodeURIComponent(current.data.draft.heroImageId!)}` } }
      : section);
    if (initialSections && current.data.draft.logoImageId) initialSections = initialSections.map((section) => section.type === 'header'
      ? { ...section, settings: { ...section.settings, logoUrl: `/online-store/editor/logo-image/${encodeURIComponent(current.data.draft.logoImageId!)}`, logoAlt: current.data.draft.logoImageAlt || store.name } }
      : section);
  }
  const res = await api(`/stores/${store.id}/storefront/design`, { method: 'PUT', body: { ...design, ...(initialSections ? { initialSections } : {}) } });
  if (!res.ok) return { error: `Could not save storefront design (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  revalidatePath('/themes/fashion-snapshop');
  return { success: 'Design saved to your draft. Publish it from Online Store to make it visible.' };
}

export async function publishStorefront(): Promise<FormState> {
  return publishDraft();
}

export async function publishEditorDraft(expectedVersion: number) {
  if (!Number.isSafeInteger(expectedVersion) || expectedVersion < 0) return { error: 'Invalid draft revision.' };
  return publishDraft(expectedVersion);
}

async function publishDraft(expectedVersion?: number): Promise<FormState & { version?: number }> {
  const { store } = await getContext();
  const res = await api<{ version: number }>(`/stores/${store.id}/storefront/publish`, { method: 'POST', body: { expectedVersion } });
  if (!res.ok && res.status === 409) return { error: 'Another session changed this draft. Reload and review it before publishing.' };
  if (!res.ok) return { error: `Could not publish storefront (${res.error}).` };
  revalidatePath('/online-store');
  revalidatePath('/online-store/editor');
  revalidatePath('/online-store/code');
  return { success: 'Storefront published.', version: res.data.version };
}

export async function saveThemeCode(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    path: z.enum(['layout/theme.liquid', 'templates/index.liquid', 'assets/theme.css']),
    content: z.string().max(100_000),
  }).safeParse({ path: formData.get('path'), content: formData.get('content') });
  if (!parsed.success) return { error: 'Choose a valid theme file and keep it under 100,000 characters.' };
  const { store } = await getContext();
  const res = await api(`/stores/${store.id}/theme-code`, { method: 'PUT', body: parsed.data });
  if (!res.ok) return { error: res.error === 'invalid_liquid_template' ? 'The Liquid template has a syntax error. Check its tags and try again.' : `Could not save theme code (${res.error}).` };
  revalidatePath('/online-store/code');
  revalidatePath('/online-store');
  return { success: 'Code saved to the unpublished draft. Publish your storefront to make it live.' };
}

export async function saveContentPage(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('pageId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid page.' };
  const res = await api(`/stores/${store.id}/pages${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: {
      title: formData.get('title'),
      body: formData.get('body'),
      ...(!id && { handle: formData.get('handle') }),
    },
  });
  if (!res.ok) return { error: res.status === 409 ? 'That page URL is already in use.' : `Could not save page (${res.error}). Check the title, URL and content.` };
  revalidatePath('/content');
  return { success: 'Draft saved. Publish it to make it visible.' };
}

export async function changeContentPage(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({
    pageId: z.string().uuid(),
    operation: z.enum(['publish', 'unpublish', 'delete']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid page operation.' };
  const { pageId, operation } = parsed.data;
  const res = await api(`/stores/${store.id}/pages/${pageId}${operation === 'delete' ? '' : `/${operation}`}`, {
    method: operation === 'delete' ? 'DELETE' : 'POST',
  });
  if (!res.ok) return { error: `Could not ${operation} page (${res.error}).` };
  revalidatePath('/content');
  return { success: operation === 'delete' ? 'Page deleted.' : operation === 'publish' ? 'Saved draft published.' : 'Page unpublished.' };
}

export async function saveCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = formData.get('campaignId');
  if (id !== null && !z.string().uuid().safeParse(id).success) return { error: 'Invalid campaign.' };
  const res = await api(`/stores/${store.id}/campaigns${id ? `/${id}` : ''}`, {
    method: id ? 'PUT' : 'POST',
    body: { name: formData.get('name'), subject: formData.get('subject'), body: formData.get('body'), template: formData.get('template') },
  });
  if (!res.ok) return { error: `Could not save campaign (${res.error}). Check the name, subject and message.` };
  revalidatePath('/marketing');
  return { success: 'Campaign draft saved.' };
}

export async function sendMarketingCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const id = z.string().uuid().safeParse(formData.get('campaignId'));
  if (!id.success) return { error: 'Choose a valid campaign.' };
  const { store } = await getContext();
  const result = await api<{ status: string; sent: number }>(`/stores/${store.id}/campaigns/${id.data}/send`, { method: 'POST', body: {} });
  if (!result.ok) {
    const message = result.error === 'email_provider_not_connected' ? 'Connect Resend in Snap Email Marketing before sending.' : result.error === 'no_opted_in_email_recipients' ? 'No customers have opted in to email marketing yet.' : result.error === 'audience_too_large' ? 'This campaign is limited to 500 opted-in customers per send.' : `Could not send this campaign (${result.error}).`;
    return { error: message };
  }
  revalidatePath('/marketing');
  return { success: `Email accepted for ${result.data.sent} opted-in customers.` };
}

export async function deleteCampaign(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const id = z.string().uuid().safeParse(formData.get('campaignId'));
  if (!id.success) return { error: 'Invalid campaign.' };
  const res = await api(`/stores/${store.id}/campaigns/${id.data}`, { method: 'DELETE' });
  if (!res.ok) return { error: `Could not delete campaign (${res.error}).` };
  revalidatePath('/marketing');
  return { success: 'Campaign draft deleted.' };
}

export async function updateMarketingConsent(_: FormState, formData: FormData): Promise<FormState> {
  const { store } = await getContext();
  const parsed = z.object({ customerId: z.string().uuid(), consent: z.enum(['true', 'false']) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Invalid consent update.' };
  const res = await api(`/stores/${store.id}/customers/${parsed.data.customerId}/marketing-consent`, {
    method: 'PATCH', body: { acceptsMarketing: parsed.data.consent === 'true' },
  });
  if (!res.ok) return { error: `Could not update marketing consent (${res.error}).` };
  revalidatePath('/customers');
  return { success: 'Marketing preference updated.' };
}

export async function saveNotificationTemplate(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = z.object({
    key: z.string().regex(/^[a-z0-9_]{2,80}$/), subject: z.string().trim().min(1).max(180),
    previewText: z.string().max(240), content: z.string().max(30000), enabled: z.enum(['true', 'false']),
  }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Check the subject, preview text, and email content.' };
  let content: unknown;
  try { content = JSON.parse(parsed.data.content); } catch { return { error: 'The email content could not be saved.' }; }
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/notification-templates/${parsed.data.key}`, {
    method: 'PUT', body: { subject: parsed.data.subject, previewText: parsed.data.previewText, content, enabled: parsed.data.enabled === 'true' },
  });
  if (!result.ok) return { error: `Could not save this template (${result.error}).` };
  revalidatePath('/settings/notifications');
  return { success: 'Template saved for this store.' };
}

export async function restoreNotificationTemplate(_: FormState, formData: FormData): Promise<FormState> {
  const key = z.string().regex(/^[a-z0-9_]{2,80}$/).safeParse(formData.get('key'));
  if (!key.success) return { error: 'Choose a valid template.' };
  const { store } = await getContext();
  const result = await api(`/stores/${store.id}/notification-templates/${key.data}`, { method: 'DELETE' });
  if (!result.ok) return { error: `Could not restore the default (${result.error}).` };
  revalidatePath('/settings/notifications');
  return { success: 'SnapShop default restored.' };
}
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
