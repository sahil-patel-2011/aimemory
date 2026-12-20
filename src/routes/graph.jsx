import { createFileRoute,Link,useNavigate } from '@tanstack/react-router';
import {useState} from 'react';
import {useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import ProjectSelect from '@/components/projects/ProjectSelect';
import GraphExplorer from '@/components/GraphExplorer';
import VaultPicker from '@/components/VaultPicker';
export const Route=createFileRoute('/graph')({validateSearch:s=>({project:typeof s.project==='string'?s.project:undefined}),head:()=>({meta:[{title:'Graph view · NexusCore'}]}),component:Graph});
function Graph(){
 const {projects}=useHub(),navigate=useNavigate(),search=Route.useSearch();
 const project=projects.find(p=>p.slug===search.project),[tools,show]=useState(true);
 return <><div className="page-head"><h1>Graph view</h1><VaultPicker/></div>
 <div className="flex flex-wrap gap-x-5 gap-y-3 items-center mb-4"><ProjectSelect compact value={project?.slug} onChange={value=>navigate({to:'/graph',search:{project:value||undefined}})}/><label className="sub flex items-center gap-2"><input type="checkbox" checked={tools} onChange={e=>show(e.target.checked)}/>Show sources</label><Link className="quiet text-primary" {...(project?projectRoute(project):{to:'/projects'})}>{project?'Open project':'Manage projects'}</Link></div>
 <GraphExplorer key={project?.key||'all'} project={project} showTools={tools}/></>;
}