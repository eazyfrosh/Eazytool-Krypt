"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { ArrowLeft, Download, Play, Share, SlidersHorizontal, Smartphone } from "lucide-react";
import type { DashboardConfig, DashboardTemplate } from "@/templates/dashboard-studio/types";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import { DashboardRenderer } from "./dashboard-renderer";
import { appMark } from "./app-brand";
import s from "./installed-simulator.module.css";

type Prompt = Event & { prompt():Promise<void>; userChoice:Promise<{outcome:"accepted"|"dismissed"}> };
declare global {
  interface Window {simulatorInstall?: Prompt}
}

export function InstalledSimulator({template}:{template:DashboardTemplate}){
  const [config,setConfig]=useState<DashboardConfig>();
  const [standalone,setStandalone]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [ios,setIos]=useState(false);
  const [ready,setReady]=useState(false);
  const [installed,setInstalled]=useState(false);
  const [instructions,setInstructions]=useState(false);
  const [busy,setBusy]=useState(false);
  const {Mark,color}=appMark(template.id);

  useEffect(()=>{
    const display=window.matchMedia("(display-mode: standalone)");
    function detect(){
      setStandalone(display.matches || !!(navigator as Navigator & {standalone?:boolean}).standalone);
    }
    detect();
    display.addEventListener("change",detect);
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1));
    setConfig(localStudioStorage.loadDraft(template.id) ?? template.defaultConfig);
    const onReady=()=>setReady(!!window.simulatorInstall);
    const complete=()=>{setInstalled(true);delete window.simulatorInstall;setReady(false);};
    onReady();
    window.addEventListener("simulator-install-ready",onReady);
    window.addEventListener("appinstalled",complete);
    if ("serviceWorker" in navigator && process.env.NODE_ENV==="production"){
      navigator.serviceWorker.register("/simulator-sw.js",{scope:"/apps/"+template.id})
        .then(()=>navigator.serviceWorker.ready)
        .then(registration=>registration.active?.postMessage("prepare"))
        .catch(()=>{ /* Browser-only play remains available if storage is blocked. */ });
    }
    return ()=>{
      display.removeEventListener("change",detect);
      window.removeEventListener("simulator-install-ready",onReady);
      window.removeEventListener("appinstalled",complete);
    };
  },[template]);

  async function install(){
    const event=window.simulatorInstall;
    if(!event){setInstructions(true);return;}
    setBusy(true);
    delete window.simulatorInstall;
    setReady(false);
    try{
      await event.prompt();
      const result=await event.userChoice;
      setInstructions(result.outcome==="dismissed");
    }catch{
      setInstructions(true);
    }finally{setBusy(false);}
  }

  if(!config) return <div className={s.loading}><Mark color={color} size={64}/></div>;
  if(standalone || playing) return <div className={s.play}>
    <div className={s.banner}>Simulation · Fictional data
      {!standalone && <button onClick={()=>setPlaying(false)}>Back</button>}
    </div>
    <div className={s.screen}><DashboardRenderer template={template} config={config} saveChanges={patch=>{
      const next={...config,...patch};
      if(!localStudioStorage.saveDraft(template.id,next)) return false;
      setConfig(next);
      return true;
    }}/></div>
  </div>;

  return <div className={s.shell} style={{"--tone":color} as CSSProperties}>
    <header><a href="/collection"><ArrowLeft size={17}/>Collection</a><a href={"/studio/"+template.id}><SlidersHorizontal size={16}/>Studio</a></header>
    <section>
      <div className={s.mark}><Mark size={58} strokeWidth={1.8}/></div>
      <h1>{template.name}</h1>
      <strong>EazyTool · Simulation</strong>
      <p>{installed?"Launch the simulator from its new app icon.":"Add this simulator to your Home Screen to open it directly, without the studio toolbar."}</p>
      {!installed && <>
        {!ios && <button className={s.install} disabled={busy} onClick={install}><Download size={18}/>{busy?"Waiting for confirmation":ready?"Install "+template.name:"Install app"}</button>}
        {(ios || instructions) && <div className={s.steps} role="status">
          <h2>{ios?<Share size={18}/>:<Smartphone size={18}/>}{ios?"Install in Safari":"Install from your browser"}</h2>
          {ios?<ol><li>Open this page in Safari and tap <b>Share</b>.</li>
            <li>Choose <b>Add to Home Screen</b>.</li><li>Enable <b>Open as Web App</b> if shown, then tap <b>Add</b>.</li></ol>:
          <p>In Chrome, open the browser menu and choose <b>Add to Home screen</b> or <b>Install app</b>. If neither appears, try a regular browser tab or open the simulator below.</p>}
        </div>}
      </>}
      <button className={s.try} onClick={()=>setPlaying(true)}><Play size={16}/>Play in browser</button>
      <small>Fictional data only. No real accounts or payments.</small>
    </section>
  </div>;
}
