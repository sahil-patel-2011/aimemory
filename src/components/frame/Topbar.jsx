import { useState,useEffect } from 'react';
import { Link } from '@tanstack/react-router';
import {Menu,Plus,Settings,UserRound} from 'lucide-react';
import {useHub} from '@/lib/context';
import TopMenu from '@/components/frame/TopMenu';
import SearchBox from '@/components/frame/SearchBox';
import Instrument from '@/components/frame/Instrument';
export default function Topbar({phone,open,action,rail,path,trigger}){
 const {feed,busy,name,desktop}=useHub();
 const [menu,setMenu]=useState(null),[take,setTake]=useState(false),[count,setCount]=useState(0);
 function syncBellCount(){setCount(feed.filter(e=>!e.read).length)}
 const total=feed.filter(e=>!e.read).length;
 useEffect(syncBellCount,[total]);
 useEffect(()=>{window.__as1=window.__as1||{};window.__as1.setNotificationCount=n=>setCount(Math.max(0,Math.floor(Number(n))||0));return ()=>delete window.__as1.setNotificationCount},[]);
 useEffect(()=>{setMenu(null);setTake(false)},[rail,phone,path]);
 const toggle=(e,kind)=>setMenu(menu?.kind===kind?null:{kind,trigger:e.currentTarget});
 return <><header className={'as1-header '+(take?'take':'')}>
  <button ref={trigger} className="plate mobile" aria-label="Open navigation" onClick={open}><Menu size={19}/></button>
  <SearchBox phone={phone} take={take} setTake={setTake}/>
  <Link to="/" className="as1-mobile-brand" aria-label="NexusCore overview">NexusCore</Link><span className="grow"/><span className="local max-w-40" title="Active local vault"><i className="shrink-0"/><span className="truncate">{busy?'Saving…':name}</span></span>
  {['help','notes'].map(kind=><Instrument key={kind} kind={kind} count={count} open={menu?.kind===kind} onToggle={e=>toggle(e,kind)}/>)}
  {desktop?<Link to="/settings" className="plate avatar" aria-label="Settings"><Settings size={17}/></Link>:<button className="plate avatar" aria-label="Account" aria-expanded={menu?.kind==='account'} onClick={e=>phone?open():toggle(e,'account')}><UserRound size={17}/></button>}
  <button className={path==='/'?'as1-share overview-header-create':'as1-share'} aria-label="New memory" onClick={()=>action('create')}><Plus size={16} aria-hidden="true"/><span className="as1-create-label">New memory</span></button>
 </header>{menu&&<TopMenu menu={menu} close={()=>setMenu(null)} action={action}/>}</>;
}