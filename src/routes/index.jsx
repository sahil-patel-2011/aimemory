import { createFileRoute,Link,useNavigate } from '@tanstack/react-router';
import { FolderKanban,History } from 'lucide-react';
import { useMemo } from 'react';
import MemoryMap from '@/components/MemoryMap';
import MemoryList from '@/components/MemoryList';
import ProviderList from '@/components/ProviderList';
import ActivityList from '@/components/ActivityList';
import RangePicker from '@/components/RangePicker';
import VaultPicker from '@/components/VaultPicker';
import { useHub } from '@/lib/context';
import { graphTarget } from '@/lib/projectLinks';

export const Route=createFileRoute('/')({head:()=>({meta:[{title:'Overview · NexusCore'}]}),component:Overview});
function Overview(){
 const {notes,data,now}=useHub(),navigate=useNavigate();
 const items=useMemo(()=>notes.filter(n=>!data.range||now-n.time<=data.range*864e5),[notes,data.range,now]);
 return <>
  <div className="page-head"><div className="flex items-center gap-4"><h1>Overview</h1><VaultPicker/></div><div className="flex items-center flex-wrap gap-x-3 gap-y-2 sm:gap-5"><Link className="quiet" to="/projects"><FolderKanban size={15}/>Projects</Link><Link className="quiet" to="/recollection"><History size={15}/>Recollect</Link><RangePicker/></div></div>
  <div className="home-grid"><MemoryMap notes={items} onOpen={n=>navigate(graphTarget(n))}/><ProviderList/></div>
  <MemoryList items={items} short empty={notes.length?'No memories in this period. Try a longer range.':'Use New memory to write your first Markdown note.'}/>
  <ActivityList short/>
 </>;
}