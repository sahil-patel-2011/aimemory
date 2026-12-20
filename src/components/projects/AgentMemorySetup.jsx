import {useState} from 'react';
import {Link} from '@tanstack/react-router';
import {toast} from 'sonner';
import {useHub,attempt,copy} from '@/lib/context';
import {agentKinds,importContextPrompt,installMemory,memoryInstructions} from '@/lib/agentMemory';
import {projectTag} from '@/lib/projectData';

export default function AgentMemorySetup({project}){
 const {data,folders,edit}=useHub();
 const vaults=data.connectors.filter(c=>c.enabled&&c.type==='vault');
 const [agent,setAgent]=useState('Claude Code'),[selected,select]=useState(''),[pending,wait]=useState(false);
 const source=vaults.find(c=>c.id===selected)||(vaults.length===1?vaults[0]:null);
 async function install(){
  wait(true);
  try{await attempt(async()=>{
   const root=await window.showDirectoryPicker({mode:'readwrite'});
   if(data.folder&&await root.isSameEntry(data.folder))throw Error('Choose the coding repository, not the active vault folder.');
   if(!window.confirm(`Add NexusCore instructions, a memory skill and supported lifecycle settings to ${root.name}? Review these changes before trusting the repository in your agent.`))return;
   await installMemory(root,agent,project,source);
   toast.success('Repository setup saved. Restart the agent and review its permissions.');
  });}
  finally{wait(false)}
 }
 function newImport(){const stamp=new Date().toISOString();edit({title:`Context import - ${project.slug} - ${stamp.replace(/[:.]/g,'-')}`,body:`# Project context import\n\nImported at: ${stamp}\n\nPaste the reviewed context export here.\n\n${projectTag(project.slug)}`});}
 return <details className="panel px-5 py-4 mb-4"><summary className="font-medium cursor-pointer">Coding agents & first-time import</summary><div className="grid gap-4 mt-3">
  <p className="sub">Export context from the current chat once. Then connect the same Markdown vault in your coding agent so later sessions can pick up where you left off.</p>
  <div className="flex flex-wrap gap-2"><button className="control" onClick={()=>copy(importContextPrompt(project),'Export prompt copied')}>Copy export prompt</button><button className="control" onClick={newImport}>Paste into a project memory</button></div>
  <div className="grid gap-3 border-t pt-4 sm:grid-cols-2"><label className="label">Coding agent<select className="field" value={agent} onChange={e=>setAgent(e.target.value)}>{agentKinds.map(a=><option key={a}>{a}</option>)}</select></label>
  <label className="label">Markdown connector<select className="field" value={source?.id||''} onChange={e=>select(e.target.value)}><option value="">Choose the same vault</option>{vaults.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></label></div>
  <p className="sub">Complete <Link className="text-primary" to="/mcp">MCP setup</Link> first. Install into your repository root, not the vault. Start a new session and approve the agent’s normal tool permissions. On supported versions, review and trust the Claude Code or Codex compaction settings; the reminders don’t copy transcripts. Write-enabled MCP is required for the agent to save checkpoints itself. The optional memory skill is /nexuscore-memory in Claude Code and $nexuscore-memory in Codex.</p>
  <div className="flex gap-2 flex-wrap"><button className="control text-primary" disabled={!folders||!source||pending} onClick={install}>{pending?'Installing…':'Install into repository'}</button><button className="control" disabled={!source} onClick={()=>copy(memoryInstructions(project,source),'Startup instructions copied')}>Copy startup instructions</button></div>
  {!folders&&<p className="sub">Open the standalone app in Chrome or Edge to install into a repository directly.</p>}
 </div></details>;
}