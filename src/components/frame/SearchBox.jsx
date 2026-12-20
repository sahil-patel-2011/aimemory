import { useEffect,useRef,useState } from 'react';
import {useNavigate} from '@tanstack/react-router';
import {Search,X} from 'lucide-react';
import {useHub} from '@/lib/context';
import {quickAccess} from '@/lib/quickAccess';
import QuickAccessResults from '@/components/frame/QuickAccessResults';
export default function SearchBox({phone,take,setTake}){
 const {notes,projects,recent}=useHub(),[q,update]=useState(''),[shown,show]=useState(false),[selection,pick]=useState(null);
 const box=useRef(),input=useRef(),toggle=useRef(),navigate=useNavigate();
 const groups=shown?quickAccess(projects,notes,recent,q):[],results=groups.flatMap(group=>group.rows);
 const index=Math.max(0,results.findIndex(row=>row.key===selection));
 function close(){setTake(false);show(false);input.current.blur();update('');pick(null)}
 function focus(){if(phone)setTake(true);requestAnimationFrame(()=>input.current.focus())}
 useEffect(()=>{
  const down=e=>{if(!box.current.contains(e.target)&&!toggle.current.contains(e.target))close()};
  const key=e=>{if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)){e.preventDefault();focus()}if(e.key==='Escape'){close();if(take)toggle.current.focus()}};
  document.addEventListener('pointerdown',down);document.addEventListener('keydown',key);return ()=>{document.removeEventListener('pointerdown',down);document.removeEventListener('keydown',key)};
 },[phone,take]);
 return <><div className="as1-search" ref={box}>
  <i className="focus-trace" aria-hidden/><Search size={16}/><input ref={input} value={q} placeholder="Find projects and notes…" aria-label="Find recent projects and notes or search" onFocus={()=>show(true)} onChange={e=>{update(e.target.value);show(true);pick(null)}} onKeyDown={e=>{
   if(e.key==='Enter'&&results[index]){navigate(results[index].route);close()}
   if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){e.preventDefault();pick(results[(index+(e.key==='ArrowUp'?-1:1)+results.length)%results.length].key)}
   if(e.key==='Tab')close();
  }}/>{q?<button aria-label="Clear search" onClick={()=>{update('');pick(null);input.current.focus()}}><X size={14}/></button>:<kbd>⌘ K</kbd>}
  {shown&&<QuickAccessResults {...{groups,pick,close}} active={results[index]?.key} searching={!!q.trim()}/>}
  </div><button ref={toggle} className="plate mobile" onClick={take?close:focus} aria-label={take?'Close quick access':'Find recent projects and notes'}>{take?<X size={18}/>:<Search size={17}/>}</button></>;
}