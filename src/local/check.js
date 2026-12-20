// Run only on the owner's computer, using a disposable folder, never their real configuration.
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createInterface } from 'node:readline';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { gateway } from '../lib/gateway.js';

async function checkProtocol(command, args) {
 const child=spawn(command,args,{stdio:['pipe','pipe','inherit'],shell:false});
 const done=once(child,'close');
 const timeout=setTimeout(()=>child.kill(),45000);
 const lines=createInterface({input:child.stdout,crlfDelay:Infinity})[Symbol.asyncIterator]();
 const send=message=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...message})+'\n');
 async function call(id,method,params){
  send({id,method,params});
  while(true){
   const next=await lines.next();
   if(next.done)throw Error('Local MCP process stopped before '+method+' completed.');
   const reply=JSON.parse(next.value);
   if(reply.id!==id)continue;
   if(reply.error)throw Error(reply.error.message);
   return reply.result;
  }
 }
 try{
  await call(1,'initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'NexusCore setup',version:'1.0'}});
  send({method:'notifications/initialized'});
  const {tools}=await call(2,'tools/list',{});
  const read=tools.find(tool=>tool.name.endsWith('read_note'));
  if(!read)throw Error('The gateway did not expose read_note.');
  const result=await call(3,'tools/call',{name:read.name,arguments:{path:'Handoff.md'}});
  if(result.isError||!result.content?.some(item=>item.text?.includes('NexusCore desktop check')))throw Error('Could not read the temporary checkpoint through MCP.');
 }finally{
  child.stdin.end();
  const stop=setTimeout(()=>child.kill(),2500);
  await done.finally(()=>{clearTimeout(timeout);clearTimeout(stop)});
 }
}

export default async function check(home){
 const test=await mkdtemp(join(tmpdir(),'nexuscore-'));
 try{
  const path=join(test,'vault');await mkdir(path);
  await writeFile(join(path,'Handoff.md'),'# NexusCore desktop check\n');
  const {json,client}=gateway(home,[{name:'memory',type:'vault',enabled:true,path,write:false}]);
  const config=join(test,'nexus.json');await writeFile(config,json);
  const args=[...client.args];args[1]=config;
  await checkProtocol(client.command,args);
  console.log('MCP setup check passed: the gateway read the temporary Markdown checkpoint.');
 }finally{await rm(test,{recursive:true,force:true})}
}