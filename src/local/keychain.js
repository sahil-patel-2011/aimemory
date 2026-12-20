// Runs only in the owner's standalone launcher, never in the hosted app.
import { execFile } from 'node:child_process';
import { homedir,platform } from 'node:os';
import { join } from 'node:path';

const python=join(homedir(),'.nexuscore','runtime',...(platform()==='win32'?['Scripts','python.exe']:['bin','python']));
const command=`import sys,json
if sys.platform=='darwin':
 from keyring.backends.macOS import Keyring as Store
elif sys.platform=='win32':
 from keyring.backends.Windows import WinVaultKeyring as Store
elif sys.platform.startswith('linux'):
 from keyring.backends.SecretService import Keyring as Store
else:
 sys.exit(1)
store=Store()
req=json.load(sys.stdin)
service='NexusCore desktop recollection'
name=req['provider']
if req['action']=='write': store.set_password(service,name,req['key'])
elif req['action']=='delete':
 if store.get_password(service,name): store.delete_password(service,name)
elif req['action']=='read': sys.stdout.write(store.get_password(service,name) or '')`;
export default function keychain(provider,action='read',key){
 if(!['openai','anthropic','lm'].includes(provider))throw Error('Choose an available provider.');
 if(action==='write'&&(typeof key!=='string'||key.length<5||key.length>4096||/\s/.test(key)))throw Error('Enter a valid provider key without spaces.');
 return new Promise((resolve,reject)=>{
  const proc=execFile(python,['-I','-c',command],{timeout:30000,maxBuffer:16384,windowsHide:true},(err,value)=>{
   if(err)reject(Error('Unlock the operating system keychain and rerun desktop setup if needed.'));else resolve(value);
  });
  proc.stdin.on('error',()=>reject(Error('The desktop keychain is unavailable.')));
  proc.stdin.end(JSON.stringify({provider,action,key}));
 });
}