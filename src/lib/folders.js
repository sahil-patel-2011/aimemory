import { parseNote,sortNotes,toMarkdown } from '@/lib/vault';

export async function readFolder(root){
 const notes=[];let bytes=0, skipped=0;
 async function visit(dir,prefix=''){
  for await(const handle of dir.values()){
   if(handle.name.startsWith('.')||handle.name==='node_modules'||(!prefix&&handle.kind==='directory'&&handle.name==='NexusCore Attachments'))continue;
   const path=prefix+handle.name;
   if(handle.kind==='directory'){await visit(handle,path+'/');continue}
   if(!/\.md$/i.test(path))continue;
   const file=await handle.getFile();
   if(file.size>2*1024*1024){skipped++;continue}
   if((bytes+=file.size)>64*1024*1024||notes.length>=5000)throw Error('Open a smaller folder (up to 5,000 notes and 64 MB of Markdown).');
   const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
   notes.push({...parseNote(path,raw,file.lastModified),raw});
  }
 }
 await visit(root);return {notes:sortNotes(notes),skipped};
}
async function destination(root,id,create=false){
 const parts=id.split('/');if(parts.some(x=>!x||x.startsWith('.')||x.includes('\\'))||!id.toLowerCase().endsWith('.md'))throw Error('Choose a regular Markdown file.');
 const name=parts.pop();let dir=root;for(const path of parts)dir=await dir.getDirectoryHandle(path,{create});return {dir,name};
}
export async function writeText(handle,body){const writable=await handle.createWritable();await writable.write(body);await writable.close()}
export async function writeNote(root,next,base){
 const {dir,name}=await destination(root,(next||base).id,!base);
 if(!base)for await(const key of dir.keys())if(key.toLowerCase()===name.toLowerCase())throw Error(`“${name}” already exists. Nothing was overwritten.`);
 const handle=await dir.getFileHandle(name,{create:!base});const disk=await handle.getFile();
 const text=new TextDecoder('utf-8',{ignoreBOM:true}).decode(await disk.arrayBuffer());
 if(base?text!==base.raw:disk.size>0)throw Error('The file changed on disk. Copy your edits, then refresh the vault before saving.');
 if(!next){await dir.removeEntry(name);return null}
 const raw=toMarkdown(next);await writeText(handle,raw);return {...next,raw,time:(await handle.getFile()).lastModified};
}
export async function exportFolder(notes){
 const folder=await window.showDirectoryPicker({mode:'readwrite'});
 for await(const handle of folder.values())if(!handle.name.startsWith('.'))throw Error('Choose an empty folder to avoid replacing existing files.');
 for(const n of notes)await writeNote(folder,n,null);
 return folder.name;
}