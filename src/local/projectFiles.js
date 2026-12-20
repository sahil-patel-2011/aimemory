import { readFile,realpath,readdir,lstat,writeFile } from 'node:fs/promises';
import { join,isAbsolute,resolve,parse } from 'node:path';
import { homedir } from 'node:os';
import { belongs,parseProject,projectFile,isRecap } from '../lib/projectData.js';
import { recollection,localDigest } from '../lib/recollection.js';
import { summarize } from './models.js';
import { archiveSnapshot } from './memoryArchive.js';

export const home=join(homedir(),'.nexuscore');
export async function approvedVault(input){
 const config=await readFile(join(home,'nexus.json'),'utf8').then(JSON.parse).catch(()=>null);
 const src=config?.mcpServers?.[input.source],path=src?.env?.OBSIDIAN_VAULT_PATH;
 if(!path||path!==input.path||!isAbsolute(path)||!/^obsidian-mcp(?:\.exe)?$/i.test(src.command?.split(/[\\/]/).pop()))throw Error('Save the enabled Markdown source to the desktop gateway configuration first.');
 const root=await realpath(path);
 if([parse(root).root,homedir(),home].includes(root)||resolve(path)!==root)throw Error('Choose the real path of a dedicated project vault.');
 const id=projectFile(input.slug),target=join(root,id);
 if((await lstat(target)).isSymbolicLink()||(await realpath(target))!==target)throw Error('Use a normal project file in the selected vault.');
 const [bytes,info]=await Promise.all([readFile(target),lstat(target)]);
 const p=parseProject({id,body:new TextDecoder('utf-8',{fatal:true}).decode(bytes)});
 if(!p||p.key!==input.key)throw Error('Project and connector do not match. Select the same folder in Settings and Connectors.');
 return {root,p,brief:{id,bytes,time:info.mtimeMs}};
}
async function loadNotes(root,p){
 const notes=[];let bytes=0,count=0;
 async function visit(dir,prefix=''){
  for(const entry of await readdir(dir,{withFileTypes:true})){
   if(entry.name.startsWith('.')||entry.name==='node_modules'||entry.isSymbolicLink()||(!prefix&&entry.isDirectory()&&entry.name==='NexusCore Attachments'))continue;
   const file=join(dir,entry.name),id=prefix+entry.name;
   if(entry.isDirectory()){if(await realpath(file)===file)await visit(file,id+'/');continue}
   if(!entry.isFile()||!entry.name.toLowerCase().endsWith('.md'))continue;
   const info=await lstat(file);
   if(!info.isFile()||info.nlink!==1||await realpath(file)!==file)continue;
   if(info.size>2097152||(bytes+=info.size)>67108864||++count>5000)throw Error('Vault exceeds the desktop reading limits. Use a smaller project folder.');
   const bytes=await readFile(file),body=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
   if(body.startsWith('<!-- nexus-project:')||!belongs({body},p.slug)||isRecap({body}))continue;
   notes.push({body,bytes,id,time:info.mtimeMs});
  }
 }
 await visit(root);return notes.sort((a,b)=>b.time-a.time);
}
export async function createRecap(job){
 const {root,p,brief}=await approvedVault(job),notes=await loadNotes(root,p);
 if((await realpath(root))!==root)throw Error('The source path changed. Nothing was archived.');
 await archiveSnapshot(root,[brief,...notes]);
 if(!notes.length)throw Error('Project brief archived. Link tagged memories before generating a recap.');
 const time=Date.now(),since=job.lastSuccess||time-(job.cadence==='weekly'?7:1)*86400000;
 let note;
 try{
  const summary=job.engine==='digest'?localDigest(notes,since):await summarize(job,p,notes,since);
  note=recollection(p,notes,summary,time,job.engine);
 }catch(e){throw Error('Originals archived. No recap was saved. '+e.message)}
 if((await realpath(root))!==root)throw Error('The source path changed. No file was saved.');
 await writeFile(join(root,note.id),note.body,{flag:'wx',mode:0o600});
 return {file:note.id,time};
}