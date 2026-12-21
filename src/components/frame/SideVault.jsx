import {Link} from '@tanstack/react-router';
import {HardDrive} from 'lucide-react';
import {useHub} from '@/lib/context';

export default function SideVault({dismiss}){
 const {name,notes,busy}=useHub();
 return <Link to="/settings" onClick={dismiss} className="as1-sidevault" title="Manage vault">
  <span className="as1-sidevault-icon"><HardDrive size={16}/></span>
  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-medium text-foreground">{name}</span><small className="block truncate text-[12px] text-muted-foreground">{busy?'Saving…':`${notes.length} notes · stored locally`}</small></span>
 </Link>;
}