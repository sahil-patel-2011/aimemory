import { useHub } from '@/lib/context';
export default function ProjectSelect({value,onChange,placeholder='All projects',compact=false,required=false}){
 const {projects}=useHub();
 return <select aria-label="Project" required={required} value={value||''} onChange={e=>onChange(e.target.value)} className={compact?'control max-w-44 min-w-0 truncate':'field'}>
  <option value="">{placeholder}</option>{projects.map(p=><option key={p.key} value={p.slug}>{p.name}</option>)}
 </select>;
}