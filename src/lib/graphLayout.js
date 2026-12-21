// Force-directed relaxation (Fruchterman–Reingold) so linked notes pull together like Obsidian's graph.
export function relax(points,edges){
 const n=points.length,steps=n<=250?160:n<=700?50:0;
 if(n<2||!steps)return;
 const index=new Map(points.map((p,i)=>[p,i])),k=.6/Math.sqrt(n),k2=k*k;
 const links=edges.map(([a,b])=>[index.get(a),index.get(b)]).filter(([a,b])=>a!=null&&b!=null);
 for(let s=0;s<steps;s++){
  const fx=new Float64Array(n),fy=new Float64Array(n),heat=.06*(1-s/steps)+.003;
  for(let i=0;i<n;i++){const a=points[i];for(let j=i+1;j<n;j++){const b=points[j],dx=a.x-b.x,dy=a.y-b.y,f=k2/(dx*dx+dy*dy||1e-6);fx[i]+=dx*f;fy[i]+=dy*f;fx[j]-=dx*f;fy[j]-=dy*f;}}
  for(const [i,j] of links){const a=points[i],b=points[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy)/k;fx[i]-=dx*d;fy[i]-=dy*d;fx[j]+=dx*d;fy[j]+=dy*d;}
  for(let i=0;i<n;i++){
   const p=points[i];fx[i]+=(.5-p.x)*.5;fy[i]+=(.5-p.y)*.5;
   const len=Math.sqrt(fx[i]*fx[i]+fy[i]*fy[i])||1,move=Math.min(len,heat)/len;
   p.x+=fx[i]*move;p.y+=fy[i]*move;
  }
 }
 const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const [x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
 for(const p of points){p.x=x1>x0?.05+.9*(p.x-x0)/(x1-x0):.5;p.y=y1>y0?.06+.88*(p.y-y0)/(y1-y0):.5;}
}