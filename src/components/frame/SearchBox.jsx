import { useEffect,useRef,useState } from 'react';
import { Link,useNavigate } from '@tanstack/react-router';
import {Search,FileText,X} from 'lucide-react';
import {useHub,noteRoute} from '@/lib/context';
import {searchNotes} from '@/lib/vault';
export default function SearchBox({phone,take,setTake}){
 const {notes}=useHub(),[q,update]=useState(''),[shown,show]=useState(false),[index,pick]=useState(0);
 const box=useRef(),input=useRef(),toggle=useRef(),navigate=useNavigate();
 const results=shown?searchNotes(notes,q).slice(0,8):[];
 function close(){setTake(false);show(false);input.current.blur();update('');pick(0)}
 function focus(){if(phone)setTake(true);requestAnimationFrame(()=>input.current.focus())}
 useEffect(()=>{
  const down=e=>{if(!box.current.contains(e.target)&&!toggle.current.contains(e.target))close()};
  const key=e=>{if(e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey)){e.preventDefault();focus()}if(e.key==='Escape'){close();if(take)toggle.current.focus()}};
  document.addEventListener('pointerdown',down);document.addEventListener('keydown',key);return ()=>{document.removeEventListener('pointerdown',down);document.removeEventListener('keydown',key)};
 },[phone,take]);
 return <><div className="as1-search" ref={box}>
  <i className="focus-trace" aria-hidden/><Search size={16}/><input ref={input} value={q} placeholder="Search memories..." aria-label="Search memories" onFocus={()=>show(true)} onChange={e=>{update(e.target.value);show(true);pick(0)}} onKeyDown={e=>{
   if(e.key==='Enter'&&results[index]){navigate(noteRoute(results[index]));close()}
   if(['ArrowDown','ArrowUp'].includes(e.key)&&results.length){e.preventDefault();pick((index+(e.key==='ArrowUp'?-1:1)+results.length)%results.length)}
   if(e.key==='Tab')close();
  }}/>{q?<button aria-label="Clear search" onClick={()=>{update('');pick(0);input.current.focus()}}><X size={14}/></button>:<kbd>⌘ K</kbd>}
  {shown&&<div className="as1-pop search-pop">{!results.length&&<p className="sub p-3">No matching memories</p>}{results.map((n,i)=><Link key={n.id} {...noteRoute(n)} className={'as1-pop-row '+(index===i?'selected':'')} onMouseEnter={()=>pick(i)} onClick={close}><FileText size={16}/><span className="truncate">{n.id}</span></Link>)}</div>}
 </div><button ref={toggle} className="plate mobile" onClick={take?close:focus} aria-label={take?'Close search':'Search'}>{take?<X size={18}/>:<Search size={17}/>}</button></>;
}