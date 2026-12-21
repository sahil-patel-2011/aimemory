import {BookOpen,Cable,Cpu,FileText,FolderKanban,History,House,Network,Plug,Settings,Sparkles,Star,Tags} from 'lucide-react';

const item=(label,to,icon,subpaths=[])=>({label,to,icon,subpaths});
export const memoryItems=[
 item('All notes','/memories',FileText,['/memory']),
 item('Starred','/starred',Star),
 item('Tags','/tags',Tags),
 item('Recaps','/recollection',History),
];
export const toolItems=[
 item('AI apps','/providers',Sparkles),
 item('Folders & tools','/connectors',Cable),
 item('MCP setup','/mcp',Plug),
 item('Models & keys','/models',Cpu),
];
export const home=item('Home','/',House,['/activity']);
export const memories=item('Memories','/memories',FileText,['/memory','/starred','/tags','/recollection']);
export const projects=item('Projects','/projects',FolderKanban);
export const graph=item('Graph','/graph',Network);
export const tools=item('Connect AI','/providers',Sparkles,['/connectors','/mcp','/models']);
export const primary=[home,memories,projects,graph,tools];
export const utilities=[item('Guide','/help',BookOpen,['/shortcuts']),item('Settings','/settings',Settings,['/profile'])];
export function atRoute(path,{to,subpaths}){
 return path===to||(to!=='/'&&path.startsWith(to+'/'))||subpaths.some(base=>path===base||path.startsWith(base+'/'));
}