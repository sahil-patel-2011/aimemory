// Runs only in the owner's standalone launcher, never in the hosted app.
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { homedir,platform } from 'node:os';
import { join } from 'node:path';

const python=join(homedir(),'.nexuscore','runtime',...(platform()==='win32'?['Scripts','python.exe']:['bin','python']));
const service='NexusCore desktop recollection';
const names=['lm','openai','anthropic'];
const os=platform();
export const keyringName={darwin:'macOS Keychain',win32:'Windows Credential Manager',linux:'Linux Secret Service'}[os];
const command=`import sys,json
from contextlib import closing
if sys.platform=='darwin':
 from keyring.backends.macOS import Keyring as Store
 store=Store()
elif sys.platform=='win32':
 from keyring.backends.Windows import WinVaultKeyring as Store
 store=Store()
 store.persist='local machine'
elif sys.platform.startswith('linux'):
 import secretstorage
 from keyring.backends.SecretService import Keyring as Store
 with closing(secretstorage.dbus_init()) as bus:
  collection=secretstorage.get_collection_by_alias(bus,'default')
  if collection.collection_path=='/org/freedesktop/secrets/collection/session': sys.exit(1)
  collection_path=collection.collection_path
 store=Store()
 store.preferred_collection=collection_path
else:
 sys.exit(1)
req=json.load(sys.stdin)
service=req['service']
name=req.get('provider')
action=req['action']
if action=='write':
 store.set_password(service,name,req['key'])
 if store.get_password(service,name)!=req['key']: sys.exit(1)
elif action=='delete':
 if store.get_password(service,name) is not None: store.delete_password(service,name)
 if store.get_password(service,name) is not None: sys.exit(1)
elif action=='read':
 sys.stdout.write(store.get_password(service,name) or '')
elif action=='status':
 json.dump({p:bool(store.get_password(service,p)) for p in req['providers']},sys.stdout)
else:
 sys.exit(1)`;

let queue=Promise.resolve();
function run(request){
 if(!keyringName)throw Error('This operating system has no supported NexusCore keyring.');
 const task=queue.then(()=>new Promise((resolve,reject)=>{
  const proc=execFile(python,['-I','-c',command],{timeout:30000,maxBuffer:16384,windowsHide:true},(err,value)=>{
   if(!err)return resolve(value);
   if(err.code==='ENOENT')return reject(Error('The keyring helper is missing. Run the local keyring setup first.'));
   reject(Error(os==='linux'?'Unlock the persistent default keyring in your Linux desktop session and make sure Secret Service is running.':'Unlock '+keyringName+' and approve the access prompt if shown. If access still fails, rerun the local keyring setup.'));
  });
  proc.stdin.on('error',()=>{}); // The process callback reports failures with a safe message.
  proc.stdin.end(JSON.stringify({service,...request}));
 }));
 queue=task.catch(()=>{});
 return task;
}
export default function keychain(provider,action='read',key){
 if(!names.includes(provider)||!['read','write','delete'].includes(action))throw Error('Choose an available provider and keyring operation.');
 if(action==='write'&&(typeof key!=='string'||key.length<5||key.length>4096||/\s/.test(key)))throw Error('Enter a valid provider key without spaces.');
 return run({provider,action,key});
}
export async function keyringStatus(){return JSON.parse(await run({action:'status',providers:names}));}
export async function checkKeyring(){
 const target={service:'NexusCore keyring check '+randomUUID(),provider:'probe'};
 const key=randomUUID();
 try{
  await run({...target,action:'write',key});
  if(await run({...target,action:'read'})!==key)throw Error('The OS keyring could not retrieve the test entry from a fresh process.');
 }finally{await run({...target,action:'delete'});}
 return keyringName;
}