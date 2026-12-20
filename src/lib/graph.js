const centers=[[.48,.47],[.207,.31],[.73,.255],[.816,.68],[.352,.8],[.54,.125]];
export const wikilinks=body=>[...body.matchAll(/\[\[([^\]|#]+)(?:[^\]]*)\]\]/g)].map(m=>m[1].trim().replace(/\.md$/i,''));
export function graph(notes){
 const lookup=new Map(), byId=new Map(), edges=[], seen=new Set();
 const groups=Array.from({length:6},()=>[]);
 const points=notes.map((n,i)=>{
  byId.set(n.id,i);
  if(!n.kind){lookup.set(n.id.replace(/\.md$/i,'').toLowerCase(),i);lookup.set(n.title.toLowerCase(),i);}
  const p={...n,i,degree:0};groups[n.group].push(p);return p;
 });
 points.forEach(p=>[...wikilinks(p.body).map(name=>lookup.get(name.toLowerCase())),...(p.refs||[]).map(id=>byId.get(id))].forEach(i=>{
  if(i==null||i===p.i)return;
  const key=[i,p.i].sort().join(':');if(seen.has(key))return;seen.add(key);
  edges.push([p,points[i]]);p.degree++;points[i].degree++;
 }));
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
 return {points,edges};
}