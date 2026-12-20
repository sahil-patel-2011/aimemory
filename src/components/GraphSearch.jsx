import {useMemo,useState} from 'react';
import {Search} from 'lucide-react';

export default function GraphSearch({points,onSelect}){
 const [query,setQuery]=useState('');
 const q=query.trim().toLowerCase();
 const matches=useMemo(()=>q?points.filter(p=>`${p.title} ${p.id}`.toLowerCase().includes(q)).sort((a,b)=>Number(b.title.toLowerCase().startsWith(q))-Number(a.title.toLowerCase().startsWith(q))||a.title.localeCompare(b.title)):[],[points,q]);
 function choose(p){onSelect(p);setQuery('');}
 return <form className="relative min-w-0" onSubmit={e=>{e.preventDefault();if(matches[0])choose(matches[0]);}} onKeyDown={e=>{if(e.key==='Escape'&&query){e.stopPropagation();setQuery('');}}}>
  <Search size={16} className="absolute left-3 top-3 text-muted-foreground pointer-events-none"/>
  <input type="search" aria-label="Find a note or project in the graph" className="field pl-9" value={query} placeholder="Find a note or project…" onChange={e=>setQuery(e.target.value)}/>
  {q&&<div className="panel absolute inset-x-0 top-full mt-1 z-20 shadow-lg max-h-60 overflow-y-auto">
   {!matches.length?<p role="status" className="sub p-3">No results in this view.</p>:<><ul>{matches.slice(0,12).map(p=><li key={p.id}><button type="button" className="w-full text-left px-3 py-2 flex gap-3 items-center justify-between hover:bg-muted focus-visible:outline-offset-[-2px]" onClick={()=>choose(p)}><span className="truncate">{p.title}</span><span className="sub shrink-0">{p.kind||'Note'}</span></button></li>)}</ul>{matches.length>12&&<p className="sub px-3 py-2 border-t">Showing 12 of {matches.length}. Refine your search.</p>}</>}
  </div>}
 </form>;
}