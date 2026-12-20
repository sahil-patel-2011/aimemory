import { createFileRoute,useNavigate } from '@tanstack/react-router';
import {useHub,noteRoute} from '@/lib/context';
import MemoryMap from '@/components/MemoryMap';
import VaultPicker from '@/components/VaultPicker';
export const Route=createFileRoute('/graph')({head:()=>({meta:[{title:'Graph view · NexusCore'}]}),component:Graph});
function Graph(){const {notes}=useHub(),navigate=useNavigate();return <><div className="page-head"><h1>Graph view</h1><VaultPicker/></div><MemoryMap full notes={notes} onOpen={n=>navigate(noteRoute(n))}/><p className="sub mt-4">Drag to pan. Select a node to open its memory. Lines connect [[linked memories]].</p></>}