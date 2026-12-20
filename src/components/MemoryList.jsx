import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Star,FileText,ArrowRight,Clock3 } from 'lucide-react';
import { useHub,attempt,when,dateText,noteRoute } from '@/lib/context';
import { tags } from '@/lib/vault';
import { isDecision,isRecap } from '@/lib/projectData';
import { color,tones } from '@/lib/seed';
import ProviderMark from '@/components/ProviderMark';
export default function MemoryList({items,short=false,empty='No memories here yet.'}){
 const {now,save,busy}=useHub(),[limit,setLimit]=useState(30);
 return <section className="panel">
  {short&&<div className="panel-head"><h2><Clock3 size={18}/>Recent memories</h2><Link to="/memories" className="quiet">View all <ArrowRight size={15}/></Link></div>}
  {!items.length&&<div className="empty">{empty}</div>}
  {items.slice(0,short?6:limit).map(n=>{
   const tag=tags(n.body)[0],ink=color(n.group);
   const title=(isDecision(n)||isRecap(n))?n.body.match(/^# (.+)$/m)?.[1]||n.title:n.title;
   return <div className="memory-row relative" key={n.id}>
    <Link {...noteRoute(n)} title={n.id} className="min-w-0 font-medium flex gap-3 items-center after:absolute after:inset-0"><FileText size={18} style={{color:ink}}/><span className="truncate">{title}</span></Link>
    <div className="mem-tag min-w-0">{tag&&<Link to="/tags" search={{tag}} className="tag relative" style={{'--tone':ink}}>{tones[n.group].toLowerCase()===tag?tones[n.group]:'#'+tag}</Link>}</div>
    <span className="sub mem-source items-center gap-2"><ProviderMark small app={n.source}/>{n.source}</span>
    <span className="sub tabular-nums" title={dateText(n.time)}>{when(n.time,now)}</span>
    <button aria-label={`${n.star?'Unstar':'Star'} ${n.title}`} aria-pressed={n.star} disabled={busy} className="iconbtn relative" onClick={()=>attempt(()=>save({...n,star:!n.star},n))}><Star className={n.star?'fill-primary text-primary':''} size={16}/></button>
   </div>})}
  {!short&&items.length>limit&&<div className="p-4 border-t text-center"><button className="quiet" onClick={()=>setLimit(limit+30)}>Show more</button></div>}
 </section>;
}