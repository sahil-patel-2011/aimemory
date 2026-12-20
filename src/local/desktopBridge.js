import {randomUUID} from 'node:crypto';
import {Buffer} from 'node:buffer';
import keychain from './keychain.js';
import {listModels} from './models.js';
import {manage} from './schedule.js';

// A fresh launcher capability is served in the local document only, never in a URL or saved in the vault.
export const capability=randomUUID();
async function execute(action,input){
 if(['schedule','jobs','run','remove'].includes(action))return manage(action,input);
 if(action==='models')return listModels();
 if(action==='keys'){
  const entries=await Promise.all(['lm','openai','anthropic'].map(async name=>[name,Boolean(await keychain(name))]));
  return Object.fromEntries(entries);
 }
 if(action==='setKey'||action==='forgetKey'){
  await keychain(input.provider,action==='setKey'?'write':'delete',input.key);
  return {saved:action==='setKey'};
 }
 throw Error('Unsupported desktop operation.');
}
export default async function desktopBridge(req,res,origin){
 const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-nexus-desktop']!==capability||req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']!=='same-origin')return reply(403,{error:'Use the local desktop window.'});
 try{
  const parts=[];let size=0;
  for await(const part of req){size+=part.length;if(size>16384)return reply(413,{error:'Settings are too large.'});parts.push(part)}
  const {action,input}=JSON.parse(Buffer.concat(parts).toString('utf8'));
  const result=await execute(action,input||{});reply(200,{result});
 }catch(err){reply(400,{error:err instanceof SyntaxError?'Invalid request.':err.code?'Could not open the project on disk. Check the source path and project.':err.message.slice(0,250)})}
}