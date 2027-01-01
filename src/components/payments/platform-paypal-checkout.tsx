'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { formatMoney } from '@/lib/format';

interface Config { clientId:string; sdkUrl:string; clientToken:string }
interface CardField { type:string; placeholder?:string; render(selector:string):void }
interface CardPaymentSession { createCardFieldsComponent(options:{type:string;placeholder?:string;style?:Record<string,unknown>}):HTMLElement; submit(orderId:string,options?:{billingAddress?:Record<string,string>}):Promise<{data:{orderId:string;liabilityShift?:string};state:string}> }
interface PayPalV6 { createInstance(options:{clientToken:string;components:string[];pageType?:string}):Promise<PayPalSdk> }
interface PayPalSdk { findEligibleMethods(options?:{currencyCode:string}):Promise<{isEligible(name:string):boolean}>; createPayPalOneTimePaymentSession(options:{onApprove:(data:{orderId:string})=>Promise<void>;onCancel:()=>void;onError:(error:unknown)=>void}):Promise<{start(options:{presentationMode:'auto'},createOrder:Promise<string>):Promise<void>}>; createCardFieldsOneTimePaymentSession():CardPaymentSession }

export interface PlatformPurchase { purpose:'theme_purchase'|'plan_purchase'; itemId:string; billingInterval?:'monthly'|'annual'; title:string; amountCents:number; currency:string }

export function PlatformPayPalCheckout({ purchase, preview = false }: { purchase:PlatformPurchase; preview?: boolean }) {
  const router=useRouter(); const paypalButton=useRef<HTMLDivElement>(null); const [config,setConfig]=useState<Config|null>(null); const [cardFields,setCardFields]=useState<CardPaymentSession|null>(null);
  const [status,setStatus]=useState<'loading'|'ready'|'unavailable'|'capturing'|'paid'>('loading'); const [error,setError]=useState(''); const [cardOpen,setCardOpen]=useState(false);
  const createOrder=useCallback(async()=>{
    const response=await fetch('/api/paypal/platform/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({purpose:purchase.purpose,itemId:purchase.itemId,billingInterval:purchase.billingInterval})});
    const result=await response.json().catch(()=>({})); if(!response.ok||!result.id)throw new Error('Unable to start your PayPal payment. Please try again.'); return result.id as string;
  },[purchase]);
  const capture=useCallback(async(orderId:string)=>{
    setStatus('capturing');const response=await fetch(`/api/paypal/platform/orders/${encodeURIComponent(orderId)}/capture`,{method:'POST'});const result=await response.json().catch(()=>({}));
    if(!response.ok||!result.ok)throw new Error('PayPal could not confirm the payment. Your account has not been updated.');
    setStatus('paid');router.replace(purchase.purpose==='theme_purchase'?`/themes?purchase=complete`:`/billing-plan?purchase=complete`);router.refresh();
  },[purchase.purpose,router]);
  async function startSubscription(){
    setError('');setStatus('capturing');
    try{
      const response=await fetch('/api/billing/stripe/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({planId:purchase.itemId,interval:purchase.billingInterval})});
      const result=await response.json().catch(()=>({}));
      if (!response.ok) {
        const missingStripe = result.error === 'stripe_not_configured';
        const missingWebhook = result.error === 'stripe_billing_webhook_not_configured';
        if (missingStripe || missingWebhook) throw new Error('Stripe plan payments are waiting for platform setup.');
        if (response.status === 403) throw new Error('Your account needs billing permissions to start this subscription.');
        throw new Error('Stripe could not start your subscription. Try again.');
      }
      if (typeof result.url !== 'string') throw new Error('Stripe did not return a checkout link. Try again.');
      window.location.assign(result.url);
    }catch(reason){setStatus('unavailable');setError(reason instanceof Error?reason.message:'Subscription checkout could not start.');}
  }
  useEffect(()=>{
    let active=true;
    async function initialize(){
      if(preview||purchase.purpose==='plan_purchase')return;
      try{
        const response=await fetch('/api/paypal/platform/config',{cache:'no-store'});if(!response.ok)throw new Error('KwikPages PayPal is not configured yet.');
        const current=await response.json() as Config;if(!active)return;setConfig(current);
        let script=document.querySelector<HTMLScriptElement>('script[data-snapshop-platform-paypal]');
        if(!script){script=document.createElement('script');script.dataset.snapshopPlatformPaypal='true';script.src=current.sdkUrl;script.async=true;document.head.append(script);}
        const browserPayPal=(window as Window & {paypal?:PayPalV6}).paypal;
        if(!browserPayPal)await new Promise<void>((resolve,reject)=>{script!.addEventListener('load',()=>resolve(),{once:true});script!.addEventListener('error',()=>reject(new Error('PayPal failed to load.')),{once:true});});
        const paypal=(window as Window & {paypal?:PayPalV6}).paypal;if(!paypal)throw new Error('PayPal failed to load.');
        const sdk=await paypal.createInstance({clientToken:current.clientToken,components:['paypal-payments','card-fields'],pageType:'checkout'});
        const eligible=await sdk.findEligibleMethods({currencyCode:purchase.currency});
        const onApprove=async(data:{orderId:string})=>{try{await capture(data.orderId);}catch(reason){if(active){setStatus('ready');setError(reason instanceof Error?reason.message:'Payment confirmation failed.');}}};
        const onCancel=()=>{if(active){setStatus('ready');setError('Payment canceled. You can choose PayPal again when ready.');}};
        const onError=()=>{if(active){setStatus('ready');setError('PayPal could not complete the payment. Please try again.');}};
        if(eligible.isEligible('paypal')){
          const element=document.createElement('paypal-button');paypalButton.current?.append(element);
          const session=await sdk.createPayPalOneTimePaymentSession({onApprove,onCancel,onError});
          element.addEventListener('click',()=>{setError('');void session.start({presentationMode:'auto'},createOrder()).catch(()=>{if(active){setStatus('ready');setError('Unable to open PayPal. Please try again.');}});});
        }
        const methods=await sdk.findEligibleMethods({currencyCode:purchase.currency});
        if(methods.isEligible('advanced_cards')){
          const session=sdk.createCardFieldsOneTimePaymentSession();setCardFields(session);
        }
        if(active)setStatus('ready');
      }catch(reason){if(active){setStatus('unavailable');setError(reason instanceof Error?reason.message:'PayPal checkout is unavailable.');}}
    }
    void initialize();return()=>{active=false;};
  },[capture,createOrder,purchase.currency,purchase.purpose,preview]);
  useEffect(()=>{
    if(!cardOpen||!cardFields)return;
    const style={input:{fontSize:'15px',fontFamily:'Arial, sans-serif',color:'#292723'},'.invalid':{color:'#c43b2d'}};
    try{
      const name=cardFields.createCardFieldsComponent({type:'name',placeholder:'Name on card',style});
      const number=cardFields.createCardFieldsComponent({type:'number',placeholder:'Card number',style});
      const expiry=cardFields.createCardFieldsComponent({type:'expiry',placeholder:'MM/YY',style});
      const cvv=cardFields.createCardFieldsComponent({type:'cvv',placeholder:'Security code',style});
      document.querySelector('#platform-card-name')?.append(name);document.querySelector('#platform-card-number')?.append(number);document.querySelector('#platform-card-expiry')?.append(expiry);document.querySelector('#platform-card-cvv')?.append(cvv);
    }catch{setCardFields(null);} // eslint-disable-line react-hooks/set-state-in-effect -- Clear the SDK field session when its external mount fails.
  },[cardFields,cardOpen]);
  async function submitCard(){
    if(!cardFields)return;setError('');setStatus('capturing');
    try{const orderId=await createOrder();const result=await cardFields.submit(orderId);if(result.state!=='succeeded'){setStatus('ready');setError(result.state==='canceled'?'Card verification was canceled. Please try again.':'Your card payment could not be validated. Please check the card details.');return;}await capture(result.data.orderId);}
    catch(reason){setStatus('ready');setError(reason instanceof Error?reason.message:'Card payment failed. Please try again.');}
  }
  return <section className="rounded-2xl border border-[#e8e3de] bg-white p-5 shadow-sm sm:p-6"><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#fff0eb] text-[#b84d32]"><CreditCard className="size-5"/></span><div><h2 className="font-semibold">{purchase.purpose==='plan_purchase'?'Recurring subscription':'Payment'}</h2><p className="mt-1 text-sm text-gray-600">{purchase.purpose==='plan_purchase'?'Your plan renews automatically each billing period. Manage or cancel it from Billing & plans.':'One-time payment to KwikPages.'}</p></div></div>
    {purchase.purpose==='plan_purchase' ? <div className="mt-5 space-y-3">{preview?<button type="button" disabled className="w-full rounded-xl bg-[#635bff] px-4 py-3 text-sm font-semibold text-white">Continue to secure Stripe checkout</button>:<button type="button" disabled={status==='capturing'} onClick={()=>void startSubscription()} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#635bff] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5148df] disabled:opacity-60">{status==='capturing'&&<LoaderCircle className="size-4 animate-spin"/>}Continue to secure checkout</button>}{error&&<p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}<p className="text-center text-xs text-gray-500">Secure recurring payments by Stripe. Cancel from your billing settings.</p></div> : <>
    {preview ? <div className="mt-5 space-y-4"><div className="rounded-lg border border-gray-200 bg-[#ffc439] px-4 py-3 text-center text-sm font-bold text-[#15396b]">PayPal</div><button type="button" disabled className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700">Pay with debit or credit card</button><p className="text-center text-xs text-gray-500">Preview only. No payment will be started.</p></div> : <>
    {status==='loading'&&<p className="mt-5 flex items-center gap-2 text-sm text-gray-500"><LoaderCircle className="size-4 animate-spin"/>Loading secure payment options…</p>}
    {status==='unavailable'&&<p role="alert" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
    <div ref={paypalButton} className="mt-5 flex justify-center [&_paypal-button]:min-h-12 [&_paypal-button]:w-full"/>
    {cardFields&&<div className="mt-4 overflow-hidden rounded-xl border border-gray-200"><button type="button" onClick={()=>{setCardOpen(!cardOpen);setError('');}} className="flex min-h-12 w-full items-center justify-between px-4 text-left text-sm font-semibold"><span>Pay with debit or credit card</span><span aria-hidden>{cardOpen?'−':'+'}</span></button>{cardOpen&&<div className="space-y-3 border-t border-gray-100 p-4"><div className="h-11 rounded-lg border border-gray-300 px-3" id="platform-card-name"/><div className="h-11 rounded-lg border border-gray-300 px-3" id="platform-card-number"/><div className="grid grid-cols-2 gap-3"><div className="h-11 rounded-lg border border-gray-300 px-3" id="platform-card-expiry"/><div className="h-11 rounded-lg border border-gray-300 px-3" id="platform-card-cvv"/></div><button disabled={status==='capturing'} onClick={()=>void submitCard()} className="w-full rounded-lg bg-[#df7257] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">{status==='capturing'?'Processing…':`Pay ${formatMoney(purchase.amountCents,purchase.currency)}`}</button></div>}</div>}
    {status==='capturing'&&<p className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500"><LoaderCircle className="size-4 animate-spin"/>Confirming your purchase…</p>}
    {error&&status!=='unavailable'&&<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <p className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500"><LockKeyhole className="size-3.5"/>Secure checkout through PayPal</p>
    <p className="mt-3 text-center text-xs leading-5 text-gray-500">Your payment is captured once. Re-subscribing requires a new payment. Your card details are handled by PayPal.</p>
    <div className="sr-only" aria-live="polite">{status==='paid'?'Payment complete':''}</div>
    <div className="sr-only"><ShieldCheck/></div></>}
    </>}
  </section>;
}
