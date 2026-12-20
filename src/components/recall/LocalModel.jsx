import {useState} from 'react';
import { Cpu,RefreshCw,ArrowUpRight } from 'lucide-react';
import {Link} from '@tanstack/react-router';
import {toast} from 'sonner';
import {useHub} from '@/lib/context';
export default function LocalModel(){
 const {desktop,data,change}=useHub(),[models,setModels]=useState([]),[loading,load]=useState(false),[issue,error]=useState('');
 const [model,choose]=useState(data.lmModel||'');
 async function refresh(){
  load(true);error('');
  try{const result=await desktop('models');setModels(result);if(!result.length)error('No models available. Load a model in LM Studio and try again.');if(!model&&result[0])choose(result[0])}
  catch(e){error(e.message)}finally{load(false)}
 }
 async function save(){if(await change({lmModel:model.trim()},'Updated LM Studio model'))toast.success('Default model saved for new recaps')}
 return <section className="panel p-5 grid gap-4 min-w-0">
  <div className="flex flex-wrap justify-between items-center gap-2"><h2 className="flex items-center gap-2"><Cpu size={18} className="text-primary"/>LM Studio & LM Link</h2><a className="quiet" target="_blank" rel="noreferrer" href="https://lmstudio.ai/docs/developer/core/lmlink">Pairing guide <ArrowUpRight size={14}/></a></div>
  <p className="sub">Start the LM Studio server on this laptop at port 1234. For another laptop, join both devices to the same LM Link and choose your preferred device in LM Studio. Its local server routes model requests, so no remote address is needed.</p>
  {desktop?<button disabled={loading} className="control justify-self-start" onClick={refresh}><RefreshCw className={loading?'animate-spin':''} size={15}/>{loading?'Finding models…':'Find available models'}</button>:<p className="sub">Live model discovery is available in the <Link to="/help" className="text-primary">desktop edition</Link>. You can enter a model ID to plan a setup here.</p>}
  {issue&&<p className="text-destructive" role="alert">{issue}</p>}
  <label className="label">Default model ID (not an API key){models.length?<select className="field" value={model} onChange={e=>choose(e.target.value)}>{!models.includes(model)&&<option value={model}>{model||'Select a model'}</option>}{models.map(name=><option key={name}>{name}</option>)}</select>:<input className="field" placeholder="Model ID from LM Studio" maxLength={160} value={model} onChange={e=>choose(e.target.value)}/>}</label>
  <div className="flex gap-4 items-center flex-wrap"><button className="control" onClick={save} disabled={!model.trim()||model.trim()===data.lmModel}>Save model</button><Link to="/recollection" className="quiet">Use for recollection</Link></div>
 </section>;
}