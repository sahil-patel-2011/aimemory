import { createFileRoute,useNavigate } from '@tanstack/react-router';
import { useMemo } from 'react';
import MemoryMap from '@/components/MemoryMap';
import MemoryList from '@/components/MemoryList';
import ProviderList from '@/components/ProviderList';
import ActivityList from '@/components/ActivityList';
import RangePicker from '@/components/RangePicker';
import VaultPicker from '@/components/VaultPicker';
import { noteRoute,useHub } from '@/lib/context';

export const Route=createFileRoute('/')({head:()=>({meta:[{title:'Overview · NexusCore'}]}),component:Overview});
function Overview(){
 const {notes,data,now}=useHub(),navigate=useNavigate();
 const items=useMemo(()=>notes.filter(n=>!data.range||now-n.time<=data.range*864e5),[notes,data.range,now]);
 return <>
  <div className="page-head"><div className="flex items-center gap-4"><h1>Overview</h1><VaultPicker/></div><RangePicker/></div>
  <div className="home-grid"><MemoryMap notes={items} onOpen={n=>navigate(noteRoute(n))}/><ProviderList/></div>
  <MemoryList items={items} short empty={notes.length?'No memories in this period. Try a longer range.':'Use New memory to write your first Markdown note.'}/>
  <ActivityList short/>
 </>;
}