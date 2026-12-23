import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { api } from './api';
import { createSupabaseServer } from './supabase/server';

export const STORE_COOKIE = 'snapshop_store';

export interface StoreSummary {
  id: string;
  name: string;
  slug: string;
  currency: string;
  country?: string | null;
  status: string;
  role: string;
}

export interface AppContext {
  user: { id: string; email: string | null; name: string | null; businessName?: string | null; country?: string | null; address?: { line1?: string; line2?: string; city?: string; region?: string; postal_code?: string; country_code?: string } | null; heardAboutUs?: string | null; heardAboutUsOther?: string | null };
  stores: StoreSummary[];
  store: StoreSummary;
  platformAdmin: boolean;
  platformPermissions: string[];
}

export async function getIdentity() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const metadata = user.user_metadata ?? {};
  const address = metadata.address && typeof metadata.address === 'object' ? metadata.address as AppContext['user']['address'] : null;
  return { user: { id: user.id, email: user.email ?? null, name: (metadata.full_name as string | undefined) ?? null, businessName: (metadata.business_name as string | undefined) ?? (metadata.store_name as string | undefined) ?? null, country: (metadata.country_code as string | undefined) ?? address?.country_code ?? null, address, heardAboutUs: (metadata.heard_about_us as string | undefined) ?? null, heardAboutUsOther: (metadata.heard_about_us_other as string | undefined) ?? null } };
}

/** Resolves the signed-in user and active store, redirecting to login/onboarding when needed. */
export async function getContext(): Promise<AppContext> {
  const { user } = await getIdentity();

  const me = await api<{ user: { id: string; email: string | null }; stores: StoreSummary[] }>('/me');
  if (!me.ok) throw new Error(`SnapShop API error: ${me.error}`);
  const platform = await api<{ authorized: boolean; permissions: string[] }>('/platform/me');
  if (me.data.stores.length === 0 && !(platform.ok && platform.data.authorized)) redirect('/onboarding');

  const wanted = (await cookies()).get(STORE_COOKIE)?.value;
  const store = me.data.stores.find((s) => s.id === wanted) ?? me.data.stores[0];
  if (!store) redirect('/admin');
  return {
    user,
    stores: me.data.stores,
    store,
    platformAdmin: platform.ok && platform.data.authorized,
    platformPermissions: platform.ok ? platform.data.permissions : [],
  };
}
