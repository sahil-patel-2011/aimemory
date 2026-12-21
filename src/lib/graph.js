const centers=[[.48,.47],[.207,.31],[.73,.255],[.816,.68],[.352,.8],[.54,.125]];
export const wikilinks=body=>[...body.matchAll(/\[\[([^\]|#]+)(?:[^\]]*)\]\]/g)].map(m=>m[1].trim().replace(/\.md$/i,''));
import {relax} from './graphLayout.js';
export function graph(notes,scope,{orphans=true}={}){
 const itemIds=new Map(),paths=new Map(),titles=new Map(),pairs=new Map();
 const all=notes.map((n,i)=>({...n,i,degree:0}));
 for(const p of all){
  itemIds.set(p.id,p);
  if(p.kind&&p.kind!=='Project')continue;
  paths.set(p.id.replace(/\.md$/i,'').toLowerCase(),p);
  for(const key of new Set([p.title.toLowerCase(),p.id.split('/').pop().replace(/\.md$/i,'').toLowerCase()])){
   titles.set(key,titles.has(key)?null:p);
  }
 }
 function connect(a,b,relation){
  if(!b||a===b||(scope&&!scope.has(a.id)&&!scope.has(b.id)))return;
  const key=a.i<b.i?`${a.i}:${b.i}`:`${b.i}:${a.i}`;
  if(!pairs.has(key))pairs.set(key,[a,b,new Set()]);
  pairs.get(key)[2].add(relation);
 }
 for(const p of all){
  const folder=p.id.split('/').slice(0,-1).join('/').toLowerCase();
  for(const name of wikilinks(p.body)){
   const key=name.toLowerCase();
   connect(p,paths.get(key)||(folder&&paths.get(`${folder}/${key}`))||titles.get(key),'Note link');
  }
  for(const id of p.refs||[]){
   const target=itemIds.get(id);
   connect(p,target,p.kind==='Project'?(target?.kind==='Project'?'Project connection':'Project membership'):'Source connection');
  }
 }
 const edges=[...pairs.values()],visible=scope?new Set(scope):null;
 for(const [a,b] of edges){a.degree++;b.degree++;visible?.add(a.id);visible?.add(b.id);}
 const points=(visible?all.filter(p=>visible.has(p.id)):all).filter(p=>orphans||p.degree);
 const groups=Array.from({length:6},()=>[]);
 for(const p of points)(groups[p.group]||groups[0]).push(p);
 const populated=groups.filter(g=>g.length);
 populated.forEach((group,k)=>{
  const [cx,cy]=populated.length===1?[.5,.48]:populated.length===2?[.275+k*.45,.5]:centers[k];
  group.sort((a,b)=>b.degree-a.degree||a.title.localeCompare(b.title)).forEach((p,index)=>{
   const a=index*2.399963+k*1.74, single=populated.length===1;
   const radius=index===0?0:(.33+.68*Math.sqrt(index/group.length))*(.78+.28*Math.sin(index*13.65));
   p.x=cx+Math.cos(a)*radius*(single?.44:.225);
   p.y=cy+Math.sin(a)*radius*(single?.44:.325);
   if(p.y>.96 || p.y<.04)p.y= p.y>.96?.96-(p.y-.96)*.43:.04+(.04-p.y)*.48;
   if(p.x>.97 || p.x<.03)p.x=p.x>.97?.97-(p.x-.97)*.55:.03+(.03-p.x)*.55;
   p.label=(index===0&&!p.kind)||p.kind==='Project'||points.length<=7;
   p.r=p.kind==='Project'?10:p.kind?6:p.label?Math.min(9,5.6+p.degree*.18):1.7+Math.min(3,p.degree*.39)+Math.sin(index*4)*.8;
  });
 });
 relax(points,edges);
 return {points,edges};
}