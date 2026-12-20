import { useState } from 'react';
import { Check,Plus } from 'lucide-react';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { useHub,attempt } from '@/lib/context';
import { searchNotes } from '@/lib/vault';
import { belongs,membership } from '@/lib/projectData';
export default function LinkMemories({project,close}){
 const {notes,save,busy}=useHub();const [q,search]=useState(''),[limit,more]=useState(40);
 const list=searchNotes(notes,q);
 function toggle(n,linked){return attempt(()=>save({...n,body:membership(n.body,project.slug,!linked)},n),linked?'Memory unlinked':'Memory linked')}
 return <Dialog open onOpenChange={v=>!v&&close()}><DialogContent className="bg-card min-w-0 max-h-[90dvh] overflow-auto">
  <DialogTitle>Link memories</DialogTitle><DialogDescription>Each change saves immediately by adding or removing #project/{project.slug} in the selected Markdown note.</DialogDescription>
  <input type="search" className="field" placeholder="Find a memory…" aria-label="Search memories" value={q} onChange={e=>search(e.target.value)}/>
  <div className="max-h-[45dvh] overflow-y-auto min-w-0 divide-y divide-border">
   {list.slice(0,limit).map(n=>{const linked=belongs(n,project.slug);return <button key={n.id} onClick={()=>toggle(n,linked)} disabled={busy} className="flex w-full min-w-0 items-center gap-3 text-left py-3 hover:text-primary" aria-pressed={linked}><span className="flex-1 truncate">{n.id}</span>{linked?<Check className="text-primary" size={17}/>:<Plus size={17}/>}</button>})}
   {!list.length&&<p className="empty">No matching memories.</p>}{limit<list.length&&<button className="quiet mt-3" onClick={()=>more(limit+40)}>Show more</button>}
  </div><button className="control justify-self-end" onClick={close}>Done · {project.members.length} linked</button>
 </DialogContent></Dialog>;
}