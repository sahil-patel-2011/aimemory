import { memberTags, parseProject } from './projectData.js';

export const historyFolder='.nexuscore-history';
export const isProjectMemory=note=>!!note&&(memberTags(note.body).length>0||!!parseProject(note));

export async function archiveVersion(id,raw,time){
 const bytes=typeof raw==='string'?new TextEncoder().encode(raw):raw;
 const hash=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 const stamp=new Date(time).toISOString().replace(/[:.]/g,'-');
 return {path:`${historyFolder}/${id}/${stamp}-${hash}.md`,raw,time};
}

export function changedVersions(before,after){
 if(!isProjectMemory(before)&&!isProjectMemory(after))return [];
 if(before&&after&&before.raw===after.raw)return [];
 return [before,after].filter(Boolean);
}