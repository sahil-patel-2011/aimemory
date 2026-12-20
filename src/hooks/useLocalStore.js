import { useEffect, useRef, useState } from 'react';
import { fetchStore, getStore, initialStore, putStore } from '@/lib/vault';
import { readFolder } from '@/lib/folders';
import { sampleProjects } from '@/lib/projectLinks';
import { toast } from 'sonner';

export default function useLocalStore(){
 const db=useRef(), latest=useRef(), queue=useRef(Promise.resolve()), disk=useRef([]);
 const [data,setData]=useState(null), [issue,setIssue]=useState(''), [busy,setBusy]=useState(false);
 useEffect(()=>{
  let alive=true;
  async function load(){
   const conn=await getStore();if(!alive){conn.close();return}db.current=conn;
   let saved=await fetchStore(conn);
   if(!saved?.projectVersion){
    const current=saved||initialStore();
    saved={...current,projectVersion:1,sample:sampleProjects(current.sample),revision:saved?current.revision+1:0};
    await putStore(conn,saved);
   }
   if(!alive)return;
   if(saved.mode==='disk'){
    const permitted=await saved.folder.queryPermission({mode:'readwrite'})==='granted';
    const listing=permitted?await readFolder(saved.folder).catch(error=>{toast.error(error.message);return null}):null;
    if(listing){
     disk.current=listing.notes;
     if(listing.skipped)toast.warning('Files over 2 MB are hidden.');
    }else saved={...saved,mode:'locked'};
   }
   latest.current=saved;setData(saved);
  }
  load().catch(e=>{if(alive)setIssue(e.message)});
  return ()=>{alive=false;db.current?.close()};
 },[]);
 function commit(task){
  const run=async()=>{
   setBusy(true);
   try{
    const current=latest.current;
    if(current.mode==='disk'&&(await fetchStore(db.current))?.revision!==current.revision)throw Error('Another window changed this workspace. Reload before editing.');
    const result=await task(current,disk.current);
    if(!result)return true;
    const {patch,notes,event,ref,archive}=result;
    const item=event?{id:crypto.randomUUID(),time:Date.now(),text:event,ref,mode:patch.mode||current.mode,folder:(patch.folder||current.folder)?.name}:null;
    const next={...current,...patch,revision:current.revision+1,feed:item?[item,...current.feed].slice(0,300):patch.feed??current.feed};
    await putStore(db.current,next,archive);if(notes)disk.current=notes;
    latest.current=next;setData(next);return true;
   }finally{setBusy(false)}
  };
  const result=queue.current.then(()=>navigator.locks?navigator.locks.request('nexuscore:workspace',run):run());
  queue.current=result.catch(()=>{});return result;
 }
 return {data,busy,issue,commit,files:disk.current};
}