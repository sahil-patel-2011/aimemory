import {isDecision} from '@/lib/projectData';

export const kinds=[
 {id:'note',label:'Notes',color:'hsl(var(--muted-foreground))'},
 {id:'decision',label:'Decisions',color:'hsl(var(--chart-3))'},
 {id:'project',label:'Projects',color:'hsl(var(--primary))'},
 {id:'source',label:'Sources',color:'hsl(var(--chart-2))'},
];
export const kindColor=Object.fromEntries(kinds.map(k=>[k.id,k.color]));
export const kindOf=n=>n.kind==='Project'?'project':n.kind?'source':isDecision(n)?'decision':'note';
export const defaultFilters={note:true,decision:true,project:true,source:false,orphan:true};