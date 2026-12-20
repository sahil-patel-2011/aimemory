import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { defaults,projectDocument,slugify,memberTags } from '@/lib/projectData';
import { connections,projectRoute } from '@/lib/projectLinks';
import { useHub } from '@/lib/context';
export default function ProjectForm({project,close,onSaved}){
 const {save,data,busy,projects,notes}=useHub(),navigate=useNavigate();
 const [name,setName]=useState(project?.name||''),[description,describe]=useState(project?.description||''),[rules,update]=useState(project?.rules||defaults);
 const [chosen,choose]=useState(project?.links.map(l=>l.key)||[]),[issue,error]=useState('');
 const options=connections(data,projects,project?.key),slug=project?.slug||slugify(name);
 const toggle=key=>choose(chosen.includes(key)?chosen.filter(k=>k!==key):[...chosen,key]);
 async function submit(e){
  e.preventDefault();if(busy)return;
  if(!name.trim()||!rules.trim())return error('Add a project name and at least one memory rule.');
  if(!slug||projects.some(p=>p.slug===slug&&p.key!==project?.key))return error('Use a unique name with at least one A–Z letter or number.');
  if([description,rules].some(s=>/^## (Project connections|Memory rules)$|<!-- end-rules -->/m.test(s)))return error('Choose different headings for the brief or rules.');
  const links=options.filter(o=>chosen.includes(o.key)).map(({key,label})=>({key,label}));
  const item={slug,key:project?.key||crypto.randomUUID(),name:name.trim(),description:description.trim(),rules:rules.trim(),links};
  try{await save(projectDocument(item),project?.note);close();if(onSaved)onSaved(item);else navigate(projectRoute(item))}catch(err){error(err.message)}
 }
 const existing=!project&&slug?notes.filter(n=>memberTags(n.body).includes(slug)).length:0;
 return <Dialog open onOpenChange={v=>!v&&!busy&&close()}><DialogContent className="bg-card max-w-xl max-h-[92dvh] overflow-auto">
  <DialogTitle>{project?'Edit project':'New project'}</DialogTitle><DialogDescription>Keep the brief, rules and connection list together in Markdown.</DialogDescription>
  <form onSubmit={submit} className="grid min-w-0 gap-4">
   <label className="label">Name<input className="field" autoFocus required maxLength={64} placeholder="Project name" value={name} onChange={e=>setName(e.target.value)}/>{slug&&<small className="sub break-all">#project/{slug}{existing?` · ${existing} existing memories will join`:''}</small>}</label>
   <label className="label">Brief<textarea className="field min-h-20" maxLength={4000} placeholder="What is this project about?" value={description} onChange={e=>describe(e.target.value)}/></label>
   <fieldset className="grid gap-1"><legend className="mb-2 font-medium">Connections</legend><div className="flex gap-2 flex-wrap">{options.map(o=><button key={o.key} type="button" aria-pressed={chosen.includes(o.key)} className="control max-w-full aria-pressed:text-primary aria-pressed:bg-primary/10" onClick={()=>toggle(o.key)}><span className="truncate">{o.label}</span></button>)}</div><p className="sub">These links organize the graph. They never grant access or send notes.</p></fieldset>
   <label className="label">Memory rules<textarea className="field leading-relaxed min-h-44" required value={rules} maxLength={6000} onChange={e=>update(e.target.value)}/></label>
   {issue&&<p className="text-destructive" role="alert">{issue}</p>}
   <div className="flex gap-3 items-center justify-between"><button type="button" className="quiet" onClick={()=>update(defaults)}>Restore defaults</button><button disabled={busy} className="control text-primary">{project?'Save changes':'Create project'}</button></div>
  </form>
 </DialogContent></Dialog>;
}