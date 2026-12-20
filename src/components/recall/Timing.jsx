import {weekdays,nextTime} from '@/lib/recollection';
import {dateText,useHub} from '@/lib/context';
export default function Timing({spec,patch}){
 const {now}=useHub(),next=nextTime(spec,now);
 return <div className="grid gap-3">
  <div className="flex items-end gap-3 flex-wrap">
   <label className="label flex-1 min-w-36">Frequency<select className="field" value={spec.cadence} onChange={e=>patch({cadence:e.target.value})}>
    <option value="manual">Manual</option><option value="once">Once</option><option value="daily">Daily</option><option value="weekly">Weekly</option>
   </select></label>
   {spec.cadence==='weekly'&&<label className="label flex-1 min-w-36">Day<select className="field" value={spec.day} onChange={e=>patch({day:Number(e.target.value)})}>{weekdays.map((day,i)=><option key={day} value={i}>{day}</option>)}</select></label>}
   {spec.cadence==='once'&&<label className="label flex-1 min-w-40">Date<input className="field" type="date" value={spec.date} onChange={e=>patch({date:e.target.value})}/></label>}
   {spec.cadence!=='manual'&&<label className="label flex-1 min-w-36">Local time<input type="time" className="field" value={spec.time} onChange={e=>patch({time:e.target.value})}/></label>}
  </div>
  {spec.cadence!=='manual'&&<p className="sub">{next>now?`Next requested run: ${dateText(next)} · ${Intl.DateTimeFormat().resolvedOptions().timeZone}`:'Choose a future time.'}</p>}
 </div>;
}