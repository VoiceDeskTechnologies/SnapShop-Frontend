import { unsubscribeCampaignEmail } from '@/app/actions';
import { ActionForm } from '@/components/action-form';

export const metadata={title:'Email preferences | KwikPages'};

export default async function UnsubscribePage({searchParams}:{searchParams:Promise<{token?:string}>}){
  const {token}=await searchParams;
  return <main className="grid min-h-screen place-items-center bg-[#fff9f6] px-4"><section className="w-full max-w-md rounded-2xl border border-[#eee4df] bg-white p-7 shadow-sm"><div className="text-xs font-bold uppercase tracking-[.16em] text-[#bb6548]">KwikPages</div><h1 className="mt-3 text-2xl font-bold tracking-tight text-[#29242a]">Email preferences</h1><p className="mt-2 text-sm leading-6 text-[#716a72]">Confirm to stop receiving marketing campaigns from this store. This does not affect order or account emails.</p>{token?<ActionForm action={unsubscribeCampaignEmail} submitLabel="Unsubscribe" resetOnSuccess={false}><input type="hidden" name="token" value={token}/></ActionForm>:<p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">This unsubscribe link is missing its verification token.</p>}</section></main>;
}
