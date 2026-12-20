import {noteRoute} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import {searchNotes} from '@/lib/vault';

function recentItems(items,history,type,key,date,max){
 const byId=new Map(items.map(item=>[key(item),item]));
 const viewed=history.filter(r=>r?.type===type).map(r=>byId.get(r.id)).filter(Boolean);
 if(viewed.length)return viewed.slice(0,max);
 return [...items].sort((a,b)=>date(b)-date(a)).slice(0,max);
}
export function quickAccess(projects,notes,recent,query){
 const q=query.trim().toLowerCase();
 const p=q?projects.filter(p=>`${p.name} ${p.slug}`.toLowerCase().includes(q)).slice(0,4):recentItems(projects,recent,'project',p=>p.key,p=>p.note.time,4);
 const n=q?searchNotes(notes,q).slice(0,6):recentItems(notes,recent,'note',n=>n.id,n=>n.time,5);
 return [
  {label:q?'Projects':'Recent projects',rows:p.map(p=>({key:'p'+p.key,label:p.name,route:projectRoute(p),project:true}))},
  {label:q?'Notes':'Recent notes',rows:n.map(n=>({key:'n'+n.id,label:n.title,detail:n.id.includes('/')?n.id.split('/').slice(0,-1).join('/'):null,route:noteRoute(n)}))},
 ];
}