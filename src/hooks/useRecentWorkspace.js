import {useCallback,useEffect,useRef,useState} from 'react';

export default function useRecentWorkspace(data){
 const scope=data?.mode==='disk'?'disk:'+(data.folderKey||'previous-folder'):data?.mode;
 const key=scope?'nexuscore:recent:'+scope:null;
 const cache=useRef(new Map());
 const [snapshot,setSnapshot]=useState(null);
 const read=useCallback(()=>{
  if(!key)return [];
  if(cache.current.has(key))return cache.current.get(key);
  try{const saved=JSON.parse(window.localStorage.getItem(key)||'null');if(Array.isArray(saved))return saved;}
  catch{ /* Recent navigation still works without browser storage. */ }
  return cache.current.get(key)||[];
 },[key]);
 useEffect(()=>{setSnapshot({key,items:read()});},[key,read]);
 const recordRecent=useCallback((type,id)=>{
  if(!key||!id)return;
  const current=read();
  if(current[0]?.type===type&&current[0]?.id===id)return;
  const items=[{type,id},...current.filter(r=>r?.type!==type||r.id!==id)].slice(0,32);
  cache.current.set(key,items);
  try{window.localStorage.setItem(key,JSON.stringify(items));}catch{ /* Session cache stays available. */ }
  setSnapshot({key,items});
 },[key,read]);
 return {recent:snapshot?.key===key?snapshot.items:[],recordRecent};
}