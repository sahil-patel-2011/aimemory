import {Activity,BookOpen,Cable,Cpu,FolderKanban,History,LayoutGrid,Layers3,Network,Plug,Settings,Sparkles,Star,Tags} from 'lucide-react';

const item=(label,to,icon,subpaths=[])=>({label,to,icon,subpaths});
export const projects=item('Projects','/projects',FolderKanban);
export const memories=item('All memories','/memories',Layers3,['/memory']);
export const graph=item('Memory graph','/graph',Network);
export const tools=item('Tool connections','/connectors',Cable);
export const memoryItems=[memories,item('Starred','/starred',Star),item('Tags','/tags',Tags),item('Recollection','/recollection',History)];
export const toolItems=[tools,item('Shared MCP setup','/mcp',Plug),item('AI apps','/providers',Sparkles),item('Models & API keys','/models',Cpu)];
export const groups=[
 {title:'Workspace',items:[item('Overview','/',LayoutGrid),projects,graph,item('Activity','/activity',Activity)]},
 {title:'Memory',items:memoryItems},
 {title:'AI tools',items:toolItems},
];
export const utilities=[item('Settings','/settings',Settings,['/profile']),item('Help & Docs','/help',BookOpen,['/shortcuts'])];
export function atRoute(path,{to,subpaths}){
 return path===to||(to!=='/'&&path.startsWith(to+'/'))||subpaths.some(base=>path===base||path.startsWith(base+'/'));
}