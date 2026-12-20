import {Link} from '@tanstack/react-router';
import {FileText,FolderKanban} from 'lucide-react';

export default function QuickAccessResults({groups,active,pick,close,searching}){
 return <div className="as1-pop search-pop max-h-[min(60dvh,480px)] overflow-y-auto" aria-label="Quick access results">
  {!groups.some(g=>g.rows.length)&&<p className="sub p-3">{searching?'No matching projects or notes.':'Open a project or note to see it here.'}</p>}
  {groups.map(({label,rows})=>rows.length>0&&<section key={label} aria-label={label}>
   <p className="sub px-2.5 pt-2 pb-1 font-medium">{label}</p>
   {rows.map(row=>{const Icon=row.project?FolderKanban:FileText;return <Link key={row.key} {...row.route} className={'as1-pop-row '+(active===row.key?'selected':'')} onMouseEnter={()=>pick(row.key)} onClick={close}>
    <Icon size={16} aria-hidden="true"/><span className="truncate grow">{row.label}</span>{row.detail&&<small className="sub truncate max-w-[36%]">{row.detail}</small>}
   </Link>})}
  </section>)}
 </div>;
}