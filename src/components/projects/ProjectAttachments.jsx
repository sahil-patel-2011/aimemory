import {useEffect,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {useHub,copy,dateText} from '@/lib/context';

async function directory(root,key,create=false){return (await root.getDirectoryHandle('NexusCore Attachments',{create})).getDirectoryHandle(key,{create});}
async function listing(root,key){
 try{const dir=await directory(root,key),files=[];for await(const h of dir.values())if(h.kind==='file')files.push(await h.getFile());return files.sort((a,b)=>b.lastModified-a.lastModified);}
 catch(e){if(e.name==='NotFoundError')return [];throw e;}
}
export default function ProjectAttachments({project}){
 const {data}=useHub(),root=data.mode==='disk'?data.folder:null;
 const key=project.slug+'-'+project.key;
 const [files,setFiles]=useState(null),[busy,wait]=useState(false),[issue,error]=useState('');
 useEffect(()=>{if(!root)return;let active=true;listing(root,key).then(items=>active&&setFiles(items)).catch(e=>active&&error(e.message));return()=>{active=false}},[root,key]);
 async function add(items){
  wait(true);error('');
  try{
   const dir=await directory(root,key,true);
   for(const file of items){
    const safe=Array.from(file.name.replace(/[\\/:*?"<>|\[\]#]/g,'_')).map(c=>c.charCodeAt(0)<32?'_':c).slice(0,45).join('');
    const extension=file.name.match(/\.[a-z0-9]{1,12}$/i)?.[0]||'';
    const name=crypto.randomUUID()+'-'+safe+(safe.endsWith(extension)?'':extension);
    const target=await dir.getFileHandle(name,{create:true}),writer=await target.createWritable();
    try{await file.stream().pipeTo(writer);}catch(e){await dir.removeEntry(name);throw e;}
   }
  }catch(e){error(e.message)}finally{try{setFiles(await listing(root,key));}catch(e){error(e.message)}wait(false);}
 }
 function download(file){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name.replace(/^[a-f0-9-]{36}-/i,'');a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 return <details className="panel px-5 py-4 mb-4"><summary className="font-medium cursor-pointer">Project files{files?.length?` · ${files.length}`:''}</summary><div className="grid gap-3 mt-3">
  {!root?<p className="sub">Open a <Link to="/settings" className="text-primary">disk vault</Link> to attach videos, documents and other files.</p>:<>
   <p className="sub">Files are copied into your local vault, not sent to an AI. Copy a link to reference a file in Obsidian or a decision note.</p>
   <label className="label">{busy?'Copying files…':'Add files'}<input className="field" type="file" multiple disabled={busy} onChange={e=>{const items=[...e.target.files];e.target.value='';if(items.length)add(items)}}/></label>
   {!files&&!issue&&<p className="sub">Reading project files…</p>}{files?.length===0&&<p className="sub">No attached files yet.</p>}
   {files?.map(f=><div key={f.name} className="border-t pt-2 grid gap-1"><p className="break-all">{f.name.replace(/^[a-f0-9-]{36}-/i,'')}</p><p className="sub">{dateText(f.lastModified)}</p><div className="flex flex-wrap gap-3"><button className="quiet" onClick={()=>download(f)}>Download</button><button className="quiet" onClick={()=>copy(`[[NexusCore Attachments/${key}/${f.name}]]`,'File reference copied')}>Copy file reference</button></div></div>)}
  </>}{issue&&<p className="text-destructive" role="alert">{issue}</p>}
 </div></details>;
}