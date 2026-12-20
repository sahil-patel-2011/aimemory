// Optional one-time bootstrap, run explicitly by the owner on the exported laptop project.
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const home=join(homedir(),'.nexuscore'), runtime=join(home,'runtime'), windows=process.platform==='win32';
mkdirSync(home,{recursive:true,mode:0o700});
const interpreter=process.argv[2]||(windows?'python':'python3');
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',shell:false});
run(interpreter,['-m','venv',runtime]);
const python=windows?join(runtime,'Scripts','python.exe'):join(runtime,'bin','python');
run(python,['-m','pip','install','fastmcp==3.4.16','trsdn-obsidian-mcp==0.1.2']);
run(python,['-m','pip','check']);
console.log('NexusCore directory:',home);
console.log('Next: node src/local/run.js → Connectors → MCP setup.');