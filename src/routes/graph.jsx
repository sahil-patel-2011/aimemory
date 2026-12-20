import { createFileRoute,Link,useNavigate } from '@tanstack/react-router';
import {useState} from 'react';
import {useHub} from '@/lib/context';
import {graphTarget,projectRoute} from '@/lib/projectLinks';
import ProjectSelect from '@/components/projects/ProjectSelect';
import MemoryMap from '@/components/MemoryMap';
import VaultPicker from '@/components/VaultPicker';
export const Route=createFileRoute('/graph')({validateSearch:s=>({project:typeof s.project==='string'?s.project:undefined}),head:()=>({meta:[{title:'Graph view · NexusCore'}]}),component:Graph});
function Graph(){
 const {notes,projects}=useHub(),navigate=useNavigate(),search=Route.useSearch();
 const project=projects.find(p=>p.slug===search.project),[tools,show]=useState(true);
 return <><div className="page-head"><h1>Graph view</h1><VaultPicker/></div>
 <div className="flex flex-wrap gap-x-5 gap-y-3 items-center mb-4"><ProjectSelect compact value={project?.slug} onChange={value=>navigate({to:'/graph',search:{project:value||undefined}})}/><label className="sub flex items-center gap-2"><input type="checkbox" checked={tools} onChange={e=>show(e.target.checked)}/>Show connections</label><Link className="quiet text-primary" {...(project?projectRoute(project):{to:'/projects'})}>{project?'Open project':'Manage projects'}</Link></div>
 <MemoryMap full key={project?.key||'all'} project={project} notes={project?.members||notes} showTools={tools} onOpen={n=>navigate(graphTarget(n))}/>
 <div className="sub flex flex-wrap items-center gap-4 mt-4"><span>● Memory</span><span className="text-primary">■ Project</span>{tools&&<span>◆ Provider or connector</span>}</div><p className="sub mt-2">Select a node to open it. Lines show note links, project membership and sources, not live permissions.</p></>;
}