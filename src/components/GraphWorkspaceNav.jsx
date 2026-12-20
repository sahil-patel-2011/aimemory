import {useState} from 'react';
import {Check,ChevronDown,Folder,FolderKanban,FolderOpen,HardDrive,Layers3} from 'lucide-react';
import {useHub} from '@/lib/context';

const row='flex w-full min-w-0 items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] hover:bg-muted aria-current:bg-primary/10 aria-current:text-primary';
const label='px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground';
function Items({project,folder,paths,onScope,onVault,waiting}){
 const {projects,data,folders,switchVault,openFolder,busy}=useHub();
 const saved=data.recentFolders?.length?data.recentFolders:data.folder?[{key:undefined,handle:data.folder}]:[];
 const running=busy||waiting;
 const vault=(key,text,Icon,current,run)=><button key={key} className={row} title={text} disabled={running} aria-current={current?'true':undefined} onClick={()=>onVault(run)}><Icon size={15}/><span className="truncate flex-1">{text}</span>{current&&<Check size={14}/>}</button>;
 const scope=(key,text,Icon,active,search,extra)=><button key={key} className={row} title={text} aria-current={active?'true':undefined} disabled={running} onClick={()=>onScope(search)}><Icon size={15}/><span className="truncate flex-1">{text}</span>{extra!=null&&<span className="tabular-nums text-xs opacity-75">{extra}</span>}</button>;
 return <nav aria-label="Graph workspaces" className="grid gap-2 p-2">
  <div><p className={label}>Vaults</p>
   {vault('personal','My vault',HardDrive,data.mode==='personal',()=>switchVault('personal'))}
   {vault('sample','Sample vault',Layers3,data.mode==='sample',()=>switchVault('sample'))}
   {saved.map(entry=>vault(entry.key||'previous',entry.handle.name,Folder,data.mode==='disk'&&entry.key===data.folderKey,()=>openFolder(true,false,entry.key)))}
   {folders&&<button disabled={running} className={row} onClick={()=>onVault(()=>openFolder())}><FolderOpen size={15}/>Open folder…</button>}
  </div>
  <div className="border-t pt-1"><p className={label}>Graph scope</p>
   {scope('all','Entire workspace',Layers3,!folder&&!project,{all:true})}
   {projects.map(p=>scope(p.key,p.name,FolderKanban,p.key===project?.key,{project:p.slug},p.members.length))}
  </div>
  {paths.length>0&&<div className="border-t pt-1"><p className={label}>Folders in this vault</p>{paths.map(path=>scope(path,path,Folder,path===folder,{folder:path}))}</div>}
 </nav>;
}
export default function GraphWorkspaceNav(props){
 const {name}=useHub(),[open,setOpen]=useState(false);
 function onScope(scope){props.onScope(scope);setOpen(false);}
 async function onVault(run){if(await props.onVault(run))setOpen(false);}
 return <>
  <aside className="panel hidden xl:block max-h-[calc(100dvh-10rem)] overflow-y-auto"><h2 className="px-4 pt-4">Workspaces</h2><Items {...props}/></aside>
  <details className="panel xl:hidden" open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary className="list-none cursor-pointer flex items-center gap-2 p-3 [&::-webkit-details-marker]:hidden"><FolderKanban size={17}/><span className="font-medium">Workspaces</span><span className="sub ml-auto truncate">{props.project?.name||props.folder||name}</span><ChevronDown size={15}/></summary><div className="border-t max-h-[45dvh] overflow-y-auto"><Items {...props} onScope={onScope} onVault={onVault}/></div></details>
 </>;
}