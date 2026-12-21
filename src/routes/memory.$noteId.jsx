import { createFileRoute,Link,useNavigate } from '@tanstack/react-router';
import {useEffect} from 'react';
import { ChevronRight,Copy,Download,Star,Pencil,Trash2 } from 'lucide-react';
import { useHub,copy,attempt,dateText,noteRoute,pathFor } from '@/lib/context';
import { tags,toMarkdown,saveFile } from '@/lib/vault';
import { wikilinks } from '@/lib/graph';
import { projectRoute } from '@/lib/projectLinks';
import Markdown from '@/components/Markdown';
import ProviderMark from '@/components/ProviderMark';
export const Route=createFileRoute('/memory/$noteId')({head:()=>({meta:[{title:'Memory · NexusCore'}]}),component:Memory});
function Memory(){
 const {noteId}=Route.useParams(),navigate=useNavigate(),{notes,save,edit,busy,data,projects,recordRecent}=useHub();
 const n=notes.find(t=>pathFor(t.id)===noteId),id=n?.id;
 useEffect(()=>{recordRecent('note',id);},[recordRecent,id]);
 if(!n)return <div className="empty">Memory not in this vault. <Link to="/memories" className="text-primary">All memories</Link></div>;
 const links=notes.filter(p=>p.id!==n.id&&wikilinks(p.body).some(s=>[n.title,n.id.slice(0,-3)].some(t=>s.toLowerCase()===t.toLowerCase())));
 async function remove(){if(!confirm(`Delete “${n.id}” ${data.mode==='disk'?'permanently from disk':'from this vault'}? This cannot be undone.`))return;const ok=await attempt(async()=>{await save(null,n);return true});if(ok)navigate({to:'/memories'})}
 return <div className="max-w-4xl mx-auto"><div className="page-head"><div className="flex gap-2 items-center min-w-0"><Link className="quiet shrink-0" to="/memories">All memories</Link><ChevronRight size={13}/><span className="truncate sub">{n.id}</span></div>
 <div className="flex items-center gap-2 flex-wrap"><button className="iconbtn" title="Star memory" aria-pressed={n.star} onClick={()=>attempt(()=>save({...n,star:!n.star},n))} disabled={busy}><Star className={n.star?'fill-primary text-primary':''} size={17}/></button><button className="iconbtn" title="Download Markdown" onClick={()=>saveFile(n.id.split('/').pop(),toMarkdown(n))}><Download size={17}/></button><button className="iconbtn hover:text-destructive" title="Delete memory" disabled={busy} onClick={remove}><Trash2 size={16}/></button><button className="control" onClick={()=>copy(n.body,'Markdown copied')}><Copy size={14}/>Copy</button><button className="control" onClick={()=>edit(n)}><Pencil size={14}/>Edit</button></div></div>
 <div className="panel note-paper"><div className="flex gap-3 sub items-center flex-wrap mb-6"><ProviderMark app={n.source} small/>{n.source} · {dateText(n.time)}{tags(n.body).map(t=>{const p=projects.find(p=>'project/'+p.slug===t);return <Link {...(p?projectRoute(p):{to:'/tags',search:{tag:t}})} className="text-primary break-all" key={t}>{p?p.name:'#'+t}</Link>})}</div>
 {!n.body.startsWith('# ')&&<h1 className="mb-4 break-words">{n.title}</h1>}<Markdown body={n.body}/></div>
 <div className="mt-8"><h2>Backlinks · {links.length}</h2><div className="flex flex-wrap gap-3 mt-4">{links.map(p=><Link key={p.id} {...noteRoute(p)} className="control max-w-full truncate">{p.title}</Link>)}{!links.length&&<p className="sub">Reference this memory with [[{n.title}]] to link it here.</p>}</div></div></div>;
}