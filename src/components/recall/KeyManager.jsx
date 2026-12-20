import { useEffect,useState } from 'react';
import { ShieldCheck,Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {useHub} from '@/lib/context';

export default function KeyManager(){
 const {desktop}=useHub(),[status,setStatus]=useState(null),[busy,setBusy]=useState(false),[issue,error]=useState('');
 const [loading,setLoading]=useState(true),[checking,setChecking]=useState(false),[verified,setVerified]=useState('');
 useEffect(()=>{
  let active=true;
  desktop('keys').then(result=>{if(active)setStatus(result)}).catch(e=>{if(active)error(e.message)}).finally(()=>{if(active)setLoading(false)});
  return ()=>{active=false};
 },[desktop]);
 async function verify(){
  setChecking(true);setVerified('');error('');
  try{
   const result=await desktop('checkKeyring');
   setStatus(await desktop('keys'));
   setVerified(`${result.name}: saved, read back, and removed a temporary entry.`);
  }catch(e){error(e.message)}finally{setChecking(false)}
 }
 async function update(provider,form){
  if(!form&&!window.confirm('Remove this key from the system keychain? Schedules using it may fail.'))return;
  const key=form?.querySelector('input[type="password"]').value.trim();form?.reset();
  setBusy(true);error('');
  try{
   const result=await desktop(form?'setKey':'forgetKey',{provider,key});
   setStatus(s=>({...s,[provider]:result.saved}));toast.success(result.saved?'Saved to the OS keychain':'Key removed');
  }catch(e){error(e.message)}finally{setBusy(false)}
 }
 return <section className="panel p-5 grid gap-4">
  <h2 className="flex items-center gap-2"><ShieldCheck size={18} className="text-primary"/>API keys</h2>
  <p className="sub">Paste each key into its provider’s field, not into a chat. NexusCore saves it in your operating system’s keyring and uses it only to authenticate with that provider. It never becomes part of a model prompt.</p>
  <button type="button" className="control justify-self-start" onClick={verify} disabled={loading||busy||checking}>{checking?'Checking keyring…':'Check keyring'}</button>
  {loading&&<p className="sub" role="status">Reading keyring status…</p>}
  {verified&&<p className="sub" role="status">{verified}</p>}
  {issue&&<p role="alert" className="text-destructive">{issue}</p>}
  {[['lm','LM Studio token (optional)'],['openai','OpenAI'],['anthropic','Anthropic']].map(([id,label])=>
   <form key={id} className="border-t pt-4 grid gap-2 min-w-0" autoComplete="off" onSubmit={e=>{e.preventDefault();update(id,e.currentTarget)}}>
    <div className="flex gap-2 justify-between items-center"><label htmlFor={'key-'+id} className="font-medium">{label}</label>{status?.[id]&&<span className="sub">Saved</span>}</div>
    <div className="flex gap-2 items-center"><input id={'key-'+id} className="field flex-1" type="password" autoComplete="new-password" required minLength={5} maxLength={4096} spellCheck={false} placeholder={status?.[id]?'Enter replacement key':'Paste key here'}/><button disabled={busy||loading||checking} className="control">Save</button>
    {status?.[id]&&<button type="button" className="iconbtn hover:text-destructive" onClick={()=>update(id)} aria-label={'Remove '+label+' key'} disabled={busy||loading||checking}><Trash2 size={16}/></button>}</div>
   </form>)}
 </section>;
}