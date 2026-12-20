import {useHub} from '@/lib/context';
import {belongs,membership} from '@/lib/projectData';
export default function ProjectTags({body,setBody}){
 const {projects}=useHub();
 if(!projects.length)return null;
 return <fieldset className="min-w-0"><legend className="text-[13px] text-muted-foreground mb-2">Projects</legend>
  <div className="flex flex-wrap gap-2 max-h-28 overflow-auto">{projects.map(p=>{const linked=belongs({body},p.slug);return <button type="button" className="control max-w-full aria-pressed:text-primary aria-pressed:bg-primary/10" aria-pressed={linked} key={p.key} onClick={()=>setBody(membership(body,p.slug,!linked))}><span className="truncate">{p.name}</span></button>})}</div>
 </fieldset>;
}