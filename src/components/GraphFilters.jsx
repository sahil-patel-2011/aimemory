import {kinds} from '@/lib/graphKinds';

export default function GraphFilters({show,onChange,counts}){
 const toggle=id=>onChange({...show,[id]:!show[id]});
 return <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show in graph">
  {kinds.map(k=><button key={k.id} type="button" className="graph-chip" aria-pressed={show[k.id]} onClick={()=>toggle(k.id)}>
   <span className="size-2 rounded-full" style={{background:k.color}}/>{k.label}{show[k.id]&&<span className="tabular-nums opacity-60">{counts[k.id]||0}</span>}
  </button>)}
  <button type="button" className="graph-chip" aria-pressed={show.orphan} onClick={()=>toggle('orphan')}>
   <span className="size-2 rounded-full border border-current"/>Unlinked
  </button>
 </div>;
}