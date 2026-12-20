import {useMemo,useState} from 'react';
import {useHub} from '@/lib/context';
import {projectGraph} from '@/lib/projectLinks';
import {graph} from '@/lib/graph';
import GraphSearch from '@/components/GraphSearch';
import GraphInspector from '@/components/GraphInspector';
import MemoryMap from '@/components/MemoryMap';

export default function GraphExplorer({project,showTools}){
 const {notes,projects,data}=useHub();
 const [id,setId]=useState(null);
 const model=useMemo(()=>{
  const scope=project?new Set([project.note.id,...project.members.map(n=>n.id)]):null;
  return graph(projectGraph(notes,projects,data,showTools),scope);
 },[notes,projects,data,project,showTools]);
 const selected=model.points.find(p=>p.id===id);
 const links=useMemo(()=>selected?model.edges.flatMap(([a,b,types])=>a===selected||b===selected?[{node:a===selected?b:a,relations:[...types]}]:[]).sort((a,b)=>a.node.title.localeCompare(b.node.title)):[],[model,selected]);
 function select(node){setId(node.id);}
 return <div className="grid gap-3">
  <GraphSearch points={model.points} onSelect={select}/>
  {project&&<p className="sub">Showing this project, its notes, and their direct connections.</p>}
  <div className="grid gap-3 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(230px,0.37fr)] items-start">
   <div className="min-w-0">
    <MemoryMap full model={model} selected={selected} onOpen={select}/>
    <div className="sub flex flex-wrap gap-x-4 gap-y-1 mt-2" aria-label="Graph legend"><span>● Note</span><span>■ Project</span>{showTools&&<span>◆ Source</span>}<span>Solid: direct link</span><span>Dashed: project membership</span></div>
   </div>
   <GraphInspector selected={selected} links={links} onSelect={select} onClear={()=>setId(null)}/>
  </div>
 </div>;
}