import { useState } from 'react';
import { Play,CalendarClock,Loader2 } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import {toast} from 'sonner';
import {useHub,noteRoute} from '@/lib/context';
import {engines,sources,localDigest,recollection} from '@/lib/recollection';
export default function RunRecap({project,spec,source,ai,localIndex,onJobs}){
 const {desktop,data,save,openFolder,busy}=useHub(),navigate=useNavigate();
 const [pending,wait]=useState(false),[issue,error]=useState(''),[agree,confirm]=useState(false);
 const input=sources(project),scheduled=spec.cadence!=='manual';
 const available=localIndex||(desktop&&data.mode==='disk'&&source);
 async function run(){
  wait(true);error('');
  try{
   if(localIndex){const time=Date.now(),summary=localDigest(input,time-86400000);const result=await save(recollection(project,input,summary,time,'digest'));navigate(noteRoute(result));return}
   const payload={...spec,key:project.key,slug:project.slug,source:source.name,path:source.path,consent:agree,model:spec.model.trim()};
   const result=await desktop(scheduled?'schedule':'run',payload);
   if(scheduled){onJobs(result);toast.success('Desktop schedule saved');return}
   const refreshed=await openFolder(true,true);
   if(refreshed)navigate(noteRoute({id:result.file}));else toast.info('Saved on disk. Refresh the vault to see the recap.');
  }catch(e){error(e.message)}finally{wait(false)}
 }
 return <div className="grid min-w-0 gap-4">
  {ai&&<label className="flex items-start gap-3 sub"><input className="mt-1" type="checkbox" checked={agree} onChange={e=>confirm(e.target.checked)}/><span>Allow {engines[spec.engine]} to process the brief, rules and full contents of every tagged original note{scheduled?', including future notes, on each run':''}. {spec.engine==='lm'?'LM Link may process them on another device.':'This sends data to a cloud provider and may incur API charges.'}</span></label>}
  {scheduled&&<p className="sub">One desktop schedule per project. Saving replaces the previous one. Leave the local launcher running; the browser can close. Missed slots combine into one run on restart.</p>}
  {!localIndex&&available&&<p className="sub">The laptop saves full local copies of the project brief and tagged notes before generating a recap. Find the originals in the vault’s hidden .nexuscore-history folder or vault ZIP, even if AI generation fails.</p>}
  {issue&&<p role="alert" className="text-destructive break-words">{issue}</p>}
  <button className="control text-primary justify-self-start" disabled={pending||busy||!available||!input.length||(ai&&(!agree||!spec.model.trim()))} onClick={run}>{pending?<Loader2 className="animate-spin" size={16}/>:scheduled?<CalendarClock size={16}/>:<Play size={15}/>}{pending?'Working…':scheduled?'Save desktop schedule':'Run now'}</button>
 </div>;
}