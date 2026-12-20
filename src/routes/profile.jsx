import {createFileRoute,Link} from '@tanstack/react-router';
import {useState} from 'react';
import {useHub} from '@/lib/context';
import {toast} from 'sonner';
export const Route=createFileRoute('/profile')({head:()=>({meta:[{title:'Profile · NexusCore'}]}),component:Profile});
function Profile(){
 const {account,change}=useHub(),[name,setName]=useState(account.name);
 async function save(e){e.preventDefault();if(await change({profile:name.trim()}))toast.success('Local display name saved')}
 return <div className="max-w-xl"><div className="page-head"><h1>Profile</h1><Link to="/settings" className="quiet">Settings</Link></div><form className="panel p-6 grid gap-5" onSubmit={save}><p className="sub">{account.email}</p><label className="label">Display name on this device<input className="field" maxLength={72} value={name} onChange={e=>setName(e.target.value)} required/></label><button className="control justify-self-start" disabled={!name.trim()||name.trim()===account.name}>Save name</button></form></div>;
}