// Export-only local launcher: build in memory, then serve the generated assets only.
import { chdir } from 'node:process';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { resolve,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const root=fileURLToPath(new URL('./',import.meta.url));
const src=resolve(root,'..'), project=resolve(src,'..');
chdir(project);
const bundle=await build({configFile:false,root,publicDir:false,plugins:[react()],resolve:{alias:{'@':src}},
 css:{postcss:project},define:{'import.meta.env.NEXUS_HOME':JSON.stringify(resolve(homedir(),'.nexuscore'))},
 build:{write:false,emptyOutDir:false,sourcemap:false}});
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
const files=new Map([bundle].flat().flatMap(output=>output.output).map(item=>['/'+item.fileName,item.type==='chunk'?item.code:item.source]));
const addr='127.0.0.1',port=43827;
const server=createServer((req,res)=>{
 const url=req.url==='/'?'/index.html':req.url;
 if(req.headers.host!==`${addr}:${port}`||req.method!=='GET'||!files.has(url)||!types[extname(url)]){res.writeHead(404);res.end();return}
 res.writeHead(200,{
  'Content-Security-Policy':"default-src 'self'; connect-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
  'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Cache-Control':'no-store','Content-Type':types[extname(url)]
 });res.end(files.get(url));
});
server.listen(port,addr,()=>console.log(`NexusCore: http://${addr}:${port}/  ·  Ctrl+C to stop`));