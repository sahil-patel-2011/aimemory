import {createFileRoute,Link} from '@tanstack/react-router';
import {KeyRound,ArrowRight} from 'lucide-react';
import {useHub} from '@/lib/context';
import KeyManager from '@/components/recall/KeyManager';
import LocalModel from '@/components/recall/LocalModel';
export const Route=createFileRoute('/models')({head:()=>({meta:[{title:'Models & API keys · NexusCore'}]}),component:Models});
function Models(){
 const {desktop}=useHub();
 return <div className="max-w-3xl"><div className="page-head"><h1>Models & API keys</h1><Link to="/recollection" className="quiet">Recollection <ArrowRight size={15}/></Link></div>
 <div className="grid gap-5"><LocalModel/>
 {desktop?<KeyManager/>:<section className="panel p-5 grid gap-3"><h2 className="flex items-center gap-2"><KeyRound size={17} className="text-primary"/>Desktop keychain</h2>
 <p className="sub">For privacy, this preview never accepts keys. After local setup, return to this page on your laptop to save or remove OpenAI, Anthropic and optional LM Studio credentials in your system keychain.</p>
 <Link to="/help" className="control justify-self-start">Desktop setup <ArrowRight size={15}/></Link></section>}
 <p className="sub">API providers may charge per run and receive the selected project’s contents. Without keys, choose the offline index, LM Studio with authentication off, or copy a task into an MCP-capable agent. There’s no automatic fallback to a cloud service.</p></div></div>;
}