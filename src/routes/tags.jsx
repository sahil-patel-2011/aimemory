import { createFileRoute,Link } from '@tanstack/react-router';
import {useHub} from '@/lib/context';
import {tags} from '@/lib/vault';
import MemoryList from '@/components/MemoryList';
import SectionTabs from '@/components/SectionTabs';
import {memoryItems} from '@/components/frame/navigation';
export const Route=createFileRoute('/tags')({validateSearch:s=>({tag:typeof s.tag==='string'?s.tag:undefined}),head:()=>({meta:[{title:'Tags · NexusCore'}]}),component:Tags});
function Tags(){
 const {notes}=useHub(),{tag}=Route.useSearch(),map=new Map();
 for(const n of notes)for(const key of tags(n.body)){if(!map.has(key))map.set(key,[]);map.get(key).push(n)}
 return <><div className="page-head"><h1>Tags</h1>{tag&&<Link className="quiet" to="/tags">Clear filter</Link>}</div>
 <SectionTabs label="Memory views" items={memoryItems}/>
 <div className="flex gap-2 flex-wrap mb-6">{[...map].sort((a,b)=>b[1].length-a[1].length).map(([k,items])=><Link key={k} to="/tags" search={{tag:k}} className={'control max-w-full '+(k===tag?'border-primary text-primary':'')}><span className="truncate">#{k}</span><span className="sub">{items.length}</span></Link>)}</div>
 <MemoryList items={tag?map.get(tag)||[]:notes.filter(n=>tags(n.body).length)} empty="Add a #tag to a memory to find it here."/></>;
}