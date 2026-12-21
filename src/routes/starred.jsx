import {createFileRoute} from '@tanstack/react-router';
import MemoryList from '@/components/MemoryList';
import VaultPicker from '@/components/VaultPicker';
import SectionTabs from '@/components/SectionTabs';
import {memoryItems} from '@/components/frame/navigation';
import {useHub} from '@/lib/context';
export const Route=createFileRoute('/starred')({head:()=>({meta:[{title:'Starred · NexusCore'}]}),component:Starred});
function Starred(){const {notes}=useHub();return <><div className="page-head"><h1>Starred</h1><VaultPicker/></div><SectionTabs label="Memory views" items={memoryItems}/><MemoryList items={notes.filter(n=>n.star)} empty="Star a memory to keep it close at hand."/></>}