import { Link } from '@tanstack/react-router';
import { ArrowRight,Boxes,ChevronRight } from 'lucide-react';
import { clients } from '@/lib/seed';
import { useHub } from '@/lib/context';
import ProviderMark from '@/components/ProviderMark';
export default function ProviderList(){
 const {data}=useHub();
 return <section className="panel flex flex-col"><div className="panel-head"><h2><Boxes size={19}/>AI providers</h2><Link to="/providers" className="quiet">Manage <ArrowRight size={14}/></Link></div>
  <div className="provider-rows">{clients.map(app=>{
   const profile=data.accounts.find(a=>a.app===app);
   return <Link key={app} to="/providers/$profileId" params={{profileId:profile.id}} className="provider-row"><ProviderMark app={app}/>{app}<span className="sub ml-auto">{profile.ready?'Configured':'Set up'}</span><ChevronRight size={15} className="text-muted-foreground"/></Link>
  })}</div>
 </section>;
}