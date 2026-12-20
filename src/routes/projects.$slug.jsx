import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {useEffect,useState} from 'react';
import {ChevronLeft,Network,Plus,Link2,Pencil,History,BookOpenCheck,Copy,Trash2} from 'lucide-react';
import {useHub,copy,attempt} from '@/lib/context';
import {connections,graphRoute,recallRoute} from '@/lib/projectLinks';
import {contextRules,isDecision,isRecap,projectTag} from '@/lib/projectData';
import ProjectForm from '@/components/projects/ProjectForm';
import LinkMemories from '@/components/projects/LinkMemories';
import DecisionForm from '@/components/projects/DecisionForm';
import MemoryList from '@/components/MemoryList';
import AgentMemorySetup from '@/components/projects/AgentMemorySetup';
import ProjectAttachments from '@/components/projects/ProjectAttachments';
import SharedMemory from '@/components/projects/SharedMemory';
export const Route=createFileRoute('/projects/$slug')({head:()=>({meta:[{title:'Project · NexusCore'}]}),validateSearch:s=>({kind:['decisions','recaps'].includes(s.kind)?s.kind:undefined}),component:Project});
function Project(){
 const {projects,data,edit,save,recordRecent}=useHub(),{slug}=Route.useParams(),{kind}=Route.useSearch(),navigate=useNavigate();
 const [dialog,set]=useState(''),p=projects.find(p=>p.slug===slug),key=p?.key;
 useEffect(()=>{recordRecent('project',key);},[recordRecent,key]);
 if(!p)return <Link className="quiet" to="/projects">Project not found · Back to projects</Link>;
 const options=connections(data,projects,p.key),list=p.members.filter(n=>kind==='decisions'?isDecision(n):kind==='recaps'?isRecap(n):true);
 const Dialog={edit:ProjectForm,link:LinkMemories,log:DecisionForm,share:SharedMemory}[dialog];
 async function remove(){if(!confirm('Delete the project brief and rules? Notes and their tags will remain. Any desktop schedule will stop producing recaps.'))return;const ok=await attempt(async()=>{await save(null,p.note);return true});if(ok)navigate({to:'/projects'})}
 return <><Link to="/projects" className="quiet mb-4"><ChevronLeft size={15}/>Projects</Link>
 <div className="page-head"><h1 className="break-words min-w-0">{p.name}</h1><div className="flex gap-2 items-center flex-wrap"><Link className="control" {...graphRoute(p)}><Network size={15}/>Graph</Link><Link className="control" {...recallRoute(p)}><History size={15}/>Recollection</Link><button className="control text-primary" onClick={()=>set('share')}>Share memory</button><button className="iconbtn" title="Edit project and rules" onClick={()=>set('edit')}><Pencil size={16}/></button><button title="Delete project" className="iconbtn hover:text-destructive" onClick={remove}><Trash2 size={16}/></button></div></div>
 <section className="panel p-5 grid gap-4 mb-6">
  <p className="whitespace-pre-wrap break-words">{p.description||'Add a project brief to guide future sessions.'}</p>
  <div className="flex flex-wrap gap-2 items-center"><span className="sub mr-1">Connections</span>{p.links.map(ref=>{const o=options.find(x=>x.key===ref.key);return o?<Link key={o.key} className="control max-w-full truncate" {...o.to}>{o.label}</Link>:<span key={ref.key} className="sub">{ref.label} · unavailable</span>})}<button className="quiet text-primary" onClick={()=>set('edit')}><Plus size={14}/>Manage</button></div>
  <details className="border-t pt-3"><summary className="cursor-pointer font-medium">Memory rules</summary><p className="sub whitespace-pre-wrap mt-3 break-words">{p.rules}</p><button className="quiet mt-3" onClick={()=>copy(contextRules(p))}><Copy size={14}/>Copy project instructions</button></details>
 </section>
 <AgentMemorySetup key={'agent-'+p.key} project={p}/>
 <ProjectAttachments key={'files-'+p.key} project={p}/>
 <div className="flex gap-3 flex-wrap items-center mb-4"><button className="control" onClick={()=>edit({body:'\n\n'+projectTag(slug)})}><Plus size={16}/>New memory</button><button className="control" onClick={()=>set('link')}><Link2 size={16}/>Link memories</button><button className="control text-primary" onClick={()=>set('log')}><BookOpenCheck size={16}/>Log decision</button></div>
 <div className="flex flex-wrap gap-5 mb-3">{[[undefined,'All memories'],['decisions','Decisions'],['recaps','Recaps']].map(([value,title])=><Link key={title} to="/projects/$slug" params={{slug}} search={{kind:value}} className={'quiet '+(kind===value?'text-primary':'')}>{title}{kind===value?' · '+list.length:''}</Link>)}</div>
 <MemoryList key={kind||'all'} items={list} empty={kind==='decisions'?'No decisions logged yet.':kind==='recaps'?'Run a recollection to create a recap.':'Link existing notes or create a memory for this project.'}/>
 {Dialog&&<Dialog key={p.key} project={p} close={()=>set('')}/>}</>;
}