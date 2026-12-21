import { useEffect, useMemo, useRef, useState } from 'react';
import { kindOf, kindColor } from '@/lib/graphKinds';
import { Link } from '@tanstack/react-router';
import { Maximize2, Minus, Plus, Network, Scan } from 'lucide-react';
import { graph } from '@/lib/graph';
import {useHub} from '@/lib/context';
import {projectGraph,graphRoute} from '@/lib/projectLinks';
import useGraphTouch from '@/hooks/useGraphTouch';

export default function MemoryMap({notes,full=false,onOpen,project,model,selected,bookmark,focusRequest=0}) {
 const {data,projects}=useHub();
 const {points,edges}=useMemo(()=>model||graph(projectGraph(notes,project?[project]:projects,data,false)),[model,notes,projects,project,data]);
 const [box,setBox]=useState([620,290]), [view,setView]=useState(()=>bookmark?.view||{z:1,x:0,y:0}), [hover,setOver]=useState(null);
 const area=useRef(null), drag=useRef(null), [w,h]=box;
 const touch=useGraphTouch(setView);
 const over=selected||(points.includes(hover)?hover:null),sx=selected?.x,sy=selected?.y;
 const lastFocus=useRef(0);
 useEffect(()=>{if(focusRequest!==lastFocus.current&&sx!=null&&sy!=null){lastFocus.current=focusRequest;setView(v=>({...v,x:(.5-sx)*(w-30)*v.z,y:(.5-sy)*(h-32)*v.z}));}},[focusRequest,sx,sy,w,h]);
 useEffect(()=>{if(bookmark)bookmark.view=view;},[bookmark,view]);
 useEffect(()=>{
  const el=area.current;if(!full)return;
  function wheel(e){
   e.preventDefault();const r=el.getBoundingClientRect(),mx=e.clientX-r.left-r.width/2,my=e.clientY-r.top-r.height/2;
   setView(v=>{const z=Math.min(5,Math.max(.45,v.z*(e.deltaY<0?1.12:1/1.12))),s=z/v.z;return {z,x:mx-(mx-v.x)*s,y:my-(my-v.y)*s};});
  }
  el.addEventListener('wheel',wheel,{passive:false});return ()=>el.removeEventListener('wheel',wheel);
 },[full]);
 useEffect(()=>{const ro=new ResizeObserver(([entry])=>setBox([entry.contentRect.width,entry.contentRect.height]));ro.observe(area.current);return ()=>ro.disconnect()},[]);
 const x=p=>(p.x-.5)*(w-30)*view.z+w/2+view.x, y=p=>(p.y-.5)*(h-32)*view.z+h/2+view.y;
 function zoom(delta){setView(v=>delta?{...v,z:Math.min(5,Math.max(.45,v.z+delta))}:{x:0,y:0,z:1})}
 const neighbors=new Set(over?[over]:[]);
 if(over)for(const [a,b] of edges){if(a===over)neighbors.add(b);if(b===over)neighbors.add(a);}
 const labels=[];
 const candidates=points.filter(p=>(!over||neighbors.has(p))&&(p.label||p===over||view.z>2.5||(full&&p.kind)));
 const priority=p=>p===over?4:p.kind==='Project'?3:p.kind?2:1;
 for(const p of candidates.sort((a,b)=>priority(b)-priority(a))){
  const px=x(p),py=y(p);if(px<0||px>w||py<0||py>h)continue;
  const text=p.title.length>21?p.title.slice(0,20)+'…':p.title;
  const half=text.length*(w<430?2.9:3.4)+5,lx=Math.max(half,Math.min(w-half,px));
  const ly=[py+22,py-17].find(top=>top>=12&&top<h-3&&!(lx+half>w-110&&top>h-47)&&!labels.some(l=>Math.abs(l.ly-top)<16&&Math.abs(l.lx-lx)<half+l.half));
  if(ly!==undefined)labels.push({p,half,lx,ly,text});
 }
 const noteCount=points.filter(p=>!p.kind).length,projectCount=points.filter(p=>p.kind==='Project').length;
 return <section className={'panel relative flex flex-col '+(full?'h-[325px] sm:h-[max(450px,calc(100dvh_-_270px))]':'')}>
    <div className="panel-head relative z-[1] !pb-0 pointer-events-none"><div className="min-w-0"><h2><Network size={17}/>Memory graph</h2><div className="sub mt-1.5 tabular-nums">{noteCount} {noteCount===1?'note':'notes'} · {projectCount} {projectCount===1?'project':'projects'} · {edges.length} links</div>{selected&&<p className="sub truncate text-primary">{selected.title} · {selected.degree} {selected.degree===1?'connection':'connections'}</p>}</div>
    {!full&&<Link className="iconbtn pointer-events-auto self-start -mr-1 -mt-1" {...graphRoute(project)} aria-label="Expand graph"><Maximize2 size={16}/></Link>}</div>
   <div ref={area} className="map-field grow -mt-2"
    onPointerDownCapture={full?touch.start:undefined} onClickCapture={full?touch.guardClick:undefined}
    onPointerDown={e=>{if(full&&e.pointerType==='touch')return;drag.current={id:e.pointerId,x:e.clientX-view.x,y:e.clientY-view.y};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{if(full&&e.pointerType==='touch'){touch.move(e);return}if(drag.current?.id===e.pointerId)setView({...view,x:e.clientX-drag.current.x,y:e.clientY-drag.current.y})}}
    onPointerUp={full?touch.end:undefined} onPointerCancel={full?touch.end:undefined}
    onLostPointerCapture={e=>{if(full)touch.end(e);if(drag.current?.id===e.pointerId)drag.current=null}}>
   {!points.length && <p className="absolute inset-0 grid place-content-center empty">Link memories with [[note titles]] to build your graph.</p>}
   <svg width="100%" height="100%" className="absolute inset-0" aria-label="Linked memories">
    {edges.map(([a,b,types],i)=>{const active=a===over||b===over;return <line key={i} x1={x(a)} x2={x(b)} y1={y(a)} y2={y(b)} stroke={active?'hsl(var(--primary))':'hsl(var(--muted-foreground))'} strokeDasharray={types.size===1&&types.has('Project membership')?'3 4':undefined} strokeWidth={active?1.5:.9} opacity={over?(active?.9:.06):.3}/>})}
    {points.map(p=>{const fill=p===over?'hsl(var(--primary))':kindColor[kindOf(p)];return <g key={p.id} transform={`translate(${x(p)} ${y(p)})`} className="cursor-pointer" opacity={!over||neighbors.has(p)?1:.18} role="button" tabIndex={0} aria-label={(p.kind||'Memory')+': '+p.title} aria-pressed={full?p===selected:undefined} onFocus={()=>setOver(p)} onBlur={()=>setOver(null)} onPointerDown={e=>e.stopPropagation()} onMouseEnter={()=>setOver(p)} onMouseLeave={()=>setOver(null)} onClick={()=>onOpen?.(p)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onOpen?.(p)}}}>
      <title>{p.kind||'Memory'} · {p.title}</title>{p.kind?<rect x={-p.r} y={-p.r} width={p.r*2} height={p.r*2} rx={p.kind==='Project'?4:2} transform={p.kind==='Project'?undefined:'rotate(45)'} fill={fill}/>:<circle r={Math.max(3,p.r)+(p===over?1.5:0)} fill={fill}/>}{p===selected&&<circle r={Math.max(3,p.r)+5} fill="none" stroke="hsl(var(--primary))" strokeWidth={1.4}/>}<circle r={Math.max(full?12:7,p.r)} fill="transparent"/>
    </g>})}
    {labels.map(({p,lx,ly,text})=><text key={p.id} className="graph-text" fontSize={w<430?11:12} x={lx} y={ly} textAnchor="middle">{text}</text>)}
   </svg></div>
   <div className="absolute bottom-3 right-3 flex bg-card border rounded-lg">{[[Minus,'Zoom out',-.25],[Plus,'Zoom in',.25],[Scan,'Fit graph',0]].map(([Icon,label,d])=><button className="iconbtn" key={label} title={label} aria-label={label} onClick={()=>zoom(d)}><Icon size={15}/></button>)}</div>
 </section>;
}