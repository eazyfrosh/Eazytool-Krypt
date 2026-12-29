import { ImageResponse } from "next/og";
import { createElement } from "react";
import { readFile } from "node:fs/promises";
import { appMark } from "@/components/dashboard-studio/app-brand";
import { dashboardTemplates, getDashboardTemplate } from "@/templates/dashboard-studio/registry";

export const dynamic = "force-static";
export const dynamicParams = false;
const sizes = [180,192,512];
const iconVersion="brand-v2";
const brandIconFiles: Record<string,string> = {
  "crypto-wallet": "cashapp.svg",
  "digital-banking": "paypal.png",
  "digital-payments": "venmo.svg",
  "crypto-exchange": "chase.svg",
  "stock-portfolio": "phantom.svg",
  "business-revenue": "coinbase.svg",
  ecommerce: "apple-logo.svg",
};
const brandIconColors: Record<string,string> = {
  "crypto-wallet": "#00D632",
  "digital-payments": "#3D95CE",
  "crypto-exchange": "#117ACA",
  "business-revenue": "#0052FF",
};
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
      icons:[192,512].map(size=>({src:base+"/"+size+".png?v="+iconVersion,sizes:size+"x"+size,type:"image/png",purpose:"any maskable"}))
    },{headers:{"Content-Type":"application/manifest+json"}});
  }
  const size=sizes.find(n=>asset===n+".png");
  if(!size) return new Response(null,{status:404});
  const {Mark,color}=appMark(template.id);
  const markSize=Math.round(size*.55);
  const brandFile=brandIconFiles[template.id];
  let icon;
  if (brandFile) {
    const raw=await readFile(process.cwd()+"/public/assets/brands/"+brandFile);
    const isPng=brandFile.endsWith(".png");
    const source=isPng
      ? "data:image/png;base64,"+raw.toString("base64")
      : "data:image/svg+xml;base64,"+Buffer.from(
          raw.toString("utf8").includes("fill=")
            ? raw.toString("utf8")
            : raw.toString("utf8").replace("<path ",`<path fill="${brandIconColors[template.id]??color}" `)
        ).toString("base64");
    icon=createElement("img",{src:source,width:markSize,height:markSize,style:{objectFit:"contain"}});
  } else {
    icon=createElement(Mark,{size:markSize,color,strokeWidth:1.9});
  }
  return new ImageResponse(createElement("div",{style:{
    display:"flex",alignItems:"center",justifyContent:"center",width:size,height:size,
    backgroundImage:"linear-gradient(140deg, "+color+"55, #101018 76%)",backgroundColor:"#101018",
  }},icon),{width:size,height:size});
}
