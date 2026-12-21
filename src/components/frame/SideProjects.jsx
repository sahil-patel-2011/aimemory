import {Link} from '@tanstack/react-router';
import {Plus} from 'lucide-react';
import {useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';

const tones=['bg-chart-1','bg-chart-2','bg-chart-3','bg-chart-4','bg-chart-5'];

export default function SideProjects({path,dismiss}){
 const {projects}=useHub();
 const shown=projects.slice(0,5);
 return <section className="as1-sidegroup" aria-label="Projects">
  <div className="as1-sidelabel"><span>Projects</span><Link to="/projects" onClick={dismiss} className="as1-sideadd" aria-label="All projects" title="All projects"><Plus size={14}/></Link></div>
  {shown.length===0&&<Link to="/projects" onClick={dismiss} className="as1-sideproject text-muted-foreground">Create your first project</Link>}
  {shown.map((p,i)=>{
   const active=path==='/projects/'+p.slug;
   return <Link key={p.key} {...projectRoute(p)} onClick={dismiss} aria-current={active?'page':undefined} className={'as1-sideproject '+(active?'current':'')}>
    <i className={'size-2 rounded-full shrink-0 '+tones[i%tones.length]} aria-hidden="true"/><span className="truncate">{p.name}</span>
   </Link>;
  })}
  {projects.length>5&&<Link to="/projects" onClick={dismiss} className="as1-sideproject text-muted-foreground">View all {projects.length}</Link>}
 </section>;
}