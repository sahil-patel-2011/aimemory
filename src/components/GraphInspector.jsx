import {Link} from '@tanstack/react-router';
import {ArrowUpRight,ChevronRight,X} from 'lucide-react';
import {graphTarget} from '@/lib/projectLinks';

export default function GraphInspector({selected,links,onSelect,onClear}){
 return <section className="panel p-4 sm:p-5 min-w-0" aria-label="Selected node connections">
  {!selected?<><h2>Connections</h2><p className="sub mt-2">Select a node or search by name to see what it links to.</p></>:<>
   <div className="flex items-start justify-between gap-2">
    <div className="min-w-0" aria-live="polite"><p className="sub">{selected.kind||'Memory note'}</p><h2 className="break-words mt-1">{selected.title}</h2></div>
    <button className="iconbtn shrink-0" onClick={onClear} aria-label="Clear graph selection"><X size={16}/></button>
   </div>
   <Link {...graphTarget(selected)} className="control mt-3">Open {selected.kind?.toLowerCase()||'note'}<ArrowUpRight size={15}/></Link>
   <h3 className="mt-5 mb-2">Direct connections <span className="sub">· {links.length}</span></h3>
   {!links.length?<p className="sub">Nothing connects to this item in the current view.</p>:<ul className="divide-y divide-border border-t max-h-64 overflow-y-auto">{links.map(({node,relations})=><li key={node.id}>
    <button className="flex w-full items-center gap-2 text-left py-2.5 px-1 hover:text-primary focus-visible:outline-offset-[-2px]" onClick={()=>onSelect(node)}>
     <span className="grow min-w-0"><span className="block break-words">{node.title}</span><span className="sub">{relations.join(' · ')}</span></span><ChevronRight size={15} className="text-muted-foreground"/>
    </button>
   </li>)}</ul>}
  </>}
 </section>;
}