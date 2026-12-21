// Standalone client for the exported project. No Base44 shell or network integrations.
import { createRoot } from 'react-dom/client';
import { createRouter,createRootRoute,createHashHistory,Outlet,RouterProvider } from '@tanstack/react-router';
import HubProvider from '@/components/HubProvider';
import Shell from '@/components/frame/Shell';
import {Toaster} from '@/components/ui/sonner';
import '@/index.css';

async function desktop(action,input){
 const capability=document.querySelector('meta[name="nexus-desktop"]').content;
 const response=await fetch('/desktop',{method:'POST',headers:{'Content-Type':'application/json','X-Nexus-Desktop':capability},body:JSON.stringify({action,input}),redirect:'error'});
 if(response.status===403)throw Error('Reload the local window after restarting the desktop launcher.');
 const payload=await response.json();if(!response.ok)throw Error(payload.error);return payload.result;
}
function LocalWorkspace(){
 return <HubProvider localHome={import.meta.env.NEXUS_HOME} desktop={desktop}><Shell><Outlet/></Shell><Toaster theme="light"/></HubProvider>;
}
const root=createRootRoute({component:LocalWorkspace});
// Match only desktop pages; never import the hosted root document or service modules.
const routes=import.meta.glob('@/routes/[a-z]*.jsx',{eager:true});
const children=Object.entries(routes).map(([file,{Route}])=>{
 const path='/'+file.split('/').pop().replace(/\.jsx$/,'').replace(/(^|\.)index$/,'').replaceAll('.','/');
 return Route.update({path,getParentRoute:()=>root});
});
const router=createRouter({routeTree:root.addChildren(children),history:createHashHistory()});
createRoot(document.getElementById('local-root')).render(<RouterProvider router={router}/>);