import {createFileRoute,Link} from '@tanstack/react-router';
import {useRef} from 'react';
import {FolderOpen,FileDown,FileUp,RefreshCw} from 'lucide-react';
import {useHub,attempt} from '@/lib/context';
import {exportFolder} from '@/lib/folders';
import {version,saveFile,toMarkdown} from '@/lib/vault';
import VaultPicker from '@/components/VaultPicker';
import VaultZipExport from '@/components/VaultZipExport';
import VaultBackups from '@/components/VaultBackups';
export const Route=createFileRoute('/settings')({head:()=>({meta:[{title:'Settings · NexusCore'}]}),component:Settings});
function Settings(){
 const {data,allNotes:notes,busy,change,folders,openFolder,importFiles,account,desktop}=useHub(),input=useRef();
 const archive=()=>saveFile('NexusCore.md',notes.map(n=>`# ${n.id}\n\n${toMarkdown(n)}`).join('\n\n---\n\n'));
 return <div className="max-w-4xl"><div className="page-head"><h1>Settings</h1><span className="sub">NexusCore {version}</span></div>
 <div className="grid gap-3 [&>section]:grid [&>section]:gap-4">
 <section className="panel settings-group"><div className="flex items-center justify-between gap-4 flex-wrap"><h2>Active vault</h2><VaultPicker/></div>
 <p className="sub">{data.mode==='disk'?`Editing ${notes.length} Markdown files in place. External changes reload on window focus.`:`${notes.length} memories in this browser’s local database. ${data.mode==='sample'?'The editable examples are separate from My vault.':''} Clearing site data removes browser vaults. Save a copy before switching to the exported app.`}</p>
 <div className="flex flex-wrap gap-3">{folders&&<button className="control" disabled={busy} onClick={()=>openFolder()}><FolderOpen size={16}/>Open folder</button>}{data.mode==='disk'&&<button className="control" disabled={busy} onClick={()=>openFolder(true,true)}><RefreshCw size={15}/>Refresh</button>}
 <button className="control" disabled={busy} onClick={()=>input.current.click()}><FileUp size={15}/>Import into My vault</button><input className="hidden" type="file" accept=".md,text/markdown" multiple ref={input} onChange={e=>{if(e.target.files.length)importFiles(e.target.files);e.target.value=''}}/>
 {folders&&<button className="control" disabled={!notes.length||busy} onClick={()=>attempt(()=>exportFolder(notes),'Saved a Markdown folder copy')}><FileDown size={15}/>Copy to folder</button>}
 <button className="control" disabled={!notes.length} onClick={archive}>Download combined Markdown</button></div>
 {!desktop&&<VaultZipExport/>}
 <p className="sub">{desktop?'No NexusCore account or cloud sync. For storage outside the browser profile, open a dedicated Markdown folder.':'Imports copy .md files locally and skip duplicate names. To read and edit a folder directly, open the standalone app in a top-level Chrome or Edge window and grant folder access. Embedded previews may block folder pickers.'}</p></section>
 {desktop&&<VaultBackups/>}
 <section className="panel settings-group"><h2>Memory processing</h2><div className="flex gap-4 flex-wrap"><Link to="/models" className="control">Models & API keys</Link><Link to="/recollection" className="control">Recollection schedules</Link></div></section>
 <section className="panel settings-group"><h2>Preferences</h2><div className="flex items-center justify-between"><span className="truncate">{account.name}</span><Link className="quiet" to="/profile">Edit profile</Link></div><label className="flex items-center gap-3"><input type="checkbox" checked={data.collapsed} onChange={e=>change({collapsed:e.target.checked})}/>Collapse desktop sidebar</label></section>
 <section className="panel settings-group"><h2>Storage & privacy</h2><p className="sub">No cloud sync. Markdown notes are stored as plain text. Use your laptop’s disk encryption and backups. Folder contents are read into memory; preferences, file names in activity, connector settings and browser vaults persist in this browser profile. Use a private OS profile.</p>
 <div className="flex gap-5 flex-wrap"><Link className="quiet" to="/mcp">MCP setup</Link><Link className="quiet" to="/help">Architecture & local install</Link><button className="quiet" onClick={()=>window.confirm('Clear all activity and notifications on this device?')&&change({feed:[]})}>Clear history</button></div></section>
 </div></div>;
}