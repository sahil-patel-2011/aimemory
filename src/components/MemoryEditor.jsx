import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { clients } from '@/lib/seed';
import { validateName } from '@/lib/vault';
import { useHub,noteRoute } from '@/lib/context';
import Markdown from '@/components/Markdown';
import ProjectTags from '@/components/projects/ProjectTags';

export default function MemoryEditor({initial,close}){
 const {save,name,busy}=useHub(),navigate=useNavigate();
 const [title,setTitle]=useState(initial.title||''),[body,setBody]=useState(initial.body||''),[source,setSource]=useState(initial.source||'Manual');
 const [preview,setPreview]=useState(false),[error,setError]=useState('');
 function cancel(){if((body!==(initial.body||'')||title!==(initial.title||''))&&!confirm('Discard your unsaved changes?'))return;close()}
 async function submit(e){
  e.preventDefault();if(busy)return;
  const clean=title.trim().replace(/\.md$/i,'');
  if(!initial.id&&!validateName(clean))return setError('Enter a short, unique filename without path or special characters.');
  if(!body.replace(/#project\/[a-z0-9-]+/gi,'').trim())return setError('Write some context first.');
  if(new Blob([body]).size>2097000)return setError('Keep each memory under 2 MB.');
  try{
   const result=await save({...initial,title:initial.id?initial.title:clean,id:initial.id||clean+'.md',body,source,star:!!initial.star},initial.id?initial:null);
   close();navigate(noteRoute(result));
  }catch(err){setError(err.message)}
 }
 return <Dialog open onOpenChange={v=>!v&&!busy&&cancel()}><DialogContent className="max-w-2xl max-h-[92dvh] overflow-y-auto bg-card">
  <DialogTitle>{initial.id?'Edit memory':'New memory'}</DialogTitle><DialogDescription>{name} · Markdown</DialogDescription>
  <form onSubmit={submit} onKeyDown={e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))submit(e)}} className="grid gap-4">
   {initial.id?<p className="font-mono text-muted-foreground truncate">{initial.id}</p>:<input className="field !text-base" aria-label="Title" placeholder="Memory title" value={title} onChange={e=>setTitle(e.target.value)} maxLength={125} required/>}
   <div className="flex justify-between items-center gap-2"><label className="flex items-center gap-2 text-muted-foreground">Source<select className="field !w-auto !py-1.5" value={source} onChange={e=>setSource(e.target.value)}>{['Manual',...clients].map(p=><option key={p}>{p}</option>)}</select></label><button type="button" className="quiet" onClick={()=>setPreview(!preview)}>{preview?'Write':'Preview'}</button></div>
   {preview?<div className="min-h-52"><Markdown body={body}/></div>:<textarea value={body} aria-label="Markdown content" className="field font-mono min-h-56 leading-relaxed" placeholder="Write in Markdown. Use #tags and [[links]] to connect memories." onChange={e=>setBody(e.target.value)}/>}
   <ProjectTags body={body} setBody={setBody}/>
   {error&&<p className="text-destructive" role="alert">{error}</p>}
   <div className="flex items-center justify-end gap-4"><button className="quiet" type="button" onClick={cancel}>Cancel</button><button className="control text-primary" disabled={busy}>{busy?'Saving…':'Save memory'}</button></div>
  </form>
 </DialogContent></Dialog>;
}