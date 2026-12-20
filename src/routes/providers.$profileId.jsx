import {createFileRoute,Link,useNavigate} from '@tanstack/react-router';
import {ChevronLeft,ArrowUpRight} from 'lucide-react';
import {useHub} from '@/lib/context';
import {registration,absolute} from '@/lib/gateway';
import ProviderMark from '@/components/ProviderMark';
import Handoff from '@/components/Handoff';
import CodeBlock from '@/components/CodeBlock';
export const Route=createFileRoute('/providers/$profileId')({head:()=>({meta:[{title:'Desktop setup · NexusCore'}]}),component:Provider});
function Provider(){
 const {data,change,localHome}=useHub(),{profileId}=Route.useParams(),navigate=useNavigate();
 const a=data.accounts.find(x=>x.id===profileId),home=data.home||localHome;
 if(!a)return <Link to="/providers">Back to providers</Link>;
 const [intro,text,docs]=registration(a.app,home),ready=absolute(home)&&data.connectors.some(c=>c.enabled);
 async function update(remove){
  if(remove&&!window.confirm('Remove this profile label? The configuration in the desktop app will not change.'))return;
  const accounts=remove?data.accounts.filter(x=>x!==a):data.accounts.map(x=>x===a?{...a,ready:!a.ready}:x);
  if(await change({accounts},`${a.app} profile ${remove?'removed':'updated'}`)&&remove)navigate({to:'/providers'});
 }
 return <div className="max-w-4xl"><Link className="quiet mb-5" to="/providers"><ChevronLeft size={15}/>AI providers</Link>
 <div className="page-head"><h1 className="flex gap-3 items-center min-w-0"><ProviderMark app={a.app}/><span className="truncate">{a.app}{a.label?' · '+a.label:''}</span></h1>{a.label&&<button className="quiet" onClick={()=>update(true)}>Remove profile</button>}</div>
 <div className="panel p-6 grid gap-4 mb-5"><div className="flex gap-4 justify-between items-center"><h2>Local MCP access</h2><a className="quiet" href={docs} target="_blank" rel="noreferrer">Guide <ArrowUpRight size={15}/></a></div>
 <p className="sub">{intro}</p>{ready?<><CodeBlock text={text}/><p className="sub">Preserve other entries. After you verify that the tools appear in the app, mark this profile as configured. This is a manual record, not a live connection check.</p>
 <label className="flex items-center gap-3"><input type="checkbox" checked={!!a.ready} onChange={()=>update(false)}/>I verified this profile in {a.app}</label></>:<div><Link to="/mcp" className="control">Set up the shared gateway first</Link></div>}
 <p className="sub">Local MCP keeps the files on your laptop, but a cloud-backed desktop assistant may send tool results to its provider. Use only approved folders.</p></div><Handoff/></div>;
}