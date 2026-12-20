import { useEffect,useState } from 'react';
import { ShieldCheck,Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {useHub} from '@/lib/context';

export default function KeyManager(){
 const {desktop}=useHub(),[status,setStatus]=useState(null),[busy,setBusy]=useState(false),[issue,error]=useState('');
 useEffect(()=>{let active=true;desktop('keys').then(result=>{if(active)setStatus(result)}).catch(e=>{if(active)error(e.message)});return ()=>{active=false}},[desktop]);
 async function update(provider,form){
  if(!form&&!window.confirm('Remove this key from the system keychain? Schedules using it may fail.'))return;
  const key=form?.elements.credential.value.trim();form?.reset();
  setBusy(true);error('');
  try{
   const result=await desktop(form?'setKey':'forgetKey',{provider,key});
   setStatus(s=>({...s,[provider]:result.saved}));toast.success(result.saved?'Saved to the OS keychain':'Key removed');
  }catch(e){error(e.message)}finally{setBusy(false)}
 }
 return <section className="panel p-5 grid gap-4">
  <h2 className="flex items-center gap-2"><ShieldCheck size={18} className="text-primary"/>API keys</h2>
  <p className="sub">Saved only in your operating system’s keychain. Keys are never saved in a note, browser storage or the gateway configuration. Saved does not mean verified.</p>
  {!status&&!issue&&<p className="sub">Checking the keychain…</p>}
  {issue&&<p role="alert" className="text-destructive">{issue}</p>}
  {[['lm','LM Studio token (optional)'],['openai','OpenAI'],['anthropic','Anthropic']].map(([id,label])=>
   <form key={id} className="border-t pt-4 grid gap-2 min-w-0" autoComplete="off" onSubmit={e=>{e.preventDefault();update(id,e.currentTarget)}}>
    <div className="flex gap-2 justify-between items-center"><label htmlFor={'key-'+id} className="font-medium">{label}</label>{status?.[id]&&<span className="sub">Saved</span>}</div>
    <div className="flex gap-2 items-center"><input id={'key-'+id} className="field flex-1" type="password" name="credential" autoComplete="new-password" required minLength={5} maxLength={4096} spellCheck={false} placeholder={status?.[id]?'Enter replacement key':'Paste key here'}/><button disabled={busy} className="control">Save</button>
    {status?.[id]&&<button type="button" className="iconbtn hover:text-destructive" onClick={()=>update(id)} aria-label={'Remove '+label+' key'} disabled={busy}><Trash2 size={16}/></button>}</div>
   </form>)}
 </section>;
}