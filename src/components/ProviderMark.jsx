import { Image } from '@/components/ui/image';
import { FileText, Cpu } from 'lucide-react';
// Provider wordmarks adapted from Lobe Icons (MIT), embedded for use without network access.
const stamps={
 'Claude Desktop':Array.from({length:13},(_,i)=>`<path d="M11 12 10 ${i%3?1:3}Q11 -1 12.5 1L13 12Z" transform="rotate(${i*27.69} 12 12)" fill="#e9825f"/>`).join('')+'<circle cx="12" cy="12" r="3" fill="#e9825f"/>',
 'Claude Code':'<path fill-rule="evenodd" d="M21 11h3v3h-3v3h-1.5v3H18v-3h-1.5v3H15v-3H9v3H7.5v-3H6v3H4.5v-3H3v-3H0v-3h3V5h18zM6 11h1.5V8H6zm10.5 0H18V8h-1.5z" fill="#e98761"/>',
 ChatGPT:Array.from({length:6},(_,i)=>`<path d="M8.05 12.65V5.78a.7.7 0 0 1 .38-.65l4.86-2.8a5.34 5.34 0 0 1 7.92 5.65" transform="rotate(${i*60} 12 12)" fill="none" stroke="#f9f9fa" stroke-width="1.62" stroke-linejoin="round"/>`).join(''),
 Grok:'<path fill="#f9f9fa" d="M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815"/>',
 Codex:'<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#bdb4ff"/><stop offset="1" stop-color="#4a65ff"/></linearGradient></defs><path fill="url(#c)" d="M4 6Q6 0 13 2Q21 1 22 9Q26 16 19 19Q16 25 9 22Q2 22 2 15Q-1 9 4 6Z"/><path d="M7 9l2 3-2 3m5 0h5" fill="none" stroke="white" stroke-width="1.8" stroke-linecap="round"/>'
};
export default function ProviderMark({app,small}) {
 if(app==='LM Studio')return <Cpu size={small?16:24} className="text-primary"/>;
 if(!Object.hasOwn(stamps,app))return <FileText size={16}/>;
 const data=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${stamps[app]}</svg>`;
 return <Image fittingType="fit" alt="" className={small?'size-4 shrink-0':'size-6 shrink-0'} src={'data:image/svg+xml,'+encodeURIComponent(data)}/>;
}