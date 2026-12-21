import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {ChevronRight,Plus} from 'lucide-react';
import {useHub} from '@/lib/context';
import ProviderMark from '@/components/ProviderMark';
import AddProfile from '@/components/AddProfile';
import Handoff from '@/components/Handoff';
import SectionTabs from '@/components/SectionTabs';
import {toolItems} from '@/components/frame/navigation';
export const Route=createFileRoute('/providers/')({head:()=>({meta:[{title:'Connect AI · NexusCore'}]}),component:Providers});
function Providers(){
 const {data}=useHub(),[show,setShow]=useState(false);
 return <><div className="page-head"><h1>Connect AI</h1><button className="control" onClick={()=>setShow(true)}><Plus size={16}/>Add profile</button></div>
 <SectionTabs label="Connect AI views" items={toolItems}/>
 <Handoff/><section className="panel mt-5"><div className="panel-head"><h2>Desktop profiles</h2><Link className="quiet" to="/mcp">MCP setup <ChevronRight size={14}/></Link></div>
 {data.accounts.map(a=><Link key={a.id} to="/providers/$profileId" params={{profileId:a.id}} className="provider-row py-4 px-5"><ProviderMark app={a.app}/><div className="min-w-0 flex-1 truncate">{a.app}{a.label&&<span className="sub ml-3">{a.label}</span>}</div><span className="sub">{a.ready?'Marked configured':'Set up'}</span><ChevronRight size={16}/></Link>)}</section>
 <p className="sub mt-4">Profiles are local labels, not separate logins or permissions. Desktop apps handle their own authentication and tool approvals. To use a local model, add an LM Studio profile.</p>
 {show&&<AddProfile close={()=>setShow(false)}/>}</>;
}