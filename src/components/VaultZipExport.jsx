import {useState} from 'react';
import {Archive} from 'lucide-react';
import {useHub} from '@/lib/context';
import {saveFile} from '@/lib/vault';
import {vaultZip} from '@/lib/vaultZip';

export default function VaultZipExport(){
 const {data,allNotes,busy}=useHub(),[progress,setProgress]=useState(null),[issue,setIssue]=useState('');
 const folder=data.mode==='disk'?data.folder:null;
 async function download(){
  setProgress(0);setIssue('');
  try{const zip=await vaultZip(folder,allNotes,setProgress);saveFile('NexusCore vault - '+new Date().toISOString().slice(0,10)+'.zip',zip,'application/zip');}
  catch(e){setIssue(e.message)}finally{setProgress(null)}
 }
 return <div className="grid gap-2">
  <button className="control justify-self-start" disabled={busy||progress!==null||(!folder&&!allNotes.length)} onClick={download}><Archive size={15}/>{progress===null?'Download vault ZIP':progress?`Packing ${progress} entries…`:'Preparing ZIP…'}</button>
  <p className="sub">{folder?'Includes every file in the open vault folder, including attachments and hidden files.':'Includes all Markdown files in the active browser vault.'} The ZIP is not encrypted. App settings and credentials stored outside the vault are not included.</p>
  {issue&&<p className="text-destructive" role="alert">{issue}</p>}
 </div>;
}