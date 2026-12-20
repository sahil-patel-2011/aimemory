import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {ArrowUpRight,FolderKanban,Plus,Network} from 'lucide-react';
import {useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import {isDecision} from '@/lib/projectData';
import ProjectForm from '@/components/projects/ProjectForm';
import VaultPicker from '@/components/VaultPicker';
export const Route=createFileRoute('/projects/')({head:()=>({meta:[{title:'Projects · NexusCore'}]}),component:Projects});
function Projects(){
 const {projects}=useHub(),[creating,create]=useState(false);
 return <><div className="page-head"><div className="flex gap-3 items-center"><h1>Projects</h1><VaultPicker/></div><div className="flex gap-3"><Link className="control" to="/graph"><Network size={16}/>Graph</Link><button className="control text-primary" onClick={()=>create(true)}><Plus size={16}/>New project</button></div></div>
  <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))]">{projects.map(p=><Link key={p.key} {...projectRoute(p)} className="panel p-5 flex flex-col gap-3 hover:bg-muted transition-colors">
   <div className="flex gap-3 items-center"><FolderKanban size={19} className="text-primary"/><h2 className="truncate grow">{p.name}</h2><ArrowUpRight size={17} className="text-muted-foreground"/></div>
   <p className="sub line-clamp-2 break-words">{p.description||'#project/'+p.slug}</p>
   <div className="border-t mt-auto pt-3 flex flex-wrap gap-x-4 sub"><span>{p.members.length} memories</span><span>{p.members.filter(isDecision).length} decisions</span><span>{p.links.length} connections</span></div>
  </Link>)}</div>
  {!projects.length&&<div className="panel empty"><FolderKanban className="mx-auto mb-4 text-primary"/><p>Create a project to organize memories, decisions and connections.</p></div>}
  {creating&&<ProjectForm close={()=>create(false)}/>}
 </>;
}