import {createFileRoute,Link} from '@tanstack/react-router';
import {useCallback,useState,useEffect} from 'react';
import {CalendarClock,KeyRound} from 'lucide-react';
import {useHub} from '@/lib/context';
import {isRecap} from '@/lib/projectData';
import ProjectSelect from '@/components/projects/ProjectSelect';
import RecapForm from '@/components/recall/RecapForm';
import ScheduleList from '@/components/recall/ScheduleList';
import MemoryList from '@/components/MemoryList';
import SectionTabs from '@/components/SectionTabs';
import {memoryItems} from '@/components/frame/navigation';
export const Route=createFileRoute('/recollection')({head:()=>({meta:[{title:'Recaps · NexusCore'}]}),validateSearch:s=>({project:typeof s.project==='string'?s.project:undefined}),component:Recollection});
function Recollection(){
 const {projects,desktop,data,openFolder}=useHub(),search=Route.useSearch(),navigate=Route.useNavigate();
 const [jobs,onJobs]=useState(null),[issue,error]=useState('');
 const project=projects.find(p=>p.slug===search.project)||(!search.project?projects[0]:null);
 const refresh=useCallback(()=>{if(desktop)desktop('jobs').then(result=>{error('');onJobs(result)}).catch(e=>error(e.message))},[desktop]);
 useEffect(()=>{refresh();window.addEventListener('focus',refresh);return ()=>window.removeEventListener('focus',refresh)},[refresh]);
 const initial=jobs?.find(j=>j.key===project?.key);
 return <><div className="page-head"><h1>Recaps</h1><Link to="/models" className="control"><KeyRound size={15}/>Models & keys</Link></div>
 <SectionTabs label="Memory views" items={memoryItems}/>
 <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-start">
  <section className="panel p-5 grid gap-4"><h2 className="flex items-center gap-2"><CalendarClock size={17} className="text-primary"/>Project recap</h2>
   {projects.length>0&&<label className="label">Project<ProjectSelect value={project?.slug} onChange={v=>navigate({search:{project:v||undefined}})} placeholder="Choose project"/></label>}
   {!project?<Link className="quiet text-primary justify-self-start" to="/projects">Create or open a project</Link>:desktop&&!jobs&&!issue?<p className="sub">Loading desktop settings…</p>:<RecapForm key={project.key} {...{project,onJobs,initial}}/>}
  </section>
  <div className="grid min-w-0 gap-5">{desktop&&<ScheduleList {...{jobs,onJobs,issue}} refresh={()=>{refresh();if(data.mode==='disk')openFolder(true,true)}}/>}
   <section className="grid gap-3 min-w-0"><h2>Saved recaps</h2><MemoryList items={project?.members.filter(isRecap)||[]} empty="Your first recap will appear here as a linked Markdown note."/></section>
  </div>
 </div></>;
}