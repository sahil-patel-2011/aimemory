import { Link } from '@tanstack/react-router';
import { useHub } from '@/lib/context';
import { engines,modelDefaults } from '@/lib/recollection';
export default function RecapOptions({spec,patch,vaults,source,ai,localIndex}){
 const {data,desktop}=useHub();
 function choose(engine){patch({engine,model:engine==='lm'?data.lmModel||'':modelDefaults[engine]||''})}
 return <div className="grid min-w-0 gap-4">
  <label className="label">Process with<select className="field" value={spec.engine} onChange={e=>choose(e.target.value)}>{Object.entries(engines).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  {spec.engine==='digest'&&<p className="sub">Build a local Markdown index of recent changes, logged decisions, unchecked tasks and source links. No AI or API key needed.</p>}
  {ai&&<><label className="label">Model ID (not an API key)<input className="field" value={spec.model} maxLength={160} placeholder="Enter a model ID" onChange={e=>patch({model:e.target.value})}/></label>
   <div className="flex gap-3 justify-between items-center flex-wrap"><Link className="quiet text-primary" to="/models">Models & API keys</Link><button className="quiet" onClick={()=>choose('agent')}>No key? Use an MCP agent</button></div></>}
  {!localIndex&&vaults.length>0&&<label className="label">Markdown connector<select className="field" value={source?.id||''} onChange={e=>patch({sourceId:e.target.value})}><option value="">Choose project folder</option>{vaults.map(v=><option key={v.id} value={v.id}>{v.name} · {v.path}</option>)}</select></label>}
  {spec.engine!=='agent'&&!localIndex&&(!desktop||data.mode!=='disk'||!source)&&<p className="sub rounded-lg border p-3">{!desktop?<><Link className="text-primary" to="/help">Start the desktop edition</Link> to run models or schedules. This preview supports manual local indexes and copyable agent tasks.</>:data.mode!=='disk'?<>Open a <Link className="text-primary" to="/settings">local project folder</Link> to run a desktop task.</>:<>Select an enabled <Link className="text-primary" to="/connectors">Markdown connector</Link> matching this folder and save its gateway configuration.</>}</p>}
 </div>;
}