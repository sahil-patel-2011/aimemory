import {useState} from 'react';
import {useNavigate} from '@tanstack/react-router';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {modules} from '@/lib/gateway';
import {useHub} from '@/lib/context';
export default function AddProfile({close}){
 const {change,data}=useHub(),[app,pick]=useState(modules[0]),[label,setLabel]=useState(''),navigate=useNavigate();
 const valid=label.trim()&&!data.accounts.some(a=>a.app===app&&a.label.toLowerCase()===label.trim().toLowerCase());
 async function add(e){e.preventDefault();if(!valid)return;const account={app,label:label.trim(),id:crypto.randomUUID()};
 if(await change({accounts:[...data.accounts,account]},`Added ${app} profile`)){close();navigate({to:'/providers/$profileId',params:{profileId:account.id}})}}
 return <Dialog open onOpenChange={v=>!v&&close()}><DialogContent className="bg-card"><DialogTitle>Add a desktop profile</DialogTitle><DialogDescription>Use labels to distinguish accounts. Switch sign-ins in the desktop app itself. All profiles use the same shared gateway.</DialogDescription>
 <form onSubmit={add} className="grid gap-4"><label className="label">App<select className="field" value={app} onChange={e=>pick(e.target.value)}>{modules.map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="label">Profile label<input autoFocus className="field" required maxLength={50} placeholder="Work or personal" value={label} onChange={e=>setLabel(e.target.value)}/></label>
 <button className="control justify-self-end" disabled={!valid}>Add profile</button></form></DialogContent></Dialog>;
}