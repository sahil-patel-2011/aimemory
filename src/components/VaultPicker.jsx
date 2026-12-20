import { Link, useNavigate } from '@tanstack/react-router';
import { Check, ChevronDown, FolderOpen, HardDrive } from 'lucide-react';
import { DropdownMenu,DropdownMenuContent,DropdownMenuTrigger,DropdownMenuItem,DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useHub } from '@/lib/context';
export default function VaultPicker(){
 const {name,data,switchVault,openFolder,folders}=useHub(),navigate=useNavigate();
 function select(action){action.then(ok=>{if(ok)navigate({to:'/'})})}
 return <DropdownMenu><DropdownMenuTrigger className="quiet max-w-[190px]"><span className="truncate">{name}</span><ChevronDown size={14}/></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-56">
   {[['sample','Sample vault'],['personal','My vault']].map(([mode,label])=><DropdownMenuItem key={mode} onSelect={()=>select(switchVault(mode))}>{label}{data.mode===mode&&<Check size={15} className="ml-auto"/>}</DropdownMenuItem>)}
   {data.folder&&<DropdownMenuItem onSelect={()=>select(openFolder(true))}><HardDrive/>{data.folder.name}{data.mode==='disk'&&<Check className="ml-auto"/>}</DropdownMenuItem>}
   <DropdownMenuSeparator/>{folders&&<DropdownMenuItem onSelect={()=>select(openFolder())}><FolderOpen/>Open folder</DropdownMenuItem>}
   <DropdownMenuItem asChild><Link to="/settings">Manage vaults & import</Link></DropdownMenuItem>
 </DropdownMenuContent></DropdownMenu>;
}