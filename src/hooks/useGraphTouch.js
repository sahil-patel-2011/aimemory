import {useRef} from 'react';

const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const position=e=>({x:e.clientX,y:e.clientY});

export default function useGraphTouch(setView){
 const touches=useRef(new Map()),gestured=useRef(false);
 function start(e){
  if(e.pointerType!=='touch'){if(!touches.current.size)gestured.current=false;return;}
  const active=touches.current;
  if(!active.size)gestured.current=false;
  active.set(e.pointerId,position(e));
  if(active.size>1)gestured.current=true;
  // Capture on the original hit target so a plain tap still clicks the node.
  e.target.setPointerCapture(e.pointerId);
 }
 function move(e){
  const active=touches.current;
  if(!active.has(e.pointerId))return;
  const p=position(e),previous=active.get(e.pointerId);
  if(active.size===1){
   if(!gestured.current&&distance(p,previous)<6)return;
   gestured.current=true;active.set(e.pointerId,p);
   setView(v=>({...v,x:v.x+p.x-previous.x,y:v.y+p.y-previous.y}));
   return;
  }
  const [first,second]=active.keys();
  const a=active.get(first),b=active.get(second);
  active.set(e.pointerId,p);
  if(e.pointerId!==first&&e.pointerId!==second)return;
  const nextA=active.get(first),nextB=active.get(second);
  const before=center(a,b),after=center(nextA,nextB),gap=distance(a,b);
  const scale=gap>1?distance(nextA,nextB)/gap:1;
  const r=e.currentTarget.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  setView(v=>{
   const z=Math.min(5,Math.max(.45,v.z*scale)),s=z/v.z;
   return {z,x:after.x-cx-(before.x-cx-v.x)*s,y:after.y-cy-(before.y-cy-v.y)*s};
  });
 }
 function end(e){touches.current.delete(e.pointerId);}
 function guardClick(e){if(e.detail!==0&&gestured.current)e.stopPropagation();}
 return {start,move,end,guardClick};
}