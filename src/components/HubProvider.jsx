import { useEffect, useMemo, useRef, useState } from 'react';
import {projectIndex} from '@/lib/projectData';
import { Loader2 } from 'lucide-react';
import { Hub } from '@/lib/context';
import useLocalStore from '@/hooks/useLocalStore';
import useRecentWorkspace from '@/hooks/useRecentWorkspace';
import useVault from '@/hooks/useVault';
import MemoryEditor from '@/components/MemoryEditor';

export default function HubProvider({children,user,logout,localHome='',desktop=null}){
 const store=useLocalStore(),vault=useVault(store),[editor,edit]=useState(null),[now,tick]=useState(0);
 const {data,issue}=store, graphSessions=useRef(new Map());
 const recentNav=useRecentWorkspace(data);
 const index=useMemo(()=>projectIndex(vault.notes),[vault.notes]);
 useEffect(()=>{tick(Date.now());const timer=setInterval(()=>tick(Date.now()),30000);return ()=>clearInterval(timer)},[data]);
 if(issue)return <div className="mx-auto max-w-lg p-10"><h1>Local storage unavailable</h1><p className="sub my-5">Open the app in its own window and allow local storage. If a folder was moved, restore it or reconnect it from this browser.</p><p>{issue}</p><button className="control mt-4" onClick={()=>window.location.reload()}>Retry</button></div>;
 if(!data)return <div className="flex items-center justify-center gap-3 h-dvh text-muted-foreground"><Loader2 className="animate-spin" size={18}/>Opening local vault…</div>;
 if(data.mode==='locked')return <div className="grid place-content-center gap-4 min-h-dvh p-6"><h1>Reopen {data.folder.name}</h1><p className="sub">Grant access again, or choose the new location if you moved this folder.</p><button className="control" onClick={()=>vault.openFolder(true)}>Allow folder access</button><button className="control" onClick={()=>vault.openFolder()}>Choose another folder</button><button className="quiet" onClick={()=>vault.switchVault('personal')}>Use browser vault instead</button></div>;
 const account={name:data.profile||user?.full_name||'Local user',email:user?.email||'This device',photo:user?.avatar_url};
 const feed=data.feed.filter(e=>e.mode===data.mode&&(e.mode!=='disk'||e.folder===data.folder?.name));
 function read(id){return store.commit(d=>({patch:{feed:d.feed.map(e=>e.id===id||(!id&&feed.some(t=>t.id===e.id))?{...e,read:true}:e)}}))}
 return <Hub.Provider value={{...store,...vault,...index,...recentNav,account,logout: user?logout:null,localHome,desktop,now,feed,read,edit,graphSessions,folders:typeof globalThis.showDirectoryPicker==='function'}}>
   {children}{editor&&<MemoryEditor key={editor.id||'new'} initial={editor} close={()=>edit(null)}/>}
 </Hub.Provider>;
}