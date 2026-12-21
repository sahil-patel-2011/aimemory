import {useEffect} from 'react';

const center=(a,b)=>({x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2});
const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);

export default function useGraphTouch(area,setView){
 useEffect(()=>{
  const el=area.current,active=new Map();
  let gestured=false;
  function stop(e){if(e.cancelable)e.preventDefault();}
  function start(e){
   if(!active.size)gestured=false;
   for(const t of Array.from(e.changedTouches))active.set(t.identifier,t);
   if(active.size>1){gestured=true;stop(e);}
  }
  function move(e){
   const next=new Map(Array.from(e.touches,t=>[t.identifier,t]));
   const [first,second]=active.keys(),a=active.get(first),b=active.get(second);
   const nextA=next.get(first),nextB=next.get(second);
   if(!a||!nextA)return;
   if(b&&nextB){
    gestured=true;stop(e);
    const before=center(a,b),after=center(nextA,nextB),gap=distance(a,b);
    const scale=gap>1?distance(nextA,nextB)/gap:1;
    const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    setView(v=>{
     const z=Math.min(5,Math.max(.45,v.z*scale)),s=z/v.z;
     return {z,x:after.x-cx-(before.x-cx-v.x)*s,y:after.y-cy-(before.y-cy-v.y)*s};
    });
   }else if(!b){
    if(!gestured&&distance(a,nextA)<6)return;
    gestured=true;stop(e);
    setView(v=>({...v,x:v.x+nextA.clientX-a.clientX,y:v.y+nextA.clientY-a.clientY}));
   }
   for(const id of active.keys())if(next.has(id))active.set(id,next.get(id));
  }
  function end(e){
   if(!active.size)return;
   if(gestured)stop(e);
   for(const t of Array.from(e.changedTouches))active.delete(t.identifier);
   // Rebase remaining fingers to their latest positions when one lifts.
   for(const t of Array.from(e.touches))if(active.has(t.identifier))active.set(t.identifier,t);
  }
  const handlers={touchstart:start,touchmove:move,touchend:end,touchcancel:end};
  for(const [type,handler] of Object.entries(handlers))el.addEventListener(type,handler,{passive:false});
  return ()=>{for(const [type,handler] of Object.entries(handlers))el.removeEventListener(type,handler);};
 },[area,setView]);
}