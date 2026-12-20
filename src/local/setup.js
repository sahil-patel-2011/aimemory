// Optional one-time bootstrap, run explicitly by the owner on the exported laptop project.
import { argv, platform, exit } from 'node:process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import check from './check.js';
import designSkill from './designSkill.js';
import {checkKeyring} from './keychain.js';
const home=join(homedir(),'.nexuscore'), runtime=join(home,'runtime'), windows=platform==='win32';
mkdirSync(home,{recursive:true,mode:0o700});
const interpreter=argv.slice(2).find(arg=>!arg.startsWith('--'))||(windows?'python':'python3');
const run=(cmd,args)=>execFileSync(cmd,args,{stdio:'inherit',shell:false});
run(interpreter,['-m','venv',runtime]);
const python=windows?join(runtime,'Scripts','python.exe'):join(runtime,'bin','python');
const keyringOnly=argv.includes('--keyring-only');
run(python,['-m','pip','install','keyring==25.6.0',...(keyringOnly?[]:['fastmcp==3.4.16','trsdn-obsidian-mcp==0.1.2'])]);
run(python,['-m','pip','check']);
try{console.log('Keyring check passed: saved, reread and removed a temporary entry in '+await checkKeyring()+'.');}
catch(e){console.error('Keyring check did not pass. '+e.message);if(keyringOnly)exit(1);}
if(keyringOnly){console.log('Next: launch NexusCore and open Models & API keys.');exit(0);}
await check(home);
if(argv.includes('--design-skill'))await designSkill();
console.log('NexusCore directory:',home);
console.log('Next: node src/local/run.js → Connectors → MCP setup.');