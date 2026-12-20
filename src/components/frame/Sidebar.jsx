import {useEffect,useRef} from 'react';
import {Link} from '@tanstack/react-router';
import {PanelLeft,X,LogOut,UserRound} from 'lucide-react';
import {useHub} from '@/lib/context';
import {walk} from '@/hooks/useFlyouts';
import {atRoute,groups,utilities} from '@/components/frame/navigation';

export default function Sidebar({path,rail,toggle,drawer,dismiss,phone,action}){
 const {account,logout}=useHub(),root=useRef(null);
 useEffect(()=>{if(drawer)root.current?.querySelector('.side-close')?.focus();},[drawer]);
 function navLink(entry){
  const {label,to,icon:Icon}=entry,active=atRoute(path,entry);
  return <Link key={to} to={to} activeOptions={{exact:true}} onClick={dismiss} aria-label={label} aria-current={active?'page':undefined} title={rail?label:undefined} className={'as1-navrow '+(active?'current':'')}><Icon size={17} aria-hidden="true"/><span>{label}</span></Link>;
 }
 return <aside ref={root} className="as1-side as1-direct-side" aria-label="Navigation" role={drawer?'dialog':undefined} aria-modal={drawer||undefined} onKeyDown={e=>walk(e,root.current,drawer)}>
  <div className="as1-brandbar">
   <Link to="/" onClick={dismiss} className="as1-brand" aria-label="NexusCore home"><svg viewBox="0 0 32 32" className="size-8 shrink-0 text-primary" fill="currentColor" aria-hidden><path d="M16 1 30 8.8 16 16.6 2 8.8Z"/><path d="m2 13 14 7.8L30 13v5l-14 7.8L2 18Z" opacity=".74"/><path d="m2 21 14 7.8L30 21v3l-14 7.8L2 24Z" opacity=".42"/></svg><span>NexusCore</span></Link>
   <button aria-label="Close navigation" className="side-close iconbtn" onClick={dismiss}><X size={20}/></button><button aria-expanded={!rail} aria-label={rail?'Expand sidebar':'Collapse sidebar'} title={rail?'Expand sidebar':'Collapse sidebar'} className="as1-collapse" onClick={toggle}><PanelLeft size={17}/></button>
  </div>
  <nav className="as1-nav" aria-label="Main navigation">{groups.map(({title,items})=><section className="as1-direct-group" key={title} aria-label={title}><p className="as1-nav-label">{title}</p>{items.map(navLink)}</section>)}</nav>
  <footer className="as1-navfoot">{utilities.map(navLink)}</footer>
  {phone&&<div className="flex items-center border-t p-5 gap-3"><button onClick={()=>{dismiss();action('account.profile')}} className="flex flex-1 text-left items-center min-w-0 gap-3"><UserRound size={18}/><span className="truncate">{account.name}<small className="block sub truncate">{account.email}</small></span></button>{logout&&<button className="iconbtn" aria-label="Sign out" onClick={logout}><LogOut size={17}/></button>}</div>}
 </aside>;
}