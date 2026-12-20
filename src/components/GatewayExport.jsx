import { useHub,attempt } from '@/lib/context';
import { writeText } from '@/lib/folders';
import { saveFile } from '@/lib/vault';
import { gateway } from '@/lib/gateway';
import CodeBlock from '@/components/CodeBlock';
import { FileDown } from 'lucide-react';
import { toast } from 'sonner';
export default function GatewayExport({home}){
 const {data,change}=useHub();const {json,file,config}=gateway(home,data.connectors);
 const count=Object.keys(config.mcpServers).length;
 function download(){saveFile('nexus.json',json,'application/json');toast.info('Move the download to the path shown, then restart your desktop apps.')}
 function write(){return attempt(async()=>{
   const handle=await window.showSaveFilePicker({suggestedName:'nexus.json',types:[{description:'Gateway configuration',accept:{'application/json':['.json']}}]});
   if(handle.name!=='nexus.json')throw Error('Keep the file name nexus.json.');
   const previous=await handle.getFile();if(previous.size&&!window.confirm('Replace the selected nexus.json with this configuration?'))return;
   await writeText(handle,json);await change({prepared:true},'Wrote gateway configuration');toast.success('Configuration written. Confirm its path and restart all clients.');
 })}
 return <div className="grid gap-4 min-w-0">
  <h2>3. Save the shared configuration</h2><p className="sub">{count} enabled {count===1?'source':'sources'}. Save to the exact location below, outside your notes. Review all commands first. Replacing this file updates all clients on restart.</p>
  <code className="break-all text-primary">{file}</code>
  <details><summary className="cursor-pointer text-sm mb-3">Review configuration</summary><CodeBlock text={json}/></details>
  {!count&&<p className="text-destructive">No sources enabled. An empty configuration removes existing sources on restart; remove the gateway from each client too.</p>}
  <div className="flex items-center flex-wrap gap-4">{typeof globalThis.showSaveFilePicker==='function'&&<button className="control" onClick={write}>Save as…</button>}<button className="control" onClick={download}><FileDown size={15}/>Download nexus.json</button></div>
 </div>;
}