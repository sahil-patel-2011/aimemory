import {useEffect,useRef,useState} from 'react';
import {useLocation,useNavigate} from '@tanstack/react-router';
import Sidebar from '@/components/frame/Sidebar';
import Topbar from '@/components/frame/Topbar';
import MobileNav from '@/components/frame/MobileNav';
import {useHub,noteRoute,attempt} from '@/lib/context';

export default function Shell({children}){
 const {data,change,edit,feed,read,notes,logout}=useHub(), navigate=useNavigate(), path=useLocation({select:l=>l.pathname});
 const [drawer,setDrawer]=useState(false),[phone,mobile]=useState(false),[intro,setIntro]=useState(true);
 const root=useRef(),pane=useRef(),trigger=useRef(),rail=!phone&&data.collapsed;
 const toggle=()=>phone?setDrawer(!drawer):change({collapsed:!rail});
 function dismiss(){if(drawer){setDrawer(false);requestAnimationFrame(()=>trigger.current?.focus())}}
 function action(intent,id){root.current.dispatchEvent(new CustomEvent('as1:action',{bubbles:true,detail:{intent,id}}))}
 useEffect(()=>{const ro=new ResizeObserver(([e])=>{mobile(e.contentRect.width<720);if(e.contentRect.width>=720)setDrawer(false)});ro.observe(root.current);const timer=setTimeout(()=>setIntro(false),1050);return ()=>{ro.disconnect();clearTimeout(timer)}},[]);
 useEffect(()=>{pane.current.scrollTop=0;setDrawer(false)},[path]);
 useEffect(()=>{
  function handle({detail:{intent,id}}){
   if(intent==='create'||intent==='share'){
    const slug=path.match(/^\/projects\/([a-z0-9-]+)\/?$/)?.[1];
    edit(slug?{body:'\n\n#project/'+slug}:{});
   }
   if(intent==='account.signout')logout?.();
   if(intent==='notifications.open'){const event=feed.find(e=>e.id===id);attempt(()=>read(id));const n=notes.find(n=>n.id===event?.ref);navigate(n?noteRoute(n):{to:'/activity'});return}
   const to={'help.docs':'/help','help.shortcuts':'/shortcuts','account.profile':'/profile','account.preferences':'/settings','notifications.all':'/activity'}[intent];
   if(to)navigate({to});
   const href={'help.changelog':'https://github.com/PrefectHQ/fastmcp/releases','help.support':'https://github.com/PrefectHQ/fastmcp/discussions'}[intent];
   if(href)window.open(href,'_blank','noopener,noreferrer');
  }
  function shortcut(e){if(e.key==='Escape')dismiss();if(e.key.toLowerCase()==='b'&&(e.metaKey||e.ctrlKey)&&!e.target.matches('input,textarea,select')){e.preventDefault();toggle()}}
  const node=root.current;node.addEventListener('as1:action',handle);window.addEventListener('keydown',shortcut);
  return ()=>{node.removeEventListener('as1:action',handle);window.removeEventListener('keydown',shortcut)};
 });
 return <section ref={root} className={'as1-section '+(intro?'as1-entering':'')}><div className={`as1-shell ${rail?'as1-collapsed':''} ${drawer?'as1-open':''}`}>
  <div className="as1-grid" aria-hidden>{['side','top','right','bottom'].map(s=><i key={s} className={'as1-grid-'+s}/>)}</div>
  {['tl','tr','bl','br'].map(s=><span key={s} aria-hidden className={'as1-mark as1-mark-'+s}/>)}
  <Sidebar {...{path,rail,toggle,drawer,dismiss,phone,action}}/>
  <div className="as1-main" inert={drawer}><Topbar {...{path,phone,action,rail,trigger}} open={()=>setDrawer(true)}/>
   <main tabIndex={0} ref={pane} className="as1-content"><div className="as1-page">{children}</div></main>
   <MobileNav path={path}/>
  </div>{drawer&&<button aria-label="Dismiss drawer" tabIndex={-1} onClick={dismiss} className="absolute inset-0 bg-background/60 z-[5]"/>}
 </div></section>;
}