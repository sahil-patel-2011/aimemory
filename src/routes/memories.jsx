import { createFileRoute } from '@tanstack/react-router';
import { RefreshCw,FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { useHub } from '@/lib/context';
import { searchNotes } from '@/lib/vault';
import MemoryList from '@/components/MemoryList';
import VaultPicker from '@/components/VaultPicker';
import ProjectSelect from '@/components/projects/ProjectSelect';
import SectionTabs from '@/components/SectionTabs';
import {memoryItems} from '@/components/frame/navigation';
import {belongs} from '@/lib/projectData';
export const Route=createFileRoute('/memories')({head:()=>({meta:[{title:'Memories · NexusCore'}]}),component:Memories});
function Memories(){
 const {notes,data,openFolder,busy}=useHub();const [q,setQ]=useState(''),[folder,pick]=useState('');
 const folders=[...new Set(notes.map(n=>n.id.split('/').slice(0,-1).join('/')).filter(Boolean))].sort();
 const [project,select]=useState('');
 const filtered=searchNotes(notes,q).filter(n=>(!folder||n.id.startsWith(folder+'/'))&&(!project||belongs(n,project)));
 return <><div className="page-head"><div className="flex items-center flex-wrap gap-4"><h1>Memories</h1><VaultPicker/></div>{data.mode==='disk'&&<button disabled={busy} className="control" onClick={()=>openFolder(true,true)}><RefreshCw size={15}/>Refresh</button>}</div>
 <SectionTabs label="Memory views" items={memoryItems}/>
 <div className="flex items-center flex-wrap gap-3 mb-5"><input type="search" aria-label="Filter memories" className="field flex-1 min-w-44 max-w-md" placeholder="Filter by title, text or #tag" value={q} onChange={e=>setQ(e.target.value)}/><ProjectSelect compact value={project} onChange={select}/>{folders.length>0&&<label className="control min-w-0 max-w-56"><FolderOpen size={16}/><select className="bg-card" aria-label="Folder" value={folder} onChange={e=>pick(e.target.value)}><option value="">All folders</option>{folders.map(x=><option key={x}>{x}</option>)}</select></label>}<span className="sub ml-auto">{filtered.length} memories</span></div>
 <MemoryList items={filtered} empty={notes.length?'No matching memories.':'Create a memory or open a folder to get started.'}/></>;
}