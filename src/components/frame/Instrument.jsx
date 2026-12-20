import {useEffect,useRef} from 'react';
import {Bell,CircleHelp} from 'lucide-react';
function springStep(s,t){
 const dt=Math.max(0,Math.min(32,t-s.last))/1000;s.last=t;
 s.v+=(-220*(s.th-s.rest)-10*s.v)*dt;s.th+=s.v*dt;
 const target=Math.max(-s.follow,Math.min(s.follow,-s.v/450*s.follow));
 s.clv+=(300*(target-s.cl)-14*s.clv)*dt;s.cl+=s.clv*dt;
 const rest=Math.abs(s.th-s.rest)<.01&&Math.abs(s.v)<.01&&Math.abs(s.cl)<.05;
 s.el.style.setProperty('--swing',`${rest?s.rest:s.th}deg`);
 s.el.style.setProperty('--follow',s.follow===13?`${rest?0:s.cl}deg`:`${rest?0:s.cl/1.65}px`);
 s.raf=rest?0:requestAnimationFrame(tt=>springStep(s,tt));
}
export default function Instrument({kind,count,open,onToggle}){
 const bell=kind==='notes',ref=useRef(null), state=useRef({v:0,th:0,rest:0,cl:0,clv:0,follow:bell?13:1.5});
 function ring(weight){
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const s=state.current;if(s.raf&&weight===.4)return;
  s.v=Math.max(-900,Math.min(900,s.v+(s.v>1?1:-1)*500*weight));
  if(!s.raf){s.el=ref.current;s.last=performance.now();s.raf=requestAnimationFrame(t=>springStep(s,t))}
 }
 useEffect(()=>{if(!bell){state.current.rest=open?6:0;ring(0)}},[open]);
 useEffect(()=>{const s=state.current;return ()=>cancelAnimationFrame(s.raf)},[]);
 return <button ref={ref} aria-label={bell?`Notifications, ${count} unread`:'Help'} aria-expanded={open} aria-controls={kind} className="plate instrument" data-count={bell?count:0} onPointerEnter={()=>ring(.4)} onClick={e=>{ring(1);onToggle(e)}}>
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><g className="swing">{bell?<Bell/>:<CircleHelp/>}</g></svg>
 </button>;
}