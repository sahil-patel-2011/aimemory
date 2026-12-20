import { parseNote,sortNotes,toMarkdown } from '@/lib/vault';
import { archiveVersion,changedVersions } from '@/lib/memoryArchive';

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
async function archiveDiskVersion(root,note){
 const {path,raw}=await archiveVersion(note.id,note.raw,note.time);
 const parts=path.split('/'),name=parts.pop();let dir=root;
 for(const part of parts)dir=await dir.getDirectoryHandle(part,{create:true});
 const handle=await dir.getFileHandle(name,{create:true}),file=await handle.getFile();
 const stored=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
 if(stored===raw)return;
 if(file.size)throw Error('The archive copy does not match its original. The memory was not changed.');
 await writeText(handle,raw);
}
export async function writeNote(root,next,base,{archive=false}={}){
 const {dir,name}=await destination(root,(next||base).id,!base);
 if(!base)for await(const key of dir.keys())if(key.toLowerCase()===name.toLowerCase())throw Error(`“${name}” already exists. Nothing was overwritten.`);
 let handle;
 if(base){
  handle=await dir.getFileHandle(name);const disk=await handle.getFile();
  const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await disk.arrayBuffer());
  if(text!==base.raw)throw Error('The file changed on disk. Copy your edits, then refresh the vault before saving.');
 }
 const raw=next?toMarkdown(next):null;
 if(archive)for(const note of changedVersions(base,next&&{...next,raw}))await archiveDiskVersion(root,note);
 if(!next){await dir.removeEntry(name);return null}
 if(!handle){handle=await dir.getFileHandle(name,{create:true});if((await handle.getFile()).size)throw Error('The file changed on disk. Nothing was overwritten.');}
 await writeText(handle,raw);return {...next,raw,time:(await handle.getFile()).lastModified};
}
export async function exportFolder(notes){
 const folder=await window.showDirectoryPicker({mode:'readwrite'});
 for await(const handle of folder.values())if(!handle.name.startsWith('.'))throw Error('Choose an empty folder to avoid replacing existing files.');
 for(const n of notes)await writeNote(folder,n,null);
 return folder.name;
}