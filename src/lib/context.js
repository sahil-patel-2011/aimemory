import { createContext, useContext } from 'react';
import { toast } from 'sonner';
import { copyText } from '@/lib/vault';
export const Hub=createContext(null);
export const useHub=()=>useContext(Hub);
export async function attempt(action,success){
 try{const result=await action();if(success)toast.success(success);return result??true}
 catch(e){if(e.name!=='AbortError')toast.error(e.message||'Could not finish this action.');return false}
}
export const copy=(value,msg='Copied')=>attempt(()=>copyText(value),msg);
export function when(time,now){const min=Math.max(0,Math.floor((now-time)/60000));if(!min)return 'Just now';if(min<60)return min+'m ago';if(min<1440)return Math.floor(min/60)+'h ago';return Math.floor(min/1440)+'d ago'}
export const dateText=t=>new Date(t).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'});
export const pathFor=id=>encodeURIComponent(id).replaceAll('.','%2E');
export function noteRoute(n){return {to:'/memory/$noteId',params:{noteId:pathFor(n.id)}}}