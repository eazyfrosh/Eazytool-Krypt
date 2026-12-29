import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { dashboardTemplates, getDashboardTemplate } from "@/templates/dashboard-studio/registry";
import { InstalledSimulator } from "@/components/dashboard-studio/installed-simulator";

type Props = {params: Promise<{templateId:string}>};
export const dynamicParams = false;
export const viewport:Viewport = {themeColor:"#181226",viewportFit:"cover"};

export function generateStaticParams(){
  return dashboardTemplates.map(({id})=>({templateId:id}));
}

export async function generateMetadata({params}:Props):Promise<Metadata>{
  const {templateId}=await params;
  const template=getDashboardTemplate(templateId);
  if(!template) notFound();
  const base="/apps/"+templateId;
  const iconVersion="brand-v2";
  return {
    title: {absolute:template.name+" Simulator"},
    description: "Install the "+template.name+" simulator with  data from EazyTool.",
    manifest: base+"/manifest.webmanifest",
    appleWebApp: {capable:true,title:template.name,statusBarStyle:"default"},
    icons: {apple:[{url:base+"/180.png?v="+iconVersion,sizes:"180x180"}],icon:base+"/192.png?v="+iconVersion},
  };
}

export default async function AppPage({params}:Props){
  const template=getDashboardTemplate((await params).templateId);
  if(!template) notFound();
  return <>
    {/* Chromium may announce installability before hydration finishes. */}
    <script dangerouslySetInnerHTML={{__html:`
      window.addEventListener('beforeinstallprompt', function(event) {
        event.preventDefault();
        window.simulatorInstall = event;
        window.dispatchEvent(new Event('simulator-install-ready'));
      });
    `}}/>
    <InstalledSimulator template={template}/>
  </>;
}
