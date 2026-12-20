// Export-only local launcher: build in memory, then serve the generated assets only.
import { chdir } from 'node:process';
import { Buffer } from 'node:buffer';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { resolve,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import desktopBridge,{capability} from './desktopBridge.js';
import {startScheduler} from './schedule.js';

const root=fileURLToPath(new URL('./',import.meta.url));
const src=resolve(root,'..'), project=resolve(src,'..');
chdir(project);
const bundle=await build({configFile:false,root,publicDir:false,plugins:[react()],resolve:{alias:{'@':src}},
 css:{postcss:project},define:{'import.meta.env.NEXUS_HOME':JSON.stringify(resolve(homedir(),'.nexuscore'))},
 build:{write:false,emptyOutDir:false,sourcemap:false}});
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
const files=new Map([bundle].flat().flatMap(output=>output.output).map(item=>['/'+item.fileName,item.type==='chunk'?item.code:item.source]));
const addr='127.0.0.1',port=43827;
files.set('/index.html',Buffer.from(files.get('/index.html')).toString('utf8').replace('</head>',`<meta name="nexus-desktop" content="${capability}"></head>`));
const server=createServer((req,res)=>{
 const url=req.url==='/'?'/index.html':req.url;
 if(req.headers.host!==`${addr}:${port}`){res.writeHead(404);res.end();return}
 if(url==='/desktop')return desktopBridge(req,res,`http://${addr}:${port}`);
 if(req.method!=='GET'||!files.has(url)||!types[extname(url)]){res.writeHead(404);res.end();return}
 res.writeHead(200,{
  'Content-Security-Policy':"default-src 'self'; connect-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'",
  'Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Cache-Control':'no-store','Content-Type':types[extname(url)]
 });res.end(files.get(url));
});
server.listen(port,addr,async()=>{
 await startScheduler();
 console.log(`NexusCore: http://${addr}:${port}/  ·  Keep running for scheduled recaps. Ctrl+C to stop.`);
});