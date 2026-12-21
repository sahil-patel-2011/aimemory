import {useEffect,useRef} from 'react';
import {Link} from '@tanstack/react-router';
import {PanelLeft,X,LogOut,UserRound,Plus} from 'lucide-react';
import SideProjects from '@/components/frame/SideProjects';
import SideVault from '@/components/frame/SideVault';
import {useHub} from '@/lib/context';
import {walk} from '@/hooks/useFlyouts';
import {atRoute,primary,utilities} from '@/components/frame/navigation';

export default function Sidebar({path,rail,toggle,drawer,dismiss,phone,action}){
 const {account,logout,desktop}=useHub(),root=useRef(null);
 useEffect(()=>{if(drawer)root.current?.querySelector('.side-close')?.focus();},[drawer]);
 function navLink(entry){
  const {label,to,icon:Icon}=entry,active=atRoute(path,entry);
  return <Link key={to} to={to} activeOptions={{exact:true}} onClick={dismiss} aria-label={label} aria-current={active?'page':undefined} title={rail?label:undefined} className={'as1-navrow '+(active?'current':'')}><Icon size={18} aria-hidden="true"/><span>{label}</span></Link>;
 }
 return <aside ref={root} className="as1-side as1-direct-side" aria-label="Navigation" role={drawer?'dialog':undefined} aria-modal={drawer||undefined} onKeyDown={e=>walk(e,root.current,drawer)}>
  <div className="as1-brandbar">
   <Link to="/" onClick={dismiss} className="as1-brand" aria-label="NexusCore home">
    <i className="as1-brand-tile" aria-hidden="true"><svg viewBox="0 0 32 32" className="size-4" fill="currentColor"><path d="M16 2 29 9.5 16 17 3 9.5Z"/><path d="m3 14.5 13 7.5 13-7.5v4.5L16 26.5 3 19Z" opacity=".72"/></svg></i>
    <span>NexusCore</span>
   </Link>
   <button aria-label="Close navigation" className="side-close iconbtn" onClick={dismiss}><X size={20}/></button>
   <button aria-expanded={!rail} aria-label={rail?'Expand sidebar':'Collapse sidebar'} title={rail?'Expand sidebar':'Collapse sidebar'} className="as1-collapse" onClick={toggle}><PanelLeft size={17}/></button>
  </div>
  <div className="as1-sidecreate"><button className="as1-newbtn" onClick={()=>{dismiss();action('create')}} title={rail?'New memory':undefined} aria-label="New memory"><Plus size={16}/><span>New memory</span></button></div>
  <nav className="as1-nav" aria-label="Main navigation">{primary.map(navLink)}{!rail&&<SideProjects path={path} dismiss={dismiss}/>}</nav>
  <footer className="as1-navfoot">{utilities.map(navLink)}{!rail&&<SideVault dismiss={dismiss}/>}</footer>
  {phone&&!desktop&&<div className="flex items-center border-t p-4 gap-3"><button onClick={()=>{dismiss();action('account.profile')}} className="flex flex-1 text-left items-center min-w-0 gap-3"><UserRound size={18}/><span className="truncate">{account.name}<small className="block sub truncate">{account.email}</small></span></button>{logout&&<button className="iconbtn" aria-label="Sign out" onClick={logout}><LogOut size={17}/></button>}</div>}
 </aside>;
}