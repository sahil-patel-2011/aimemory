import {Link} from '@tanstack/react-router';
import {Copy,FilePenLine} from 'lucide-react';
import {useHub,copy,noteRoute} from '@/lib/context';
import {handoffPrompt,checkpoint} from '@/lib/gateway';
import {useState} from 'react';
export default function Handoff(){
 const {notes,name,data,edit}=useHub();const note=notes.find(n=>n.id.toLowerCase()==='handoff.md');
 const sources=data.connectors.filter(c=>c.enabled&&c.type==='vault');
 const [chosen,choose]=useState('');
 const source=sources.find(c=>c.id===chosen)||(sources.length===1?sources[0]:null);
 return <section className="panel p-5 grid gap-3"><h2>Session handoff</h2>
 <p className="sub">{name} · Save your goal, decisions and next step in one note. After switching desktop accounts, ask the next assistant to read it.</p>
 {data.mode!=='disk'&&<p className="sub">Browser vaults are private to this browser. <Link className="text-primary" to="/settings">Open a shared folder</Link> for live access through MCP.</p>}
 {note&&<Link {...noteRoute(note)} className="text-primary w-fit">Handoff.md</Link>}
 <div className="flex gap-3 items-center flex-wrap"><button className="control" onClick={()=>edit(note||checkpoint)}><FilePenLine size={15}/>{note?'Update':'Create'} checkpoint</button>
 {note&&<button className="control" onClick={()=>copy(note.body,'Checkpoint copied')}><Copy size={15}/>Copy Markdown</button>}
 </div>
 {data.mode==='disk'&&(!sources.length?<Link className="quiet justify-self-start text-primary" to="/connectors">Add a Markdown source to share this folder</Link>:<div className="border-t pt-4 grid gap-3">
  <label className="label">Desktop MCP source<select className="field" value={source?.id||''} onChange={e=>choose(e.target.value)}>{sources.length>1&&<option value="">Select the same folder as your open vault</option>}{sources.map(c=><option key={c.id} value={c.id}>{c.name} · {c.path}</option>)}</select></label>
  {source&&<><p className="sub">Check the path matches this vault and the saved gateway configuration. Paste the prompt in your desktop app. {source.write?'Review changes before approving a write.':'This source is read-only. Save the suggested Markdown here.'}</p>
  <div className="flex gap-4 flex-wrap"><button className="quiet" onClick={()=>copy(handoffPrompt(source,true),'Checkpoint prompt copied')}><Copy size={14}/>Copy checkpoint prompt</button><button className="quiet" onClick={()=>copy(handoffPrompt(source),'Resume prompt copied')}><Copy size={14}/>Copy resume prompt</button></div></>}
 </div>)}
 </section>;
}