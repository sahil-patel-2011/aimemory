import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { History,ArrowRight } from 'lucide-react';
import { useHub,when,dateText,noteRoute,attempt } from '@/lib/context';
export default function ActivityList({short}){
 const {feed,read,data,now,notes}=useHub();const [limit,setLimit]=useState(30);
 const events=feed.filter(e=>!data.range||now-e.time<=data.range*864e5);
 if(short&&!events.length)return null;
 return <section className={'panel '+(short?'mt-5':'')}>
  <div className="panel-head"><h2><History size={17}/>{short?'Recent activity':'Vault activity'}</h2>{short?<Link to="/activity" className="quiet">View all <ArrowRight size={14}/></Link>:<button className="quiet" disabled={!feed.some(e=>!e.read)} onClick={()=>attempt(()=>read())}>Mark all as read</button>}</div>
  {events.slice(0,short?4:limit).map(e=>{const n=notes.find(n=>n.id===e.ref);return <Link key={e.id} {...(n?noteRoute(n):{to:'/activity'})} className="flex gap-3 items-center px-5 border-t py-4 hover:bg-muted" onClick={()=>attempt(()=>read(e.id))}><i className={'rounded-full size-1.5 bg-primary '+(e.read?'invisible':'')}/><span className="flex-1 truncate">{e.text}</span><span title={dateText(e.time)} className="sub">{when(e.time,now)}</span></Link>})}
  {!events.length&&<div className="empty">No changes in this period. Your edits and vault actions will appear here.</div>}
  {!short&&events.length>limit&&<button className="control m-4" onClick={()=>setLimit(limit+30)}>Show more</button>}
 </section>;
}