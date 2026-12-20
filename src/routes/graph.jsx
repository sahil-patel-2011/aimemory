import { createFileRoute,Link,useNavigate } from '@tanstack/react-router';
import {useMemo,useState} from 'react';
import {useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import GraphExplorer from '@/components/GraphExplorer';
import GraphWorkspaceNav from '@/components/GraphWorkspaceNav';
import GraphAiStarter from '@/components/GraphAiStarter';
import ProjectForm from '@/components/projects/ProjectForm';
export const Route=createFileRoute('/graph')({validateSearch:s=>({project:typeof s.project==='string'?s.project:undefined,folder:typeof s.folder==='string'?s.folder:undefined,all:s.all===true||undefined}),head:()=>({meta:[{title:'Graph view · NexusCore'}]}),component:Graph});
function getOrMake(map,key,create){if(!map.has(key))map.set(key,create());return map.get(key);}
function Graph(){
 const {projects,notes,data,graphSessions,switchVault}=useHub(),navigate=useNavigate(),search=Route.useSearch();
 const [tools,show]=useState(true),[dialog,setDialog]=useState(''),[waiting,wait]=useState(false);
 const workspace=data.mode==='disk'?'disk:'+(data.folderKey||'previous-folder'):data.mode;
 const session=getOrMake(graphSessions.current,workspace,()=>({scope:{},views:new Map()}));
 const scope=search.project||search.folder||search.all?search:session.scope;
 const paths=useMemo(()=>{
  const names=new Set();
  for(const n of [...notes,...projects.map(p=>p.note)]){
   const parts=n.id.split('/');for(let i=1;i<parts.length;i++)names.add(parts.slice(0,i).join('/'));
  }
  return [...names].sort((a,b)=>a.localeCompare(b));
 },[notes,projects]);
 const project=projects.find(p=>p.slug===scope.project),folder=!project&&paths.includes(scope.folder)?scope.folder:undefined;
 const viewKey=project?'project:'+project.key:folder?'folder:'+folder:'all';
 const bookmark=getOrMake(session.views,viewKey,()=>({}));
 function onScope(next){session.scope=next;return navigate({to:'/graph',search:next,resetScroll:false});}
 async function onVault(run){
  if(waiting)return false;
  wait(true);session.scope=project?{project:project.slug}:folder?{folder}:{all:true};
  try{const ok=await run();if(ok)await navigate({to:'/graph',search:{},replace:true,resetScroll:false});return ok;}
  finally{wait(false);}
 }
 return <><div className="page-head"><h1>Graph view</h1><button className="control text-primary" onClick={()=>setDialog('ai')}>Start from AI</button></div>
  <div className="grid gap-4 xl:grid-cols-[minmax(0,200px)_minmax(0,1fr)] items-start">
   <GraphWorkspaceNav {...{project,folder,paths,onScope,onVault,waiting}}/>
   <div className="min-w-0"><div className="flex flex-wrap gap-x-5 gap-y-2 items-center mb-3"><label className="sub flex items-center gap-2"><input type="checkbox" checked={tools} onChange={e=>show(e.target.checked)}/>Show sources</label><Link className="quiet text-primary" {...(project?projectRoute(project):{to:'/projects'})}>{project?'Open project':'Manage projects'}</Link></div>
   <GraphExplorer key={JSON.stringify([workspace,viewKey])} {...{project,folder,bookmark}} showTools={tools}/></div>
  </div>
  {dialog==='ai'&&<GraphAiStarter key={workspace} initial={project} folder={folder} close={()=>setDialog('')} newProject={()=>setDialog('project')} usePersonal={()=>onVault(()=>switchVault('personal'))} onImported={p=>{setDialog('');onScope({project:p.slug});}}/>}
  {dialog==='project'&&<ProjectForm close={()=>setDialog('')} onSaved={p=>{onScope({project:p.slug});setDialog('ai');}}/>}
 </>;
}