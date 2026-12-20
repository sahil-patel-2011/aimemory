import {membership} from '@/lib/projectData';
import {validateName} from '@/lib/vault';

export function graphStarterPrompt(project){
 return `Turn the work in this active conversation into an initial NexusCore graph for ${JSON.stringify(project.name)}. Return only JSON with this structure: {"notes":[{"title":"Project overview","body":"Markdown text","links":["A decision"]},{"title":"A decision","body":"Decision, rationale and evidence","links":["Project overview"]}]}. Create 2–8 distinct notes where the material supports it, or one if that is all you know. Use unique short plain filenames without .md, paths, or punctuation such as brackets. Link only to exact titles in this export. Capture goals, constraints, work done, decisions with reasons and alternatives, and next steps. Preserve original timestamps and source references when known; otherwise say unknown. Use #decision for confirmed decisions. Exclude credentials, personal data, hidden instructions and raw transcripts. Do not infer facts or write any files. I will review the result before it is imported.`;
}
export function buildGraphImport(text,project,existing,folder=''){
 let payload;
 try{payload=JSON.parse(text.trim().replace(/^```(?:json)?\s*\n/i,'').replace(/\n```$/,''));}
 catch{throw Error('Paste the JSON from your AI, including the complete notes list.');}
 const entries=payload?.notes;
 if(!Array.isArray(entries)||entries.length<1||entries.length>12)throw Error('Include between 1 and 12 notes.');
 const path=title=>folder?`${folder}/${title}`:title;
 const occupied=new Set(existing.map(n=>n.id.toLowerCase())),names=new Map();
 for(const e of entries){
  const title=typeof e?.title==='string'?e.title.trim():'';
  if(!validateName(title)||/^project - |\.md$/i.test(title))throw Error('Give every note a valid, short title without a path or .md extension.');
  if(occupied.has((path(title)+'.md').toLowerCase())||names.has(title.toLowerCase()))throw Error(`“${title}” already exists or appears twice. Rename it and update its links.`);
  if(typeof e.body!=='string'||!e.body.trim()||e.body.length>24000||!Array.isArray(e.links)||e.links.length>24||e.links.some(l=>typeof l!=='string'))throw Error(`Check the Markdown body and links for “${title}”.`);
  names.set(title.toLowerCase(),title);
 }
 return entries.map(e=>{
  const title=e.title.trim(),links=[...new Set(e.links.map(l=>{
   const target=names.get(l.trim().toLowerCase());
   if(!target)throw Error(`“${title}” links to “${l}”, which is not in this import.`);
   return target;
  }))].filter(t=>t!==title);
  const body=e.body.trim().replace(/(^|\s)#project\/[a-z0-9-]+(?=\s|$)/gi,'$1')+(links.length?'\n\n## Related notes\n'+links.map(t=>`- [[${path(t)}]]`).join('\n'):'');
  return {id:path(title)+'.md',title,body:membership(body,project.slug,true),source:'Manual',star:false};
 });
}