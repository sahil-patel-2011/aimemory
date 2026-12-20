import {useLayoutEffect,useRef} from 'react';
import {ArrowUpRight,UserRound} from 'lucide-react';
import {Image} from '@/components/ui/image';
import {useHub,when,attempt} from '@/lib/context';
import {version} from '@/lib/vault';
import {walk} from '@/hooks/useFlyouts';
const help=[['Documentation','help.docs'],['Keyboard shortcuts','help.shortcuts'],['MCP changelog','help.changelog',true],['MCP support','help.support',true]];
export default function TopMenu({menu,close,action}){
 const {feed,account,logout,read,now}=useHub(), ref=useRef(null);
 useLayoutEffect(()=>{
  const node=ref.current,trigger=menu.trigger;
  function placePop(){const main=node.parentElement.getBoundingClientRect(),t=trigger.getBoundingClientRect();node.style.left=Math.round(Math.max(8,Math.min(t.right-main.left-node.offsetWidth,main.width-node.offsetWidth-8)))+'px';node.style.top=Math.round(t.bottom-main.top+8)+'px'}
  placePop();node.querySelector('.as1-pop-row')?.focus();
  const onDown=e=>{if(!node.contains(e.target)&&!trigger.contains(e.target))close()};
  const ro=new ResizeObserver(placePop);ro.observe(node.parentElement);document.addEventListener('pointerdown',onDown);
  return ()=>{ro.disconnect();document.removeEventListener('pointerdown',onDown)};
 },[menu]);
 function select(intent,id){close();action(intent,id)}
 const items=menu.kind==='help'?help:[['Profile','account.profile'],['Preferences','account.preferences'],...(logout?[['Sign out','account.signout']]:[])];
 return <div role="menu" ref={ref} id={menu.kind} className={'as1-pop '+(menu.kind==='notes'?'as1-pop-notes':'')} onKeyDown={e=>{if(['Escape','Tab'].includes(e.key)){close();menu.trigger.focus()}else walk(e,ref.current)}}>
 {menu.kind==='notes'?<>
   <div className="flex justify-between items-center px-2 py-1.5 border-b mb-1">Notifications<button className="as1-note-clear sub" onClick={()=>attempt(()=>read())}>Mark all as read</button></div>
   <div className="as1-note-list">{feed.slice(0,6).map(e=><button key={e.id} data-unread={e.read?undefined:'true'} className="as1-pop-row as1-note" role="menuitem" onClick={()=>select('notifications.open',e.id)}><i/><span className="truncate grow">{e.text}</span><small className="shrink-0">{when(e.time,now)}</small></button>)}</div>
   <p className="as1-note-empty">You’re all caught up</p><button className="as1-pop-row" role="menuitem" onClick={()=>select('notifications.all')}>View all activity</button>
 </>:<>
   {menu.kind==='account'&&<div className="flex items-center gap-3 px-2 py-3 mb-1 border-b">{account.photo?<Image className="size-8 rounded-full" src={account.photo} alt=""/>:<UserRound size={19}/>}<div className="truncate">{account.name}<div className="sub truncate">{account.email}</div></div></div>}
   {items.map(([label,intent,out])=><button role="menuitem" key={intent} className="as1-pop-row" onClick={()=>select(intent)}>{label}{out&&<ArrowUpRight size={14} className="ml-auto"/>}</button>)}
   <small className="sub border-t block p-2">NexusCore {version}</small>
 </>}
 </div>;
}