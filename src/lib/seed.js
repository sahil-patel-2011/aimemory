// The tutorial vault is a self-contained set of editable Markdown examples.
const sets = [
 ['NexusCore','Local-first architecture','Vault layout','Agent handoff protocol','Shared context','Desktop setup','Workspace index','MCP routing','Privacy boundaries','Data portability','Sync strategy','Connector registry','Release checklist','Read-only mode','Conflict handling','Offline startup','Backup plan','Import workflow','Vault migration','Access policy','First run','Local search'],
 ['Design system','Typography scale','Button anatomy','Icon sizing','Dark mode tokens','Focus states','Color and contrast','Page hierarchy','Spacing scale','Motion guidelines','Navigation patterns','Grid rhythm','Component states','Form labels','Empty states','Keyboard review'],
 ['Research','Agent memory patterns','Embeddings vs keywords','Graph traversal','Linked data','Local embeddings','Usage limits','Retrieval quality','AI desktop clients','Source citations','Markdown tools','Prompt patterns','Tool discovery','Research backlog','Vault benchmarks'],
 ['Development','API integration notes','Testing strategy','File adapters','Agent tooling','Branch workflow','Documentation','Code review','Version control','Unit tests','Local builds','Search index','Validation rules','Error handling','Performance budget','Caching','CLI commands','Path safety','Integration tests'],
 ['Sessions','Claude Code handoff','Weekly planning','Sprint review','Prototyping notes','Morning check-in','Next session','Ideas inbox','Client comparison','Deployment notes','Planning backlog','Product feedback','Desktop trial','Changelog'],
 ['Preferences','My coding preferences','Writing style','Decision log','Work routines','Project naming','Daily review','Personal goals','Knowledge capture','Editor shortcuts','Working hours','Style guide'],
];
export const tones=['Projects','Design','Research','Development','Sessions','Personal'];
export const color=i=>`hsl(var(--chart-${[1,2,3,4,5,1][i] || 1}))`;
export const clients=['Claude Desktop','ChatGPT','Claude Code','Codex','Grok'];
const featured=['Local-first architecture','Claude Code handoff','Design system','Agent memory patterns','API integration notes','My coding preferences'];
const intro=['Use a folder of plain Markdown files as the source of truth. Rebuild the search index from disk, and leave sync off until the owner chooses to enable it.','## Checkpoint\n\nThe vault editor and link graph share a single note model. Next, open a temporary vault and check that edits from a second desktop app appear after refreshing.','## Principles\n\nKeep frequent actions instant. Use a single accent for the primary action and reserve category colors for memory types.','A useful checkpoint names the goal, decisions, open questions and the next action. Include source links so a new agent can verify each claim.','Use the filesystem adapter for durable Markdown. An unavailable connector should not prevent the user from searching their own notes.','Prefer small functions, clear names and explicit data boundaries. Keep the model separate from the UI.'];
export function starter(now) {
 return sets.flatMap((group,c)=>group.map((title,i)=>{
  const j=featured.indexOf(title), key=group[0];
  const related=i===0 ? [sets[(c+1)%6][0],sets[0][0],group[2],group[4]] : [group[i%3===0?1:0],group[(i+1)%group.length],...(i%2===0?[group[Math.floor(i/2)]]:[]),...(i%5===1?[sets[(c+1)%6][i%9]]:[])];
  const links=[...new Set(related.filter(x=>x!==title))].map(x=>`[[${x}]]`).join(' · ');
  const body=`# ${title}\n\n${intro[j] || `## ${key} notes\n\n- What does ${title.toLowerCase()} change for this project?\n- Record a decision and link the supporting evidence here.\n- Leave one next step for the next session.`}\n\nRelated: ${links}\n\n#${tones[c].toLowerCase()}`;
  return {id:`${title}.md`,title,body,group:c,source:j<0?'Manual':[0,2,1,4,3,0].map(k=>clients[k])[j],time:now-60000*([3,18,56,120,245,1480][j]||1600+(i*6+c)*350),star:[0,2].includes(j),sample:true};
 })).sort((a,b)=>b.time-a.time);
}