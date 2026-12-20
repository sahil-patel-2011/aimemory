// Optional, project-scoped install for the user's exported working tree. Only copy the pinned Markdown skill and MIT notice.
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const project=fileURLToPath(new URL('../../',import.meta.url));
const source='https://raw.githubusercontent.com/emilkowalski/skills/82d613b20ae1ef6e8c1951232d8f8edabf784f95/';
async function download(name){
 const response=await fetch(source+name,{redirect:'error',signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error(`Could not retrieve ${name}: ${response.status}`);
 return response.text();
}
export default async function designSkill(){
 const [skill,license]=await Promise.all([download('skills/emil-design-eng/SKILL.md'),download('LICENSE')]);
 if(!skill.startsWith('---\nname: emil-design-eng\n')||!license.startsWith('MIT License'))throw Error('Unexpected skill format.');
 for(const target of ['.agents','.claude']){
  const dir=join(project,target,'skills','emil-design-eng');
  if(existsSync(dir)){console.log(`Leaving existing ${dir} unchanged.`);continue}
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'LICENSE'),license,{flag:'wx'});
  await writeFile(join(dir,'SKILL.md'),skill,{flag:'wx'});
  console.log('Installed emil-design-eng in',dir);
 }
}