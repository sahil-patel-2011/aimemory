import {RefreshCw,Trash2} from 'lucide-react';
import {useHub,attempt,dateText} from '@/lib/context';
import {displaySchedule,engines} from '@/lib/recollection';
export default function ScheduleList({jobs,onJobs,refresh,issue}){
 const {desktop}=useHub();
 async function remove(job){
  if(!window.confirm('Remove this desktop schedule? A running task must finish first. Recaps are preserved.'))return;
  const result=await attempt(()=>desktop('remove',{key:job.key}),'Schedule removed');if(result)onJobs(result);
 }
 return <section className="panel p-5 grid gap-3"><div className="flex items-center justify-between gap-2"><h2>Desktop schedules</h2><button className="iconbtn" aria-label="Refresh schedules" onClick={refresh}><RefreshCw size={15}/></button></div>
  {issue?<p role="alert" className="text-destructive">{issue}</p>:!jobs?<p className="sub">Checking schedules…</p>:!jobs.length?<p className="sub">No schedules on this laptop.</p>:jobs.map(job=><div key={job.key} className="border-t pt-3 flex items-start gap-3">
   <div className="min-w-0 grow grid gap-1"><h3 className="break-words">{job.name}</h3><p className="sub break-words">{engines[job.engine]} · {job.source}<br/>{displaySchedule(job)}</p>
   {job.next&&<p className="sub">Next: {dateText(job.next)}</p>}
   <p className="sub break-words">{job.lastAttempt?'Last attempt: '+dateText(job.lastAttempt)+' · ':''}{job.status}</p>
   {job.lastFile&&<small className="text-muted-foreground break-all">{job.lastFile}</small>}</div>
   <button className="iconbtn hover:text-destructive" aria-label={'Remove schedule for '+job.name} onClick={()=>remove(job)}><Trash2 size={15}/></button>
  </div>)}
 </section>;
}