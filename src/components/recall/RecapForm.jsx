import {useState} from 'react';
import { Link } from '@tanstack/react-router';
import {useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import {nextTime,sources} from '@/lib/recollection';
import Timing from '@/components/recall/Timing';
import RecapOptions from '@/components/recall/RecapOptions';
import AgentTask from '@/components/recall/AgentTask';
import RunRecap from '@/components/recall/RunRecap';
export default function RecapForm({project,onJobs,initial}){
 const {data,now}=useHub();
 const vaults=data.connectors.filter(c=>c.enabled&&c.type==='vault');
 const [spec,update]=useState({cadence:initial?.cadence||'manual',day:initial?.day??1,date:initial?.date||'',time:initial?.time||'09:00',engine:initial?.engine||'digest',model:initial?.model||'',sourceId:initial?vaults.find(c=>c.name===initial.source)?.id:vaults.length===1?vaults[0].id:''});
 const patch=v=>update(s=>({...s,...v})),source=vaults.find(c=>c.id===spec.sourceId);
 const ai=!['agent','digest'].includes(spec.engine),localIndex=!ai&&spec.engine==='digest'&&spec.cadence==='manual';
 const valid=spec.cadence==='manual'||(spec.time&&nextTime(spec,now)>now);
 const count=sources(project).length;
 return <div className="grid min-w-0 gap-5">
  <div className="sub"><p>{count} original memories · earlier recaps excluded</p>
   <details className="mt-3"><summary className="cursor-pointer text-foreground">Project rules & context</summary><p className="whitespace-pre-wrap my-3 break-words">{project.rules}</p><Link className="text-primary" {...projectRoute(project)}>Edit rules and linked notes</Link></details>
  </div>
  <Timing spec={spec} patch={patch}/>
  <RecapOptions {...{spec,patch,vaults,source,ai,localIndex}}/>
  {!count&&<Link className="quiet text-primary justify-self-start" {...projectRoute(project)}>Link a memory to get started</Link>}
  {!!valid&&(spec.engine==='agent'?<AgentTask {...{project,source,spec}}/>:<RunRecap key={JSON.stringify(spec)} {...{project,spec,source,ai,localIndex,onJobs}}/>)}
 </div>;
}