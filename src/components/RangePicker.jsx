import {CalendarDays,ChevronDown,Check} from 'lucide-react';
import {DropdownMenu,DropdownMenuContent,DropdownMenuTrigger,DropdownMenuItem} from '@/components/ui/dropdown-menu';
import {useHub} from '@/lib/context';
const periods={1:'Last 24 hours',7:'Last 7 days',30:'Last 30 days',90:'Last 90 days',0:'All time'};
export default function RangePicker(){
 const {data,change}=useHub();return <DropdownMenu><DropdownMenuTrigger className="control"><CalendarDays size={15}/>{periods[data.range]}<ChevronDown size={14}/></DropdownMenuTrigger><DropdownMenuContent align="end">{[1,7,30,90,0].map(range=><DropdownMenuItem onSelect={()=>change({range})} key={range}>{periods[range]}{range===data.range&&<Check size={14} className="ml-auto"/>}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}