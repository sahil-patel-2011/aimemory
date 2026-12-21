import { createFileRoute,Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowRight,FolderOpen,Terminal,Pencil,Trash2,Plus,KeyRound } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import ConnectorForm from '@/components/ConnectorForm';
import SectionTabs from '@/components/SectionTabs';
import {toolItems} from '@/components/frame/navigation';
import { useHub } from '@/lib/context';
export const Route=createFileRoute('/connectors')({head:()=>({meta:[{title:'Folders & tools · NexusCore'}]}),component:Connectors});
function Connectors(){
 const {data,change,busy}=useHub(),[editing,edit]=useState(null);
 function update(c,remove=false){
  if(remove&&!window.confirm(`Remove ${c.name} from the configuration? This will not delete your files.`))return;
  const connectors=remove?data.connectors.filter(x=>x.id!==c.id):data.connectors.map(x=>x.id===c.id?{...x,enabled:!x.enabled}:x);
  change({connectors,prepared:false},`${remove?'Removed':c.enabled?'Disabled':'Enabled'} ${c.name} in gateway draft`);
 }
 return <><div className="page-head"><h1>Folders & tools</h1><div className="flex flex-wrap gap-2"><Link to="/models" className="control"><KeyRound size={16}/>API keys</Link><button className="control" onClick={()=>edit({})}><Plus size={16}/>Add connector</button></div></div>
 <SectionTabs label="Connect AI views" items={toolItems}/>
 <div className="panel p-5 mb-5"><div className="flex justify-between gap-5 flex-wrap items-center"><h2>Shared desktop gateway</h2><Link to="/mcp" className="quiet">MCP setup <ArrowRight size={15}/></Link></div>
 <p className="sub mt-2 max-w-xl">Add a folder or installed tool once, then point every desktop app at the same configuration. Each app starts its own local process.</p></div>
 <Link to="/models" className="panel flex items-center gap-4 p-5 mb-5 hover:bg-muted"><div className="flex-1"><h2>LM Studio & LM Link</h2><p className="sub mt-2">Process memories on this laptop or a preferred linked device. Manage models and API keys.</p></div><ArrowRight size={16}/></Link>
 <section className="panel"><div className="panel-head"><h2>Sources · {data.connectors.length}</h2><span className="sub">{data.connectors.filter(c=>c.enabled).length} enabled in draft</span></div>
 {data.connectors.map(c=>{const Icon=c.type==='vault'?FolderOpen:Terminal;return <div key={c.id} className="flex items-center px-5 py-4 gap-3 border-t"><Icon size={20} className="text-primary"/><div className="min-w-0 flex-1"><h3 className="truncate">{c.name}</h3><p className="sub truncate" title={c.path}>{c.path}</p><small className="sub">{c.type==='vault'?c.write?'Full access':'Read only':'External permissions'}</small></div><button title="Edit connector" className="iconbtn" onClick={()=>edit(c)}><Pencil size={16}/></button><button title="Remove connector" className="iconbtn" onClick={()=>update(c,true)}><Trash2 size={16}/></button><Switch checked={c.enabled} disabled={busy} aria-label={`Route ${c.name}`} onCheckedChange={()=>update(c)}/></div>})}
 {!data.connectors.length&&<div className="empty">No sources yet. <button onClick={()=>edit({name:'memory'})} className="quiet text-primary">Add your Markdown folder</button></div>}
 </section>
 <p className="sub mt-4">Changes apply only after you replace the gateway configuration in <Link className="text-primary" to="/mcp">MCP setup</Link> and restart all clients. To revoke access immediately, quit them and remove their gateway entry.</p>
 {editing&&<ConnectorForm item={editing} close={()=>edit(null)}/>}</>;
}