import {createFileRoute} from '@tanstack/react-router';
import ActivityList from '@/components/ActivityList';
import RangePicker from '@/components/RangePicker';
export const Route=createFileRoute('/activity')({head:()=>({meta:[{title:'Activity · NexusCore'}]}),component:Activity});
function Activity(){return <><div className="page-head"><h1>Activity</h1><RangePicker/></div><ActivityList/></>}