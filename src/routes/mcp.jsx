import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {useHub} from '@/lib/context';
import {absolute} from '@/lib/gateway';
import CodeBlock from '@/components/CodeBlock';
import GatewayExport from '@/components/GatewayExport';
import SectionTabs from '@/components/SectionTabs';
import {toolItems} from '@/components/frame/navigation';
export const Route=createFileRoute('/mcp')({head:()=>({meta:[{title:'MCP setup · NexusCore'}]}),component:Setup});
function Setup(){
 const {data,change,localHome}=useHub(),root=data.home||localHome,[entry,setEntry]=useState(root);
 const valid=absolute(entry)&&entry.trim()===entry;
 return <div className="max-w-4xl"><div className="page-head"><h1>MCP setup</h1><Link to="/help" className="quiet">Desktop guide <ArrowRight size={15}/></Link></div>
 <SectionTabs label="Connect AI views" items={toolItems}/>
 <div className="panel divide-y divide-border [&>div]:p-6">
  <div className="grid gap-4"><h2>1. Install on your laptop</h2>
   <p className="sub">The preview edits settings only. After exporting the project, run the installer in the project folder with Node 22.12+ and Python 3.11–3.13. It installs FastMCP and the Markdown server, reads a temporary checkpoint through the gateway, and prints the installation directory.</p>
   <CodeBlock text="node src/local/setup.js --design-skill"/>
   <p className="sub">Omit the optional --design-skill flag to skip installing Emil Kowalski’s design skill in your exported Claude Code and Codex project.</p>
   <label className="label">NexusCore directory printed by the installer<input className="field font-mono" placeholder="/Users/me/.nexuscore" value={entry} onChange={e=>setEntry(e.target.value)}/></label>
   {entry!==root&&<div><button className="control" disabled={!valid} onClick={()=>change({home:entry,prepared:false},'Updated gateway directory')}>Save directory</button></div>}
  </div>
  <div className="grid gap-3"><h2>2. Choose sources</h2><p className="sub">{data.connectors.filter(c=>c.enabled).length} enabled. Add the absolute path of the same folder you open in Settings. Browser-only memories are not available to MCP.</p>
   <div><Link to="/connectors" className="control">Manage connectors <ArrowRight size={15}/></Link></div></div>
  {valid&&entry===root?<GatewayExport home={root}/>:<div className="sub">Save your installation path to generate the shared configuration.</div>}
  <div className="grid gap-3"><h2>4. Register your desktop apps</h2><p className="sub">Merge the generated entry into each client once. Restart it and ask it to list a test folder and read a non-sensitive Markdown file. Registration does not sign you in or verify live access.</p><div><Link className="control" to="/providers">AI providers <ArrowRight size={15}/></Link></div></div>
 </div></div>;
}