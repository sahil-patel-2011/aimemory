import { useState } from 'react';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { projectTag } from '@/lib/projectData';
import { useHub,dateText } from '@/lib/context';
import { toast } from 'sonner';
const fields=['Decision','Reasoning','Alternatives and trade-offs','Impact and next steps','Evidence or [[source links]]'];
export default function DecisionForm({project,close}){
 const {account,busy,save}=useHub(),[issue,error]=useState('');
 async function submit(e){
  e.preventDefault();const f=new FormData(e.currentTarget),time=Date.now();
  if(!f.get('Decision').trim()||!f.get('Reasoning').trim())return error('Describe the decision and why it was made.');
  const stamp=new Date(time).toISOString(),title=`Decision - ${project.slug} - ${stamp.replace(/[:.]/g,'-')}`;
  const body=`# ${f.get('Decision').trim()}\n\nRecorded by ${account.name} · ${dateText(time)} (${stamp})\n\n${fields.slice(1).map(k=>`## ${k}\n\n${f.get(k).trim()||'Not recorded.'}`).join('\n\n')}\n\n#decision ${projectTag(project.slug)}`;
  try{await save({id:title+'.md',title,body,source:'Manual',star:false});toast.success('Decision recorded');close()}catch(err){error(err.message)}
 }
 return <Dialog open onOpenChange={v=>!v&&!busy&&close()}><DialogContent className="bg-card max-h-[92dvh] overflow-auto"><DialogTitle>Log a decision</DialogTitle><DialogDescription>{project.name} · Each entry becomes a dated Markdown memory.</DialogDescription>
  <form className="grid gap-4" onSubmit={submit}>{fields.map((field,i)=><label key={field} className="label">{field}{i>1?' (optional)':''}{i===0?<input autoFocus required className="field" name={field} maxLength={160}/>:<textarea name={field} className="field" required={i===1} maxLength={10000} rows={i===1?4:2}/>}</label>)}
  {issue&&<p role="alert" className="text-destructive">{issue}</p>}<button disabled={busy} className="control text-primary justify-self-end">Save decision</button></form>
 </DialogContent></Dialog>;
}