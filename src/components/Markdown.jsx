import ReactMarkdown from 'react-markdown';
import { Link } from '@tanstack/react-router';
import { noteRoute,useHub } from '@/lib/context';
export default function Markdown({body}){
 const {notes}=useHub();
 const content=body.replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g,(_,s,alias)=>`[${alias||s}](#note-${encodeURIComponent(s.trim().replace(/\.md$/i,''))})`);
 return <article className="markdown"><ReactMarkdown skipHtml components={{img:({alt})=><span>{alt||'Image omitted for privacy'}</span>,a:({href,children})=>{
   if(href?.startsWith('#note-')){
    const key=href.slice(6).toLowerCase();const matches=notes.filter(n=>[n.title,n.id.slice(0,-3)].some(t=>encodeURIComponent(t).toLowerCase()===key));
    if(matches.length===1)return <Link {...noteRoute(matches[0])}>{children}</Link>;
    return <span className="text-muted-foreground" title={matches.length?'Ambiguous link':'Missing note'}>[[{children}]]</span>;
   }
   if(/^https?:\/\//i.test(href))return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
   return <span>{children}</span>;
 }}}>{content}</ReactMarkdown></article>;
}