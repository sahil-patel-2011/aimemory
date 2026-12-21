import {useMemo,useState} from 'react';
import {useHub} from '@/lib/context';
import {projectGraph} from '@/lib/projectLinks';
import {graph} from '@/lib/graph';
import {kindOf,defaultFilters} from '@/lib/graphKinds';
import GraphSearch from '@/components/GraphSearch';
import GraphFilters from '@/components/GraphFilters';
import GraphInspector from '@/components/GraphInspector';
import MemoryMap from '@/components/MemoryMap';

export default function GraphExplorer({project,folder,bookmark}){
 const {notes,projects,data}=useHub();
 const [id,setId]=useState(()=>bookmark.id||null),[focusRequest,focus]=useState(0);
 const [show,setShow]=useState(()=>bookmark.show||defaultFilters);
 const model=useMemo(()=>{
  const scope=project?new Set([project.note.id,...project.members.map(n=>n.id)]):folder?new Set([...notes,...projects.map(p=>p.note)].filter(n=>n.id.startsWith(folder+'/')).map(n=>n.id)):null;
  const kept=projectGraph(notes,projects,data,show.source).filter(n=>show[kindOf(n)]);
  return graph(kept,scope,{orphans:show.orphan});
 },[notes,projects,data,project,folder,show]);
 const counts=useMemo(()=>model.points.reduce((c,p)=>{const k=kindOf(p);c[k]=(c[k]||0)+1;return c},{}),[model]);
 const selected=model.points.find(p=>p.id===id);
 const links=useMemo(()=>selected?model.edges.flatMap(([a,b,types])=>a===selected||b===selected?[{node:a===selected?b:a,relations:[...types]}]:[]).sort((a,b)=>a.node.title.localeCompare(b.node.title)):[],[model,selected]);
 function select(node){bookmark.id=node?.id||null;setId(bookmark.id);if(node)focus(n=>n+1);}
 function filter(next){bookmark.show=next;setShow(next);}
 return <div className="grid gap-3">
  <div className="grid gap-2.5 sm:flex sm:items-center sm:justify-between">
   <div className="sm:w-72"><GraphSearch points={model.points} onSelect={select}/></div>
   <GraphFilters show={show} onChange={filter} counts={counts}/>
  </div>
  {(project||folder)&&<p className="sub break-words">{project?.name||folder} · Notes in this scope and their direct connections.</p>}
  <div className={'grid gap-3 items-start '+(selected?'min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(240px,0.36fr)]':'')}>
   <MemoryMap full model={model} selected={selected} onOpen={select} {...{bookmark,focusRequest}}/>
   {selected&&<GraphInspector selected={selected} links={links} onSelect={select} onClear={()=>select(null)}/>}
  </div>
 </div>;
}