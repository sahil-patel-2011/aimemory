// Desktop only. Persist each claimed slot before sending anything, including across restarts.
import { join } from 'node:path';
import { mkdir,readFile,writeFile,rename } from 'node:fs/promises';
import { z } from 'zod';
import { home,approvedVault,createRecap } from './projectFiles.js';
import { nextTime } from '../lib/recollection.js';
import { checkKey } from './models.js';
const file=join(home,'recollection.json');
const schema=z.object({key:z.string().regex(/^[a-zA-Z0-9-]{1,64}$/),slug:z.string().regex(/^[a-z0-9-]{1,48}$/),source:z.string().regex(/^[a-z][a-z0-9_-]{0,29}$/),path:z.string().min(1).max(2048),engine:z.enum(['digest','lm','anthropic','openai']),model:z.string().max(160),cadence:z.enum(['manual','daily','weekly','once']),day:z.number().int().min(0).max(6),time:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),date:z.string().max(10),consent:z.boolean()});
function validate(input){
 const parsed=schema.safeParse(input);if(!parsed.success)throw Error('Check your project, model, time and source.');
 const job=parsed.data;
 if(job.engine!=='digest'&&(!job.consent||!job.model.trim()))throw Error('Choose a model and confirm processing for this project.');
 if(job.cadence==='once'&&(!/^\d{4}-\d{2}-\d{2}$/.test(job.date)||!(nextTime(job,Date.now())>Date.now())))throw Error('Choose a future date and time.');
 return job;
}
let jobs=[],timer,running=false;
async function persist(next){
 await mkdir(home,{recursive:true,mode:0o700});
 await writeFile(file+'.tmp',JSON.stringify(next,null,2),{mode:0o600});await rename(file+'.tmp',file);jobs=next;
}
async function once(fn){if(running)throw Error('Another desktop task is running. Try again shortly.');running=true;try{return await fn()}finally{running=false}}
export function manage(action,input){
 if(action==='jobs')return jobs;
 return once(async()=>{
  if(action==='remove'){await persist(jobs.filter(j=>j.key!==input.key));return jobs}
  const job=validate(input);
  if(action==='run')return createRecap(job);
  const {p}=await approvedVault(job);await checkKey(job.engine);
  if(job.cadence==='manual')throw Error('Select a schedule.');
  const item={...job,name:p.name,next:nextTime(job,Date.now()),status:'Scheduled'};
  await persist([...jobs.filter(j=>j.key!==job.key),item]);return jobs;
 });
}
async function tick(){
 if(running)return;
 const job=jobs.find(j=>j.next&&j.next<=Date.now());if(!job)return;
 await once(async()=>{
  const item={...job,next:job.cadence==='once'?null:nextTime(job,Date.now()),status:'Running',lastAttempt:Date.now()};
  const update=()=>persist(jobs.map(j=>j.key===job.key?item:j));await update();
  try{const result=await createRecap(item);item.lastSuccess=result.time;item.lastFile=result.file;item.status='Saved'}
  catch(e){item.status=e.code?'Could not access the approved project folder.':e.message.slice(0,240)}
  await update();
 });
}
export async function startScheduler(){
 jobs=JSON.parse(await readFile(file,'utf8').catch(e=>{if(e.code==='ENOENT')return '[]';throw e}));
 for(const job of jobs)if(job.status==='Running')job.status='Interrupted · check the vault before retrying';
 const wake=()=>{tick().catch(()=>console.error('Could not update the desktop schedule. Check the local settings directory.'))};
 clearInterval(timer);timer=setInterval(wake,30000);wake();
}