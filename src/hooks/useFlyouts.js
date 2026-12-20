import {useEffect,useRef,useState} from 'react';
export function walk(e,node,trap=false){
 const rows=[...node.querySelectorAll('a,button:not(:disabled)')].filter(el=>el.offsetWidth&&getComputedStyle(el).visibility==='visible');
 const i=rows.indexOf(document.activeElement),last=rows.length-1;
 const keys={ArrowDown:(i+1)%rows.length,ArrowUp:i<=0?last:i-1,Home:0,End:last};
 if(Object.hasOwn(keys,e.key)){e.preventDefault();rows[keys[e.key]]?.focus()}
 if(trap&&e.key==='Tab'&&((i===last&&!e.shiftKey)||(i===0&&e.shiftKey))){e.preventDefault();rows[e.shiftKey?last:0]?.focus()}
}
export function useFlyouts(ref,rail){
 const [active,setActive]=useState(-1), pinned=useRef(false),timer=useRef();
 const set=i=>{clearTimeout(timer.current);setActive(i)};
 const open=(i,pin=false)=>{pinned.current=pinned.current||pin;set(i)};
 const close=()=>{pinned.current=false;set(-1)};
 useEffect(()=>{close();if(!rail)return;const outside=e=>{if(!ref.current?.contains(e.target)||e.key==='Escape')close()};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',outside);return ()=>{clearTimeout(timer.current);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',outside)}},[rail]);
 return {active,close,pin:i=>active===i&&pinned.current?close():open(i,true),props:i=>!rail?{}:{
  onPointerEnter:()=>{clearTimeout(timer.current);timer.current=setTimeout(()=>open(i),150)},
  onPointerLeave:()=>{clearTimeout(timer.current);if(!pinned.current)close()},
  onFocus:e=>{if(e.target.matches(':focus-visible'))open(i)},
  onBlur:e=>{if(!e.currentTarget.contains(e.relatedTarget)&&!pinned.current)close()}
 }};
}