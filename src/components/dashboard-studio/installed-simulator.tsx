"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, Bell, Download, Play, Share, SlidersHorizontal, Smartphone, X } from "lucide-react";
import type { DashboardConfig, DashboardTemplate } from "@/templates/dashboard-studio/types";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import { DashboardRenderer } from "./dashboard-renderer";
import { appMark } from "./app-brand";
import { registerSimulatorWorker, SimulatorAlerts, showSimulatorAlert } from "./simulator-alerts";
import { SimulatorActivity } from "./simulator-activity";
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
  const [alertSettings,setAlertSettings]=useState(false);
  const [alertStatus,setAlertStatus]=useState("");
  const [testingAlert,setTestingAlert]=useState(false);
  const [activityNotice,setActivityNotice]=useState("");
  const [saveError,setSaveError]=useState(false);
  const [permissionPending,setPermissionPending]=useState(false);
  const [permissionOfferDismissed,setPermissionOfferDismissed]=useState(false);
  const permissionDialog=useRef<HTMLDialogElement>(null);
  const {Mark,color}=appMark(template.id);
  const offerPermission=!!config && standalone && permissionPending && !permissionOfferDismissed;

  useEffect(() => {
    const dialog = permissionDialog.current;
    if (offerPermission && dialog && !dialog.open) dialog.showModal();
  }, [offerPermission]);

  useEffect(() => {
    if (!activityNotice) return;
    const timer = setTimeout(() => setActivityNotice(""), 6000);
    return () => clearTimeout(timer);
  }, [activityNotice]);

  useEffect(()=>{
    const display=window.matchMedia("(display-mode: standalone)");
    const fullscreen=window.matchMedia("(display-mode: fullscreen)");
    function detect(){
      setStandalone(display.matches || fullscreen.matches ||
        !!(navigator as Navigator & {standalone?:boolean}).standalone);
      setPermissionPending("Notification" in window && "serviceWorker" in navigator &&
        Notification.permission === "default");
    }
    detect();
    display.addEventListener("change",detect);
    fullscreen.addEventListener("change",detect);
    window.addEventListener("pageshow",detect);
    setIos(/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1));
    setConfig(localStudioStorage.loadDraft(template.id) ?? template.defaultConfig);
    const onReady=()=>setReady(!!window.simulatorInstall);
    const complete=()=>{setInstalled(true);delete window.simulatorInstall;setReady(false);};
    onReady();
    window.addEventListener("simulator-install-ready",onReady);
    window.addEventListener("appinstalled",complete);
    if ("serviceWorker" in navigator && process.env.NODE_ENV==="production"){
      registerSimulatorWorker(template.id)
        .then(()=>navigator.serviceWorker.ready)
        .then(registration=>registration.active?.postMessage("prepare"))
        .catch(()=>{ /* Browser-only play remains available if storage is blocked. */ });
    }
    return ()=>{
      display.removeEventListener("change",detect);
      fullscreen.removeEventListener("change",detect);
      window.removeEventListener("pageshow",detect);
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

  async function testNotification() {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      setAlertStatus("This device does not offer system alerts for this app. Activity still appears in the app.");
      return;
    }
    setTestingAlert(true);
    try {
      const permission = Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;
      setPermissionPending(permission === "default");
      if (permission !== "granted") {
        setAlertStatus(permission === "denied"
          ? "Allow notifications for this app in your phone or browser settings, then try again."
          : "Allow the permission prompt to receive device alerts.");
        return;
      }
      const result = await showSimulatorAlert(template.id, template.appName, "Test alert", "Activity alerts are enabled");
      setAlertStatus({
        sent: "Test alert sent. Check Notification Center. If it’s missing, check this app’s notifications and Focus settings.",
        permission: "Notification permission changed. Allow alerts for this app in device settings and try again.",
        worker: "The app’s notification service could not start. Reopen the app while online and try again.",
        delivery: "Your device declined the alert. Check that notifications are allowed for this app in device settings.",
      }[result]);
    } catch {
      setAlertStatus("Could not enable device alerts. Activity still appears in the app.");
    } finally {
      setTestingAlert(false);
    }
  }

  function notify(title: string, detail: string) {
    void showSimulatorAlert(template.id, template.appName, title, detail).then(result => {
      if (result !== "sent") setActivityNotice(title + " · " + detail);
    });
  }

  if(!config) return <div className={s.loading}><Mark color={color} size={64}/></div>;
  if(standalone || playing) return <div className={s.play}>
    <div className={s.banner}>Fictional data
      {!standalone && <button onClick={()=>setPlaying(false)}>Back</button>}
      <button aria-label="Activity notifications" onClick={()=>setAlertSettings(value=>!value)}><Bell size={15}/></button>
    </div>
    {alertSettings && <section className={s.alertPanel} aria-label="Notification settings">
      <p>Receive device alerts for completed practice activity.</p>
      {ios && !standalone
        ? <p>On iPhone, open this page in Safari, tap Share → Add to Home Screen, and turn on Open as Web App if shown. Open it from that icon to enable alerts on iOS 16.4 or later.</p>
        : <button disabled={testingAlert} onClick={testNotification}>Enable or test notifications</button>}
      <p role="status">{alertStatus}</p>
    </section>}
    {activityNotice && <div className={s.activityNotice}><span role="status">{activityNotice}</span>
      <button aria-label="Dismiss activity alert" onClick={()=>setActivityNotice("")}><X size={16}/></button></div>}
    {saveError && <div className={s.activityNotice}><span role="alert">Activity couldn’t be saved. Check your device storage and try again.</span>
      <button aria-label="Dismiss storage message" onClick={()=>setSaveError(false)}><X size={16}/></button></div>}
    <div className={s.screen}><SimulatorActivity.Provider value={()=>setSaveError(true)}><SimulatorAlerts.Provider value={{ notify, openSettings: () => setAlertSettings(true) }}>
      <DashboardRenderer template={template} config={config} saveChanges={patch=>{
      const next={...config,...patch};
      if(!localStudioStorage.saveDraft(template.id,next)) {
        setSaveError(true);
        return false;
      }
      setSaveError(false);
      setConfig(next);
      return true;
    }}/></SimulatorAlerts.Provider></SimulatorActivity.Provider></div>
    {offerPermission && <dialog ref={permissionDialog} className={s.permissionDialog}
      aria-labelledby="notification-permission-title" aria-describedby="notification-permission-detail"
      onCancel={()=>setPermissionOfferDismissed(true)}>
      <div className={s.permissionHeading}><span><Bell size={22}/></span><h2 id="notification-permission-title">Allow notifications?</h2></div>
      <p id="notification-permission-detail">Get an alert when {template.appName} completes a practice transaction.</p>
      <div className={s.permissionActions}>
        <button onClick={()=>{
          setPermissionOfferDismissed(true);
          setAlertSettings(true);
          void testNotification();
        }}>Allow notifications</button>
        <button onClick={()=>setPermissionOfferDismissed(true)}>Not now</button>
      </div>
    </dialog>}
  </div>;

  return <div className={s.shell} style={{"--tone":color} as CSSProperties}>
    <header><a href="/collection"><ArrowLeft size={17}/>Collection</a><a href={"/studio/"+template.id}><SlidersHorizontal size={16}/>Studio</a></header>
    <section>
      <div className={s.mark}><Mark size={58} strokeWidth={1.8}/></div>
      <h1>{template.name}</h1>
      <strong>EazyTool · Fictional data</strong>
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
      <button className={s.try} onClick={()=>{setPlaying(true);setAlertSettings(true)}}><Bell size={16}/>Activity notifications</button>
      <small>Fictional data only. No real accounts or payments.</small>
    </section>
  </div>;
}
