import { tones, clients, starter } from '@/lib/seed';
import { historyFolder } from '@/lib/memoryArchive';

export const version='0.1.0';
export const dbKey='NexusCore-v1';
export const sortNotes=notes=>[...notes].sort((a,b)=>b.time-a.time||a.id.localeCompare(b.id));
export const tags=body=>[...new Set([...body.matchAll(/(?:^|\s)#([\p{L}\p{N}_/-]+)/gu)].map(m=>m[1].toLowerCase()))];
export const category=body=>Math.max(0,tones.findIndex(t=>tags(body).includes(t.toLowerCase())));
export function searchNotes(notes,q){const terms=q.trim().toLowerCase().split(/\s+/);return notes.filter(n=>{const text=`${n.id} ${n.body} ${n.source}`.toLowerCase();return terms.every(t=>text.includes(t))})}
export function titleOf(path){return path.split('/').pop().replace(/\.md$/i,'')}
export const toMarkdown=n=>n.body+(n.star||n.source!=='Manual'?`\n\n<!-- nexuscore: ${n.star?'starred':'normal'} | ${n.source} -->`:'');
export function parseNote(id,raw,time){
 const m=raw.match(/\n\n<!-- nexuscore: (starred|normal) \| ([a-zA-Z ]+) -->$/);
 const body=m?raw.slice(0,m.index):raw;
 return {id,title:titleOf(id),body,star:m?.[1]==='starred',time,source:clients.includes(m?.[2])?m[2]:'Manual',group:category(body)};
}
export function initialStore(){return {mode:'sample',sample:starter(Date.now()),personal:[],feed:[],connectors:[],accounts:clients.map((app,i)=>({id:String(i),app,label:''})),home:'',profile:'',range:30,collapsed:false,revision:0}}
export function getStore(){return new Promise((resolve,reject)=>{
 const r=indexedDB.open(dbKey,1);r.onupgradeneeded=()=>r.result.createObjectStore('hub');
 r.onerror=()=>reject(r.error);r.onsuccess=()=>resolve(r.result);
})}
export function fetchStore(db){return new Promise((resolve,reject)=>{const q=db.transaction('hub').objectStore('hub').get(1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})}
export function putStore(db,data,archive=[]){return new Promise((resolve,reject)=>{
 const tx=db.transaction('hub','readwrite'),table=tx.objectStore('hub');
 const q=table.get(1);q.onsuccess=()=>{if(q.result && q.result.revision!==data.revision-1){tx.abort();return}for(const version of archive)table.put(version,version.path);table.put(data,1)};
 tx.oncomplete=resolve;tx.onabort=()=>reject(new Error(tx.error?.name==='QuotaExceededError'?'Browser vault storage is full. The change was not saved. Export a ZIP or use a disk vault.':'The vault changed in another window or could not be saved. Reload before editing.'));
})}
export async function* browserArchive(){
 const db=await getStore();
 try{
  let lower=historyFolder+'/';
  for(;;){
   const range=IDBKeyRange.bound(lower,historyFolder+'0',true,true);
   const batch=await new Promise((resolve,reject)=>{const q=db.transaction('hub').objectStore('hub').getAll(range,32);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
   if(!batch.length)return;
   for(const version of batch)yield [version.path,new Blob([version.raw]),version.time];
   lower=batch.at(-1).path;
  }
 }finally{db.close()}
}
export function saveFile(name,body,type='text/markdown'){
 const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
export async function copyText(text){await navigator.clipboard.writeText(text)}
export function validateName(name){return name && name.length<=125 && ![...name].some(c=>c.charCodeAt(0)<32||'<>:"/\\|?*#[]'.includes(c))&&!/^\.|[ .]$|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(name)}