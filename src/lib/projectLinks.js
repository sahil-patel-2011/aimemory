import { defaults, membership, projectDocument } from '@/lib/projectData';
import { noteRoute } from '@/lib/context';
export const projectRoute=p=>({to:'/projects/$slug',params:{slug:p.slug}});
export const graphRoute=p=>({to:'/graph',search:{project:p?.slug}});
export const recallRoute=p=>({to:'/recollection',search:{project:p?.slug}});
export function connections(data,projects=[],except){
 return [
  ...projects.filter(p=>p.key!==except).map(p=>({key:'project:'+p.key,label:'Project · '+p.name,kind:'Project',to:projectRoute(p)})),
  ...data.accounts.map(a=>({key:'provider:'+a.id,label:a.app+(a.label?' · '+a.label:''),source:a.label?null:a.app,group:3,kind:'Provider',to:{to:'/providers/$profileId',params:{profileId:a.id}}})),
  ...data.connectors.map(c=>({key:'tool:'+c.id,label:c.name,kind:'Connector',group:1,to:{to:'/connectors'}})),
  {key:'model:lm',label:'LM Studio / LM Link',kind:'Model',group:1,to:{to:'/models'}},
  {key:'model:openai',label:'OpenAI API',kind:'Model',group:1,to:{to:'/models'}},
  {key:'model:anthropic',label:'Anthropic API',kind:'Model',group:1,to:{to:'/models'}}
 ];
}
export function projectGraph(notes,projects,data,full){
 const available=connections(data), ids=new Set(notes.map(n=>n.id));
 const nodes=[...notes],used=new Map();
 function edge(link,target){
  if(!link)return;
  if(!used.has(link.key))used.set(link.key,{id:link.key,title:link.label,kind:link.kind,group:link.group,body:'',refs:[],route:link.to});
  used.get(link.key).refs.push(target);
 }
 for(const project of projects){
  const {note}=project;const refs=project.members.filter(n=>ids.has(n.id)).map(n=>n.id);
  nodes.push({...note,body:'',title:project.name,kind:'Project',route:projectRoute(project),refs});
  for(const ref of project.links){
   const other=projects.find(p=>'project:'+p.key===ref.key);
   if(other)refs.push(other.note.id);
   else if(full)edge(available.find(a=>a.key===ref.key),note.id);
  }
 }
 if(full){
  const sources=new Map(available.filter(a=>a.source).map(a=>[a.source,a]));
  for(const n of notes){
   if(n.source!=='Manual')edge(sources.get(n.source),n.id);
   const engine=n.body.match(/(?:^|\s)#engine\/(lm|anthropic|openai)(?=\s|$)/)?.[1];
   if(engine)edge(available.find(a=>a.key==='model:'+engine),n.id);
  }
 }
 return [...nodes,...used.values()];
}
export const graphTarget=n=>n.route||noteRoute(n);
export function sampleProjects(notes){
 const groups=[['nexuscore','NexusCore','Keep local Markdown and agent tools available across desktop clients.',[0,3,4],['0','2','3']],['interface','Design system','Refine the workspace, accessibility and interaction patterns.',[1],['1']],['research','Memory research','Compare retrieval techniques and document findings.',[2],['4']]];
 const labels=['Claude Desktop','ChatGPT','Claude Code','Codex','Grok'];
 const tagged=notes.map(n=>{const g=n.sample&&groups.find(row=>row[3].includes(n.group));return g?{...n,body:membership(n.body,g[0],true)}:n});
 for(const [slug,name,description,,accounts] of groups){
  const p=projectDocument({name,description,slug,key:'sample-'+slug,links:accounts.map(id=>({key:'provider:'+id,label:labels[id]})),rules:defaults});
  if(!notes.some(n=>n.id===p.id))tagged.push({...p,time:Date.now(),sample:true});
 }
 return tagged;
}