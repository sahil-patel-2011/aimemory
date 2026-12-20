// Shared Markdown contract for the browser, the exported desktop worker and MCP readers.
export const defaults=`Load the full project context before starting. Read the project brief and every project memory, including decisions and relevant handoffs. Report missing context rather than guessing.
Write with maximum detail. Preserve dates, names, evidence, exact changes, constraints, risks, unresolved questions and concrete next steps.
Log every decision. Record what was decided, why, alternatives considered, trade-offs, who decided, when, and the outcome. Separate proposals from confirmed decisions and mark unknowns explicitly.
Keep notes organized with project tags and [[source links]]. Do not invent facts or include secrets.`;
export const projectPrefix='Project - ';
export const projectTag=slug=>'#project/'+slug;
export const projectFile=slug=>projectPrefix+slug+'.md';
export const slugify=name=>name.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48);
export const memberTags=body=>[...new Set([...body.matchAll(/(?:^|\s)#project\/([a-z0-9-]+)(?=\s|$)/gi)].map(m=>m[1].toLowerCase()))];
export const belongs=(note,slug)=>memberTags(note.body).includes(slug);
export const isRecap=note=>/(?:^|\s)#recollection(?=\s|$)/i.test(note.body);
export const isDecision=note=>!isRecap(note)&&/(?:^|\s)#decision(?=\s|$)/i.test(note.body);
export function membership(body,slug,add){
 if(!/^[a-z0-9-]{1,48}$/.test(slug))throw Error('Invalid project tag.');
 if(add===memberTags(body).includes(slug))return body;
 if(add)return body+'\n\n'+projectTag(slug);
 return body.replace(new RegExp(`(^|\\s)#project/${slug}(?=\\s|$)`,'gi'),'$1').trimEnd();
}
export function projectDocument(p){
 const id=projectFile(p.slug);
 const refs=p.links.map(link=>`- ${link.label.replace(/[\r\n]/g,' ')} <!-- ref:${link.key} -->`).join('\n');
 const body=`<!-- nexus-project:${p.slug}:${p.key} -->\n# ${p.name}\n\n${p.description}\n\n## Project connections\n${refs}\n\n## Memory rules\n${p.rules}\n\n<!-- end-rules -->\nFind this project's memories by searching for ${projectTag(p.slug)}.`;
 return {id,title:id.slice(0,-3),source:'Manual',body,group:0,star:false};
}
export function parseProject(note){
 const match=note.body.match(/^<!-- nexus-project:([a-z0-9-]{1,48}):([a-zA-Z0-9-]{1,64}) -->\r?\n# ([^\r\n]+)/);
 if(!match||note.id!==projectFile(match[1]))return null;
 const text=note.body.replaceAll('\r\n','\n'),desc=text.indexOf('\n\n## Project connections\n'),rules=text.indexOf('\n\n## Memory rules\n'),end=text.lastIndexOf('\n\n<!-- end-rules -->');
 if(desc<0||rules<desc||end<rules)return null;
 const links=[...text.slice(desc,rules).matchAll(/^- (.*?) <!-- ref:([a-z0-9-]+:[\w-]+) -->$/gm)].map(m=>({label:m[1],key:m[2]}));
 return {slug:match[1],key:match[2],name:match[3],description:text.slice(text.indexOf('\n# ')+3+match[3].length,desc).trim(),rules:text.slice(rules+'\n\n## Memory rules\n'.length,end).trim(),links,note};
}
export function projectIndex(all){
 const projects=[], notes=[];
 for(const note of all){const p=note.id.startsWith(projectPrefix)&&parseProject(note);if(p)projects.push(p);else notes.push(note)}
 const bySlug=new Map(projects.map(p=>[p.slug,p]));
 for(const p of projects)p.members=[];
 for(const note of notes)for(const slug of memberTags(note.body))bySlug.get(slug)?.members.push(note);
 return {projects,notes,allNotes:all};
}
export function contextRules(project){return project?`Project: ${project.name}. Read ${project.note.id} and every note tagged ${projectTag(project.slug)}. Do not expand to other projects.\n${project.rules}`:defaults}