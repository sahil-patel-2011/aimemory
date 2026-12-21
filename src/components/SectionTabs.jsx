import {Link,useLocation} from '@tanstack/react-router';
import {atRoute} from '@/components/frame/navigation';

export default function SectionTabs({label,items}){
 const path=useLocation({select:l=>l.pathname});
 return <nav aria-label={label} className="mb-5 flex max-w-full overflow-x-auto">
  <div className="inline-flex items-center gap-1 rounded-xl border bg-muted/60 p-1">
   {items.map(entry=>{
    const active=atRoute(path,entry),Icon=entry.icon;
    return <Link key={entry.to} to={entry.to} aria-current={active?'page':undefined} className={`inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${active?'bg-card text-foreground shadow-sm':'text-muted-foreground hover:text-foreground'}`}>
     <Icon size={15} className={active?'text-primary':''} aria-hidden="true"/>{entry.label}
    </Link>;
   })}
  </div>
 </nav>;
}