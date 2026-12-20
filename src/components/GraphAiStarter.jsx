import {useState} from 'react';
import {Link} from '@tanstack/react-router';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {copy,useHub} from '@/lib/context';
import {projectRoute} from '@/lib/projectLinks';
import {buildGraphImport,graphStarterPrompt} from '@/lib/graphImport';
import ProjectSelect from '@/components/projects/ProjectSelect';

export default function GraphAiStarter({initial,folder,close,newProject,onImported,usePersonal}){
 const {projects,allNotes,save,data,busy}=useHub();
 const [slug,choose]=useState(initial?.slug||projects[0]?.slug||''),[text,input]=useState(''),[draft,review]=useState(null),[issue,error]=useState(''),[working,wait]=useState(false);
 const project=projects.find(p=>p.slug===slug);
 function preview(){error('');try{review(buildGraphImport(text,project,allNotes,folder));}catch(e){error(e.message);}}
 async function commit(){
  wait(true);error('');let saved=0;
  try{for(const note of draft){await save(note);saved++;}onImported(project);}
  catch(e){error(`${e.message}${saved?` ${saved} notes were saved. Remove those entries and their links from the pasted JSON before retrying.`:''}`);review(null);}
  finally{wait(false);}
 }
 return <Dialog open onOpenChange={v=>!v&&!working&&close()}><DialogContent className="bg-card max-h-[90dvh] overflow-y-auto min-w-0">
  <DialogTitle>Start a graph from AI</DialogTitle><DialogDescription>Bring work from an existing chat into linked Markdown notes. Nothing is fetched from your AI account or sent by NexusCore.</DialogDescription>
  {data.mode==='sample'?<div className="grid gap-3"><p className="sub">Keep your imports separate from the example graph by starting in My vault.</p><button className="control text-primary justify-self-start" disabled={busy} onClick={usePersonal}>Switch to My vault</button></div>:!project?<div className="grid gap-3"><p className="sub">Create a project to keep your imported decisions, notes and links together.</p><button className="control text-primary justify-self-start" onClick={newProject}>Create a project</button></div>:<>
   <div className="flex items-end gap-3"><label className="label min-w-0 flex-1">Project<ProjectSelect value={slug} onChange={p=>{if(p&&!working){choose(p);input('');review(null);error('');}}} required placeholder="Choose project"/></label><button className="quiet shrink-0 mb-2" disabled={working} onClick={newProject}>New project</button></div>
   <div className="grid gap-2"><button className="control justify-self-start" disabled={working} onClick={()=>copy(graphStarterPrompt(project),'AI starter prompt copied')}>Copy prompt for my AI</button><p className="sub">Paste the prompt into your existing chat, then paste its JSON response below. Review the notes for sensitive information.</p></div>
   <textarea aria-label="AI response" className="field min-h-28 font-mono" placeholder="Paste the JSON response here" value={text} maxLength={300000} disabled={working} onChange={e=>{input(e.target.value);review(null);error('');}}/>
   {draft&&<ul className="max-h-56 overflow-auto divide-y divide-border border-y">{draft.map(n=><li key={n.id} className="py-2"><details><summary className="cursor-pointer break-words">{n.title}</summary><p className="sub mt-2 whitespace-pre-wrap break-words">{n.body}</p></details></li>)}</ul>}
   {issue&&<p className="text-destructive break-words" role="alert">{issue}</p>}
   <div className="flex items-center justify-between gap-3 flex-wrap">{!working&&<Link className="quiet" {...projectRoute(project)}>Coding-agent setup in project</Link>}{draft?<button className="control text-primary" disabled={working} onClick={commit}>{working?'Importing…':`Import ${draft.length} linked ${draft.length===1?'note':'notes'}`}</button>:<button className="control" disabled={!text.trim()} onClick={preview}>Review notes</button>}</div>
  </>}
 </DialogContent></Dialog>;
}