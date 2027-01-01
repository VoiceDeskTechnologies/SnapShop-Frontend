'use server';

import { platformAppearanceKey, type PlatformAnnouncement } from '@/lib/platform-presentation';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { api } from '@/lib/api';
import { getContext, STORE_COOKIE } from '@/lib/session';

const text = (data: FormData, key: string) => String(data.get(key) ?? '').trim();
const flag = (data: FormData, key: string) => data.get(key) === 'on' || data.get(key) === 'true';
function returnPath(data: FormData, fallback = '/admin') {
  const value = text(data, 'returnTo');
  return value.startsWith('/admin') || value.startsWith('/help-support') ? value : fallback;
}
async function finish(data: FormData, path: string, result: { ok: boolean; error?: string }) {
  revalidatePath(path);
  revalidatePath('/admin');
  redirect(`${path}${path.includes('?')?'&':'?'}${result.ok ? 'saved=1' : `error=${encodeURIComponent(result.error ?? 'request_failed')}`}`);
}

export async function saveTheme(data: FormData) {
  const path = returnPath(data, '/admin/themes');
  const id = text(data, 'id');
  if (text(data, 'intent') === 'delete' && text(data,'confirm') !== 'yes') await finish(data, path, { ok:false, error:'confirmation_required' });
  const result = text(data, 'intent') === 'delete'
    ? await api(`/platform/themes/${encodeURIComponent(id)}`, { method: 'DELETE' })
    : await api(`/platform/themes/${encodeURIComponent(id)}`, { method: 'PATCH', body: { name: text(data, 'name'), description: text(data, 'description'), price_cents: Number(data.get('priceCents')), status: text(data, 'status') } });
  await finish(data, path, { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function setMerchantStatus(data: FormData) {
  const id = text(data, 'merchantId');
  const path = `/admin/merchants/${encodeURIComponent(id)}`;
  const suspended = text(data, 'intent') === 'suspend';
  if (suspended && text(data,'confirm') !== 'yes') await finish(data, path, { ok:false, error:'confirmation_required' });
  const result = await api(`/platform/merchants/${encodeURIComponent(id)}/${suspended ? 'suspend' : 'reactivate'}`, { method: 'POST', body: suspended ? { reason: text(data, 'reason') } : {} });
  await finish(data, path, { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function createMerchant(data:FormData){
 const result=await api<{merchantId:string;storeId:string}>('/platform/merchants',{method:'POST',body:{email:text(data,'email'),storeName:text(data,'storeName'),slug:text(data,'slug')}});
 if(result.ok){revalidatePath('/admin/merchants');redirect('/admin/merchants?saved=created');}
 redirect(`/admin/merchants/new?error=${encodeURIComponent(result.error)}`);
}

export async function setStoreStatus(data:FormData){
 const storeId=text(data,'storeId');const path=`/admin/stores/${encodeURIComponent(storeId)}`;
 if(text(data,'confirm')!=='yes')await finish(data,path,{ok:false,error:'confirmation_required'});
 const result=await api(`/platform/stores/${encodeURIComponent(storeId)}/status`,{method:'PATCH',body:{status:text(data,'status'),confirm:true}});
 await finish(data,path,{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function assignSubscription(data: FormData) {
  const storeId = text(data, 'storeId');
  const path = returnPath(data, '/admin/subscriptions');
  const result = await api(`/platform/stores/${encodeURIComponent(storeId)}/subscription`, { method: 'PUT', body: { planId: text(data, 'planId'), status: text(data, 'status'), billingInterval: text(data, 'billingInterval'), currentPeriodEnd: text(data, 'currentPeriodEnd') || null } });
  await finish(data, path, { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function retryDomainVerification(data: FormData) {
  const id=text(data,'domainId');const result=await api(`/platform/domains/${encodeURIComponent(id)}/verify`,{method:'POST'});
  await finish(data,`/admin/domains/${encodeURIComponent(id)}`,{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function createPlan(data: FormData) {
  const result = await api('/platform/subscription-plans', { method: 'POST', body: { slug: text(data, 'slug'), name: text(data, 'name'), monthlyPriceCents: Math.round(Number(data.get('monthlyPrice')) * 100), annualPriceCents: Math.round(Number(data.get('annualPrice')) * 100), currency: text(data, 'currency') || 'USD', features: text(data, 'features').split('\n').map((v) => v.trim()).filter(Boolean), active: flag(data, 'active'), storeLimit: Number(data.get('storeLimit')), staffLimit: Number(data.get('staffLimit')), monthlyAiCredits: text(data, 'monthlyAiCredits') === '' ? null : Number(data.get('monthlyAiCredits')) } });
  await finish(data, '/admin/subscriptions', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function updatePlan(data:FormData){
 const planId=text(data,'planId');const result=await api(`/platform/subscription-plans/${encodeURIComponent(planId)}`,{method:'PATCH',body:{name:text(data,'name'),monthlyPriceCents:Math.round(Number(data.get('monthlyPrice'))*100),annualPriceCents:Math.round(Number(data.get('annualPrice'))*100),features:text(data,'features').split('\n').map((value)=>value.trim()).filter(Boolean),active:flag(data,'active'),storeLimit:Number(data.get('storeLimit')),staffLimit:Number(data.get('staffLimit')),monthlyAiCredits:text(data,'monthlyAiCredits')===''?null:Number(data.get('monthlyAiCredits'))}});
 await finish(data,'/admin/subscriptions',{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function saveChatMessageCost(data: FormData) {
  const result = await api('/platform/ai-operation-costs/chat-message', { method: 'PUT', body: { credits: Number(data.get('credits')), enabled: flag(data, 'enabled') } });
  await finish(data, '/admin/subscriptions', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function savePlatformApp(data: FormData) {
  const id = text(data, 'id');
  const body = { slug: text(data, 'slug'), name: text(data, 'name'), description: text(data, 'description'), category: text(data, 'category') || 'General', developer: text(data, 'developer') || 'KwikPages', version: text(data, 'version') || null, status: text(data, 'status') || 'draft' };
  const result = id ? await api(`/platform/apps/${encodeURIComponent(id)}`, { method: 'PATCH', body: { ...body, slug: undefined } }) : await api('/platform/apps', { method: 'POST', body });
  await finish(data, '/admin/apps', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function createAnnouncement(data: FormData) {
  const audience=text(data,'audience')||'all';
  const targetIds=audience==='selected_merchants'?data.getAll('merchantIds').map(String):audience==='selected_plans'?data.getAll('planIds').map(String):[];
  const id = text(data, 'id');
  const startsAt = text(data, 'startsAt');
  const expiresAt = text(data, 'expiresAt');
  const result = await api(id ? '/platform/announcements/' + encodeURIComponent(id) : '/platform/announcements', {
    method: id ? 'PUT' : 'POST',
    body: {
      title: text(data, 'title'), message: text(data, 'message'), kind: text(data, 'kind'), audience, targetIds,
      startsAt: startsAt ? startsAt + '-05:00' : new Date().toISOString(),
      expiresAt: expiresAt ? expiresAt + '-05:00' : null, active: flag(data, 'active'), dismissible: flag(data, 'dismissible'),
      presentation: {
        placement: text(data, 'placement'), barMotion: text(data, 'barMotion'), speed: Number(data.get('speed')),
        popupPreset: text(data, 'popupPreset'), effect: text(data, 'effect'), background: text(data, 'background'),
        text: text(data, 'text'), accent: text(data, 'accent'), imageUrl: text(data, 'imageUrl'),
        actionLabel: text(data, 'actionLabel'), actionUrl: text(data, 'actionUrl'),
      },
    },
  });
  await finish(data, '/admin/announcements' + (!result.ok && id ? '?edit=' + encodeURIComponent(id) : ''), { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function readLivePlatformAnnouncements(storeId: string) {
  const result = await api<{ announcements: PlatformAnnouncement[] }>(`/stores/${encodeURIComponent(storeId)}/platform-announcements`);
  return result.ok ? result.data.announcements : null;
}

export async function savePlatformAppearance(data: FormData) {
  const appearance = { preset: text(data, 'preset'), ornament: flag(data, 'ornament'), motion: flag(data, 'motion'), accents: flag(data, 'accents') };
  const result = await api('/platform/settings', { method: 'PUT', body: { values: { [platformAppearanceKey]: appearance } } });
  await finish(data, '/admin/settings?tab=appearance', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function dismissPlatformAnnouncement(data: FormData) {
  const storeId = text(data, 'storeId'); const id = text(data, 'announcementId');
  const result = await api(`/stores/${encodeURIComponent(storeId)}/platform-announcements/${encodeURIComponent(id)}/dismiss`, { method: 'POST' });
  revalidatePath('/dashboard');
  if (!result.ok) throw new Error('Could not dismiss this platform announcement.');
}

export async function deleteAnnouncement(data: FormData) {
  const id = text(data, 'id');
  if (text(data,'confirm') !== 'yes') await finish(data, '/admin/announcements', { ok:false, error:'confirmation_required' });
  const result = await api(`/platform/announcements/${encodeURIComponent(id)}`, { method: 'DELETE' });
  await finish(data, '/admin/announcements', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function toggleAnnouncement(data:FormData){
 const id=text(data,'id');const result=await api(`/platform/announcements/${encodeURIComponent(id)}`,{method:'PATCH',body:{active:flag(data,'active')}});
 await finish(data,'/admin/announcements',{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function setPlanPaymentProvider(data: FormData) {
  const provider = text(data, 'provider');
  const enabled = text(data, 'enabled');
  const path = '/admin/settings?tab=subscriptions';
  if ((provider !== 'paypal' && provider !== 'stripe') || (enabled !== 'true' && enabled !== 'false')) {
    redirect(path + '&error=invalid_payment_option');
  }
  const key = provider === 'paypal' ? 'billing.plan_paypal_enabled' : 'billing.plan_stripe_enabled';
  const result = await api('/platform/settings', { method: 'PUT', body: { values: { [key]: enabled === 'true' } } });
  revalidatePath('/platform-checkout');
  revalidatePath('/admin/settings');
  await finish(data, path, { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function savePlatformSettings(data: FormData) {
  const values: Record<string, unknown> = {};
  values['general.supportEmail'] = text(data,'supportEmail');
  if (data.has('supportWhatsAppNumber')) values['general.supportWhatsAppNumber'] = text(data,'supportWhatsAppNumber').replace(/[^\d+]/g, '');
  values['registration.enabled'] = flag(data,'registrationEnabled');
  values['themes.publishingEnabled'] = flag(data,'themePublishingEnabled');
  const result = await api('/platform/settings', { method: 'PUT', body: { values } });
  await finish(data, returnPath(data, '/admin/settings'), { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function updateSupportTicket(data: FormData) {
  const id = text(data, 'ticketId');
  const path = returnPath(data, `/admin/support?ticket=${encodeURIComponent(id)}`);
  const snoozedUntil=text(data,'snoozedUntil');
  const update = await api(`/platform/support/tickets/${encodeURIComponent(id)}`, { method: 'PATCH', body: { status: text(data,'status'), priority: text(data,'priority'), assignedAdminId: text(data,'assignedAdminId') || null, category:text(data,'category')||undefined, snoozedUntil:snoozedUntil||null } });
  await finish(data, path, { ok: update.ok, error: update.ok ? undefined : update.error });
}

export async function sendSupportReply(data: FormData) {
  const id=text(data,'ticketId');const path=returnPath(data,`/admin/support?ticket=${encodeURIComponent(id)}`);
  const result=await api(`/platform/support/tickets/${encodeURIComponent(id)}/messages`,{method:'POST',body:{body:text(data,'message'),visibility:flag(data,'internal')?'internal':'public'}});
  await finish(data,path,{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function createSupportTicket(data: FormData) {
  const storeId = text(data, 'storeId');
  const result = await api(`/stores/${encodeURIComponent(storeId)}/support/tickets`, { method: 'POST', body: { subject: text(data,'subject'), message: text(data,'message'), priority: text(data,'priority') || 'normal', category:text(data,'category')||'other', clientRequestId:text(data,'clientRequestId')||undefined } });
  await finish(data, '/help-support', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function merchantSupportReply(data: FormData) {
  const storeId = text(data, 'storeId'); const ticketId = text(data, 'ticketId');
  const result = await api(`/stores/${encodeURIComponent(storeId)}/support/tickets/${encodeURIComponent(ticketId)}/messages`, { method: 'POST', body: { body: text(data,'body') } });
  await finish(data, '/help-support', { ok: result.ok, error: result.ok ? undefined : result.error });
}

export async function switchAdminStore(data:FormData){
 const context=await getContext();const storeId=text(data,'storeId');
 if(context.stores.some((store)=>store.id===storeId))await(await cookies()).set(STORE_COOKIE,storeId,{httpOnly:true,sameSite:'lax',path:'/',maxAge:60*60*24*365});
 redirect('/admin');
}

export async function markPlatformErrorsSeen() {
  const result = await api('/platform/error-logs/mark-seen', { method: 'POST', body: {} });
  revalidatePath('/admin/security');
  revalidatePath('/admin');
  if (!result.ok) redirect(`/admin/security?tab=errors&error=${encodeURIComponent(result.error ?? 'mark_seen_failed')}`);
  redirect('/admin/security?tab=errors&reviewed=1');
}

export async function grantPlatformAdmin(data:FormData){
 const result=await api('/platform/admins',{method:'POST',body:{email:text(data,'email'),role:text(data,'role')}});
 await finish(data,'/admin/security?tab=admins',{ok:result.ok,error:result.ok?undefined:result.error});
}

export async function updatePlatformAdmin(data:FormData){
 const userId=text(data,'userId');const path='/admin/security?tab=admins';
 const result=await api(`/platform/admins/${encodeURIComponent(userId)}`,{method:'PATCH',body:{role:text(data,'role'),status:text(data,'status'),confirm:flag(data,'confirm')}});
 await finish(data,path,{ok:result.ok,error:result.ok?undefined:result.error});
}
