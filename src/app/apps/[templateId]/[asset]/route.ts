import { ImageResponse } from "next/og";
import { createElement } from "react";
import { readFile } from "node:fs/promises";
import { appMark, vicoPath } from "@/components/dashboard-studio/app-brand";
import { dashboardTemplates, getDashboardTemplate } from "@/templates/dashboard-studio/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
const sizes = [180,192,512];
export function generateStaticParams(){
  return dashboardTemplates.flatMap(({id})=>["manifest.webmanifest",...sizes.map(n=>n+".png")].map(asset=>({templateId:id,asset})));
}

export async function GET(_request:Request,{params}:{params:Promise<{templateId:string;asset:string}>}){
  const {templateId,asset}=await params;
  const template=getDashboardTemplate(templateId);
  if(!template) return new Response(null,{status:404});
  const base="/apps/"+template.id;
  if(asset==="manifest.webmanifest"){
    return Response.json({
      id:base,scope:base,start_url:base,
      name:template.name+" Simulator",short_name:template.name,
      description:"An interactive EazyTool app with  data.",
      display:"standalone",theme_color:"#181226",background_color:"#0c0b10",
      icons:[192,512].map(size=>({src:base+"/"+size+".png",sizes:size+"x"+size,type:"image/png",purpose:"any maskable"}))
    },{headers:{"Content-Type":"application/manifest+json"}});
  }
  const size=sizes.find(n=>asset===n+".png");
  if(!size) return new Response(null,{status:404});
  const {Mark,color}=appMark(template.id);
  const markSize=Math.round(size*.55);
  const icon=templateId==="digital-banking"
    ? createElement("img",{src:"data:image/png;base64,"+(await readFile(process.cwd()+"/public/assets/brands/paypal.png")).toString("base64"),width:markSize,height:markSize})
    : templateId==="digital-payments"
    ? createElement("svg",{width:markSize,height:markSize,viewBox:"0 0 24 24"},createElement("path",{d:vicoPath,fill:color}))
    : createElement(Mark,{size:markSize,color,strokeWidth:1.9});
  return new ImageResponse(createElement("div",{style:{
    display:"flex",alignItems:"center",justifyContent:"center",width:size,height:size,
    backgroundImage:"linear-gradient(140deg, "+color+"55, #101018 76%)",backgroundColor:"#101018",
  }},icon),{width:size,height:size});
}
