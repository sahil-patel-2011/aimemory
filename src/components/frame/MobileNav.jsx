import {Link} from '@tanstack/react-router';
import {atRoute,projects,memories,graph,tools,memoryItems,toolItems} from '@/components/frame/navigation';

const tabs=[
 ['Memories',memories,memoryItems],['Projects',projects,[projects]],['Graph',graph,[graph]],['Connect AI',tools,toolItems],
];
export default function MobileNav({path}){
 return <nav aria-label="Workspace shortcuts" className="as1-mobile-tabs">
  {tabs.map(([label,entry,related])=>{
   const active=related.some(target=>atRoute(path,target)),Icon=entry.icon;
   return <Link key={entry.to} to={entry.to} className={active?'current':''} aria-current={active?(atRoute(path,entry)?'page':'location'):undefined}><Icon size={19} aria-hidden="true"/><span>{label}</span></Link>;
  })}
 </nav>;
}