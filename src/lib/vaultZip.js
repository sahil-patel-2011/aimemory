import { browserArchive,toMarkdown } from '@/lib/vault';

const enc=new TextEncoder();
const maxBytes=1024*1024*1024;
const table=Uint32Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?(i>>>1)^0xedb88320:i>>>1;return i});
async function checksum(blob){
 const reader=blob.stream().getReader();let crc=0xffffffff;
 try{for(;;){const {done,value}=await reader.read();if(done)break;for(const b of value)crc=(crc>>>8)^table[(crc^b)&255];}}
 finally{reader.releaseLock()}
 return (crc^0xffffffff)>>>0;
}
function header(size,magic){const d=new DataView(new ArrayBuffer(size));d.setUint32(0,magic,true);return d;}
function timestamps(d,offset,time){
 const t=new Date(time||Date.now()),year=Math.min(2107,Math.max(1980,t.getFullYear()));
 d.setUint16(offset,(t.getHours()<<11)|(t.getMinutes()<<5)|(t.getSeconds()>>1),true);
 d.setUint16(offset+2,((year-1980)<<9)|((t.getMonth()+1)<<5)|t.getDate(),true);
}
async function* diskEntries(dir,prefix='',depth=0){
 if(depth>64)throw Error('The vault has too many nested folders.');
 for await(const h of dir.values()){
  if(h.kind==='directory'){yield [prefix+h.name+'/',null,0];yield* diskEntries(h,prefix+h.name+'/',depth+1);}
  else{const file=await h.getFile();yield [prefix+h.name,file,file.lastModified];}
 }
}
async function* browserEntries(notes,includeArchive){
 for(const n of notes)yield [n.id,new Blob([toMarkdown(n)]),n.time];
 if(includeArchive)yield* browserArchive();
}
export async function vaultZip(folder,notes,onProgress,includeArchive=false){
 const entries=folder?diskEntries(folder):browserEntries(notes,includeArchive);
 const parts=[],central=[];let offset=0,indexBytes=0,count=0;
 for await(const [path,file,time] of entries){
  const name=enc.encode(path),size=file?.size||0,dir=!file;
  if(!path||path.startsWith('/')||/[\\:]/.test(path)||[...path].some(c=>c.charCodeAt(0)<32)||path.replace(/\/$/,'').split('/').some(p=>!p||p==='.'||p==='..'))throw Error('A filename is not safe to export as a ZIP entry: '+path);
  if(name.length>4096||count>=15000||offset+size+indexBytes+name.length*2+100>maxBytes)throw Error('ZIP export supports up to 1 GB and 15,000 entries. Copy larger vaults using your file manager.');
  const crc=file?await checksum(file):0,h=header(30,0x04034b50),c=header(46,0x02014b50);
  h.setUint16(4,20,true);h.setUint16(6,0x800,true);timestamps(h,10,time);h.setUint32(14,crc,true);h.setUint32(18,size,true);h.setUint32(22,size,true);h.setUint16(26,name.length,true);
  c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);timestamps(c,12,time);c.setUint32(16,crc,true);c.setUint32(20,size,true);c.setUint32(24,size,true);c.setUint16(28,name.length,true);c.setUint32(38,dir?16:0,true);c.setUint32(42,offset,true);
  parts.push(h.buffer,name);if(file)parts.push(file);central.push(c.buffer,name);
  offset+=30+name.length+size;indexBytes+=46+name.length;count++;if(count===1||count%10===0)onProgress(count);
 }
 const end=header(22,0x06054b50);end.setUint16(8,count,true);end.setUint16(10,count,true);end.setUint32(12,indexBytes,true);end.setUint32(16,offset,true);
 return new Blob([...parts,...central,end.buffer],{type:'application/zip'});
}