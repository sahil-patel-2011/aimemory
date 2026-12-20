import { mkdir,lstat,realpath,readFile,open,link,unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { archiveVersion } from '../lib/memoryArchive.js';

async function directory(parent,name){
 if(!name||name==='.'||name==='..'||/[\\/:]/.test(name))throw Error('A project note has a path that cannot be archived safely.');
 const child=join(parent,name);
 await mkdir(child,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e});
 if(!(await lstat(child)).isDirectory()||await realpath(child)!==child)throw Error('The archive folder must not contain links.');
 return child;
}

export async function archiveSnapshot(root,notes){
 for(const {id,bytes,time} of notes){
  const {path}=await archiveVersion(id,bytes,time);
  const parts=path.split('/'),name=parts.pop();let dir=root;
  for(const part of parts)dir=await directory(dir,part);
  const target=join(dir,name);
  const previous=await lstat(target).catch(e=>{if(e.code==='ENOENT')return null;throw e});
  if(previous){
   if(!previous.isFile()||!(await readFile(target)).equals(bytes))throw Error('An existing archive copy does not match its original.');
   continue;
  }
  const temp=join(dir,'.'+randomUUID()+'.tmp');
  const handle=await open(temp,'wx',0o600);
  try{
   try{await handle.writeFile(bytes);await handle.sync()}finally{await handle.close()}
   await link(temp,target);
  }finally{await unlink(temp)}
 }
}