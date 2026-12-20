import {Copy} from 'lucide-react';
import {copy} from '@/lib/context';
export default function CodeBlock({text,label='Copy'}){
 return <div className="code-box flex gap-3 justify-between items-start min-w-0"><pre className="min-w-0 whitespace-pre-wrap break-words">{text}</pre><button className="quiet shrink-0 font-body" onClick={()=>copy(text)} aria-label={label}><Copy size={15}/>{label}</button></div>;
}