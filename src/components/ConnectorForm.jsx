import { useState } from 'react';
import { Dialog,DialogContent,DialogTitle,DialogDescription } from '@/components/ui/dialog';
import { absolute } from '@/lib/gateway';
import { useHub } from '@/lib/context';
export default function ConnectorForm({item,close}){
 const {busy,data,change}=useHub();
 const [type,setType]=useState(item.type||'vault'),[name,setName]=useState(item.name||''),[path,setPath]=useState(item.path||''),[args,setArgs]=useState(item.args?.join('\n')||''),[write,allow]=useState(item.write||false),[error,fail]=useState('');
 async function save(e){
  e.preventDefault();const key=name.trim().toLowerCase();
  if(!/^[a-z][a-z0-9_-]{0,29}$/.test(key))return fail('Start with a letter and use only letters, numbers, underscores or dashes.');
  if(data.connectors.some(c=>c.name===key&&c.id!==item.id))return fail('Choose a unique name.');
  if(!absolute(path.trim()))return fail('Enter the full path on your laptop, without quotes or ~.');
  if(type==='custom'&&/(password|token|secret|bearer|api[-_]?key)/i.test(args))return fail('Use your connector’s local credential manager, never pass credentials in arguments.');
  if(type==='vault'&&write&&!item.write&&!window.confirm('All clients using this gateway could edit, move and delete notes in this folder. Enable full writes?'))return;
  const next={id:item.id||crypto.randomUUID(),name:key,path:path.trim(),type,write:type==='vault'&&write,args:type==='custom'?args.split('\n').filter(Boolean):[],enabled:item.enabled??true};
  const connectors=item.id?data.connectors.map(c=>c.id===item.id?next:c):[...data.connectors,next];
  if(await change({connectors,prepared:false},`Saved connector ${key}`))close();
 }
 return <Dialog open onOpenChange={v=>!v&&close()}><DialogContent className="max-h-[94dvh] overflow-auto bg-card"><DialogTitle>{item.id?'Edit connector':'Add connector'}</DialogTitle><DialogDescription>Used by all desktop apps that point to your gateway.</DialogDescription>
 <form className="grid gap-4" onSubmit={save}>
  <label className="label">Source<select className="field" value={type} onChange={e=>setType(e.target.value)}><option value="vault">Markdown folder or Obsidian vault</option><option value="custom">Installed MCP server · stdio</option></select></label>
  <label className="label">Connector name<input className="field" value={name} onChange={e=>setName(e.target.value)} required maxLength={30} placeholder="work-notes"/></label>
  <label className="label">{type==='vault'?'Absolute folder path':'Absolute executable path'}<input className="field" value={path} onChange={e=>setPath(e.target.value)} required placeholder={type==='vault'?'/Users/me/Notes':'/usr/local/bin/my-server'}/></label>
  {type==='vault'?<><label className="flex items-center gap-3"><input type="checkbox" checked={write} onChange={e=>allow(e.target.checked)}/>Allow edits, moves and deletions</label><p className="sub">Read-only by default. Use a dedicated folder: all Markdown inside it is accessible, not just visible notes.</p></>:<><label className="label">Arguments · one per line<textarea className="field min-h-20" value={args} onChange={e=>setArgs(e.target.value)}/></label><p className="sub">Only use trusted software. It will run as your OS user with its own permissions. Sign in through the connector locally; do not enter tokens or passwords.</p></>}
  {error&&<p role="alert" className="text-destructive">{error}</p>}<div className="flex justify-end gap-5"><button type="button" className="quiet" onClick={close}>Cancel</button><button className="control text-primary" disabled={busy}>Save connector</button></div>
 </form></DialogContent></Dialog>;
}