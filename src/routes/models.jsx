import {createFileRoute,Link} from '@tanstack/react-router';
import {KeyRound,ArrowRight} from 'lucide-react';
import {useHub} from '@/lib/context';
import KeyManager from '@/components/recall/KeyManager';
import LocalModel from '@/components/recall/LocalModel';
import SectionTabs from '@/components/SectionTabs';
import {toolItems} from '@/components/frame/navigation';
export const Route=createFileRoute('/models')({head:()=>({meta:[{title:'Models & keys · NexusCore'}]}),component:Models});
function Models(){
 const {desktop}=useHub();
 return <div className="max-w-3xl"><div className="page-head"><h1>Models & keys</h1><Link to="/recollection" className="quiet">Recaps <ArrowRight size={15}/></Link></div>
 <SectionTabs label="Connect AI views" items={toolItems}/>
 <div className="grid gap-5">
 {desktop?<KeyManager/>:<section className="panel p-5 grid gap-3"><h2 className="flex items-center gap-2"><KeyRound size={17} className="text-primary"/>API keys · local app only</h2>
 <p className="sub">Open this page in the local NexusCore app to save, replace, or remove an OpenAI, Anthropic, or LM Studio key. The preview cannot access your operating system’s keyring. Don’t paste API keys into a chat.</p>
 <Link to="/help" className="control justify-self-start">Desktop setup <ArrowRight size={15}/></Link></section>}
 <LocalModel/>
 <p className="sub">API providers may charge per run and receive the selected project’s contents. Without keys, choose the offline index, LM Studio with authentication off, or copy a task into an MCP-capable agent. There’s no automatic fallback to a cloud service.</p></div></div>;
}