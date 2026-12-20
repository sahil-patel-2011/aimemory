import {Link} from '@tanstack/react-router';
import {Copy,Download} from 'lucide-react';
import {taskPrompt,displaySchedule} from '@/lib/recollection';
import {saveFile} from '@/lib/vault';
import {copy} from '@/lib/context';
export default function AgentTask({project,source,spec}){
 const text=taskPrompt(project,source,spec);
 return <div className="grid min-w-0 gap-3 border-t pt-4">
  <h3>Instructions for your desktop agent</h3>
  <p className="sub">Paste this into an agent with MCP access{spec.cadence!=='manual'?' and scheduling support':''}. Confirm the task in that app. Copying instructions does not start an automation.</p>
  {!source&&<p className="sub">Before running, <Link className="text-primary" to="/connectors">connect the project folder</Link> and make sure your agent can read it.</p>}
  <details><summary className="sub cursor-pointer">Review prompt · {displaySchedule(spec)}</summary><div className="code-box my-3 max-h-64 overflow-auto">{text}</div></details>
  <div className="flex gap-3 flex-wrap"><button className="control text-primary" onClick={()=>copy(text,'Task copied · paste into your desktop agent')}><Copy size={15}/>Copy agent task</button><button className="quiet" onClick={()=>saveFile('Task - '+project.slug+'.md',text)}><Download size={15}/>Download</button></div>
 </div>;
}