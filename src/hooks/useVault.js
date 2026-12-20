import { useEffect } from 'react';
import { toast } from 'sonner';
import { sortNotes,category,parseNote,toMarkdown } from '@/lib/vault';
import { archiveVersion,changedVersions,isProjectMemory } from '@/lib/memoryArchive';
import { readFolder,writeNote } from '@/lib/folders';
import { attempt } from '@/lib/context';

const withRaw=n=>n&&({...n,raw:n.raw??toMarkdown(n)});
const versions=notes=>Promise.all(notes.map(n=>archiveVersion(n.id,n.raw,n.time)));

export default function useVault({data,commit,files,busy}){
 const mode=data?.mode;
 const notes=mode==='disk'?files:(data?.[mode]||[]);
 const name=mode==='sample'?'Sample vault':mode==='personal'?'My vault':data?.folder?.name;
 const change=(patch,event)=>attempt(()=>commit(()=>({patch,event})));
 const switchVault=mode=>change({mode},`Opened ${mode==='sample'?'sample vault':'personal vault'}`);
 function openFolder(restore=false,refresh=false,folderKey){
  return attempt(async()=>{
   const picked=folderKey?data.recentFolders?.find(entry=>entry.key===folderKey):null;
   if(folderKey&&!picked)throw Error('That folder is no longer in your recent vaults. Open it again.');
   const folder=picked?.handle||(restore?data.folder:await window.showDirectoryPicker({mode:'readwrite'}));
   if(!refresh && await folder.requestPermission({mode:'readwrite'})!=='granted')throw Error('Folder access was not granted.');
   return commit(async(d,prior)=>{
    if(refresh&&(d.folder!==folder||d.mode!=='disk'))return {patch:{}};
    const {notes:items,skipped}=await readFolder(folder);if(skipped)toast.warning(`${skipped} files over 2 MB skipped.`);
    const differs=prior.length!==items.length||items.some((n,i)=>n.time!==prior[i]?.time||n.id!==prior[i]?.id||n.raw!==prior[i]?.raw);
    if(refresh&&!differs)return null;
    if(refresh)return {patch:{},notes:items,event:'Refreshed changes from disk'};
    const recent=[...(d.recentFolders||[])];
    if(d.folder&&!recent.some(entry=>entry.key===d.folderKey))recent.push({key:d.folderKey||'previous-folder',handle:d.folder});
    let entry=picked;
    if(!entry)for(const candidate of recent){if(await folder.isSameEntry(candidate.handle)){entry=candidate;break;}}
    const current={key:entry?.key||crypto.randomUUID(),handle:folder};
    return {patch:{mode:'disk',folder,folderKey:current.key,recentFolders:[current,...recent.filter(item=>item.key!==current.key)].slice(0,12)},notes:items,event:`Opened ${folder.name}`};
   });
  });
 }
 useEffect(()=>{if(mode!=='disk'||busy)return;const fn=()=>openFolder(true,true);window.addEventListener('focus',fn);return ()=>window.removeEventListener('focus',fn)},[data,busy]);
 async function save(note,base=null){
  const next=note?{...note,group:category(note.body),time:Date.now()}:null;
  await commit(async(d,disk)=>{
   if(mode!==d.mode||mode==='locked'||d.folder!==data.folder)throw Error('Vault changed. Reopen the memory.');
   const current=mode==='disk'?disk:d[mode],id=(next||base).id;
   const old=current.find(n=>n.id===id);
   if(base?old?.body!==base.body:current.some(n=>n.id.toLowerCase()===id.toLowerCase()))throw Error(base?'This memory changed. Copy your edits and reopen it.':'That name is taken. Choose another title.');
   const value=mode==='disk'?await writeNote(d.folder,next,base,{archive:true}):next;
   const archive=mode==='personal'?await versions(changedVersions(withRaw(old),withRaw(next))):undefined;
   const updated=sortNotes([...(value?[value]:[]),...current.filter(n=>n.id!==id)]);
   return {...(mode==='disk'?{patch:{},notes:updated}:{patch:{[mode]:updated}}),archive,event:`${!value?'Deleted':!base?'Created':base.star!==value.star?(value.star?'Starred':'Unstarred'):'Edited'} ${id}`,ref:value?id:null};
  });return next;
 }
 async function importFiles(list){
  const incoming=[...list].filter(f=>f.name.toLowerCase().endsWith('.md')&&!f.name.startsWith('.'));
  return attempt(()=>commit(async d=>{
   if(!incoming.length||incoming.some(f=>f.size>2097152))throw Error('Select Markdown files up to 2 MB each.');
   const unique=new Set(d.personal.map(n=>n.id.toLowerCase()));const add=[];
   const originals=[];
   for(const f of incoming){if(unique.has(f.name.toLowerCase()))continue;unique.add(f.name.toLowerCase());const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer());const note=parseNote(f.name,raw,f.lastModified);add.push(note);if(isProjectMemory(note))originals.push({...note,raw})}
   if(!add.length)throw Error('Those filenames already exist in My vault.');
   const event=`Imported ${add.length} memories to My vault · ${incoming.length-add.length} skipped`;
   const archive=await versions(originals);
   toast.info(event);return {patch:{personal:sortNotes([...d.personal,...add]),mode:'personal'},archive,event};
  }));
 }
 return {notes,name,change,save,switchVault,importFiles,openFolder};
}