import { useEffect,useLayoutEffect,useRef,useState } from 'react';
import { Link } from '@tanstack/react-router';
import { LayoutGrid,Layers3,Cable,PanelLeft,ChevronDown,Settings,BookOpen,X,LogOut,UserRound } from 'lucide-react';
import {useHub} from '@/lib/context';
import {useFlyouts,walk} from '@/hooks/useFlyouts';
const groups=[
 [LayoutGrid,'Workspace',[['Overview','/'],['Projects','/projects'],['Activity','/activity'],['Starred','/starred']]],
 [Layers3,'Memory vault',[['All memories','/memories'],['Graph view','/graph'],['Recollection','/recollection'],['Tags','/tags']]],
 [Cable,'Connections',[['AI providers','/providers'],['Connectors','/connectors'],['Models & API keys','/models'],['MCP setup','/mcp']]]
];
export default function Sidebar({path,rail,toggle,drawer,dismiss,phone,action}){
 const {account,logout}=useHub(),nav=useRef(),root=useRef(),marker=useRef();
 const url=path.startsWith('/projects/')?'/projects':path.startsWith('/memory/')?'/memories':path.startsWith('/providers/')?'/providers':path;
 const owner=groups.findIndex(g=>g[2].some(([,to])=>url===to));
 const [open,expand]=useState(null), fly=useFlyouts(root,rail);
 useEffect(()=>{expand(phone?owner:null)},[phone]);
 useEffect(()=>{if(owner>=0)expand(old=>old===null?null:owner)},[path]);
 useEffect(()=>{if(drawer)root.current.querySelector('.side-close').focus()},[drawer]);
 useLayoutEffect(()=>{
   function moveIndicator(){const el=nav.current.querySelector('.expanded .as1-child.current .as1-tick');marker.current.hidden=!el||rail||phone;if(el)marker.current.style.transform=`translateY(${Math.round(el.getBoundingClientRect().y-nav.current.getBoundingClientRect().y+nav.current.scrollTop)}px)`}
   const observer=new ResizeObserver(moveIndicator);nav.current.querySelectorAll('.as1-navsec').forEach(node=>observer.observe(node));moveIndicator();return ()=>observer.disconnect();
 },[url,open,rail,phone]);
 return <aside ref={root} className="as1-side" aria-label="Sidebar" role={drawer?'dialog':undefined} aria-modal={drawer||undefined} onKeyDown={e=>walk(e,root.current,drawer)}>
  <Link to="/" onClick={dismiss} className="as1-brand" aria-label="NexusCore home"><svg viewBox="0 0 32 32" className="size-8 shrink-0 text-primary" fill="currentColor" aria-hidden><path d="M16 1 30 8.8 16 16.6 2 8.8Z"/><path d="m2 13 14 7.8L30 13v5l-14 7.8L2 18Z" opacity=".74"/><path d="m2 21 14 7.8L30 21v3l-14 7.8L2 24Z" opacity=".42"/></svg><span>NexusCore</span></Link>
  <button aria-label="Close navigation" className="side-close iconbtn" onClick={dismiss}><X size={20}/></button><button aria-expanded={!rail} aria-label={rail?'Expand sidebar':'Collapse sidebar'} className="as1-collapse" onClick={toggle}><PanelLeft size={17}/><b className="as1-tip">Expand sidebar</b></button>
  <nav className="as1-nav" aria-label="Main" ref={nav}>{groups.map(([Icon,label,items],i)=>{
    const expanded=open===null||open===i;
    return <div key={label} className={`as1-navsec ${expanded?'expanded':''} ${fly.active===i?'fly':''} ${owner===i?'owner':''}`} {...fly.props(i)}>
     <button aria-expanded={rail?fly.active===i:expanded} aria-controls={'nav'+i} className="as1-navrow as1-parent" onClick={()=>rail?fly.pin(i):expand(open===i?-1:i)}><Icon size={19}/><span>{label}</span><ChevronDown size={14}/></button>
     <div className="as1-submenu" id={'nav'+i}><div><b className="fly-title">{label}</b><div className="as1-submenu-body">{items.map(([name,to])=><Link key={to} to={to} activeOptions={{exact:true}} onClick={()=>{fly.close();dismiss()}} className={'as1-child '+(url===to?'current':'')}><i className="as1-tick" aria-hidden/>{name}</Link>)}</div></div></div>
    </div>})}<i aria-hidden ref={marker} className="as1-indicator"/></nav>
  <footer className="as1-navfoot">{[[Settings,'Settings','/settings'],[BookOpen,'Help & Docs','/help']].map(([Icon,title,to])=><Link key={to} to={to} onClick={dismiss} className="as1-navrow"><Icon size={18}/><span>{title}</span><b aria-hidden className="as1-tip">{title}</b></Link>)}</footer>
  {phone&&<div className="flex items-center border-t p-5 gap-3"><button onClick={()=>{dismiss();action('account.profile')}} className="flex flex-1 text-left items-center min-w-0 gap-3"><UserRound size={18}/><span className="truncate">{account.name}<small className="block sub truncate">{account.email}</small></span></button>{logout&&<button className="iconbtn" aria-label="Sign out" onClick={logout}><LogOut size={17}/></button>}</div>}
 </aside>;
}