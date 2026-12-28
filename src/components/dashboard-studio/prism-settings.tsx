"use client";

import { useState, type ReactNode } from "react";
import { ArrowLeft, Bell, Camera, Check, ChevronRight, CreditCard, Gift, History, Landmark, Lock, Palette, Shield, UserRound, type LucideIcon } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import type { PrismPreferences } from "@/schemas/dashboard-studio";
import s from "./prism-settings.module.css";

export type SaveChanges=(patch:Partial<DashboardConfig>)=>boolean;
export const accountTag=(config:DashboardConfig)=>config.prismPreferences?.handle || config.profileName.toLowerCase().replace(/[^a-z0-9_.]/g,"").slice(0,32) || "member";
export const avatarStyle=(config:DashboardConfig)=>config.prismPreferences?.photo?{background:"center / cover url("+config.prismPreferences.photo+")"}:undefined;
type Props={config:DashboardConfig;save:SaveChanges;start:string;close:()=>void};
export function PrismSettings({config,save,start,close}:Props) {
  const [stack,setStack]=useState([start]);
  const page=stack[stack.length-1];
  const prefs=config.prismPreferences??{};
  const flags=prefs.flags??{};
  const [name,setName]=useState(config.profileName);
  const [tag,setTag]=useState(accountTag(config));
  const [limit,setLimit]=useState(String(prefs.limit??5000));
  const [photo,setPhoto]=useState(prefs.photo);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");
  const back=()=>{setMessage("");setError("");if(stack.length===1)close();else setStack(stack.slice(0,-1))};
  const go=(title:string)=>{if(title==="Edit profile"){setName(config.profileName);setPhoto(prefs.photo);setTag(accountTag(config))}setError("");setMessage("");setStack([...stack,title])};
  function commit(changes:PrismPreferences,patch:Partial<DashboardConfig>={}){
    setError("");setMessage("");
    if(save({...patch,prismPreferences:{...prefs,...changes}}))return true;
    setError("Unable to save changes. Check your device storage.");
    return false;
  }
  function row(title:string,Icon:LucideIcon,hint:string,action=()=>go(title)){
    return <button className={s.row} onClick={action}><i><Icon/></i><span>{title}<small>{hint}</small></span><ChevronRight/></button>
  }
  function toggle(key:string,label:string,hint:string){
    return <button className={s.row} role="switch" aria-checked={!!flags[key]} onClick={()=>commit({flags:{...flags,[key]:!flags[key]}})}>
      <span>{label}<small>{hint}</small></span><em/></button>
  }
  const avatar=(text:string)=>text.split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
  let content:ReactNode;
  switch(page){
    case "Settings": content=<>
      <button className={s.hero} onClick={()=>go("Edit profile")}><i style={avatarStyle(config)}>{!prefs.photo&&avatar(config.profileName)}</i>
        <span>{config.profileName}<small>@{accountTag(config)}</small></span><ChevronRight/></button>
      <h3>Account</h3><section>
        {row("Edit profile",UserRound,"Name, photo and username")}
        {row("Payment methods",Landmark,"Linked bank and send limit")}
        {row("Card settings",CreditCard,"Card controls and alerts")}
        {row("Transfer history",History,"Buys, sales, sends and receipts")}
      </section>
      <h3>Preferences</h3><section>
        {row("Security",Shield,"Card controls and send confirmation")}
        {row("Notifications",Bell,"Activity and price alerts")}
        {row("Appearance",Palette,"Choose your accent color")}
        {row("Rewards",Gift,"Manage enrollment")}
      </section></>;break;
    case "Edit profile": content=<form onSubmit={e=>{
      e.preventDefault();
      if(!name.trim()||!/^[a-z0-9_.]{1,32}$/i.test(tag))return setError("Use a name and a username with letters, numbers, periods or underscores.");
      if(commit({photo,handle:tag},{profileName:name.trim()}))back();
    }}>
      <label className={s.photo} style={photo?{background:"center / cover url("+photo+")"}:undefined}>
        {!photo&&avatar(name)}<Camera/><input aria-label="Profile photo" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async e=>{
          const file=e.target.files?.[0];if(!file)return;
          e.target.value="";
          if(file.size>10000000||!["image/jpeg","image/png","image/webp"].includes(file.type))return setError("Choose a JPG, PNG or WebP under 10 MB.");
          const url=URL.createObjectURL(file);setBusy(true);setError("");
          try{
            const image=new Image();image.src=url;await image.decode();
            const canvas=document.createElement("canvas");canvas.width=canvas.height=288;
            const side=Math.min(image.width,image.height);
            const ctx=canvas.getContext("2d");if(!ctx)throw Error();
            ctx.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,288,288);
            setPhoto(canvas.toDataURL("image/jpeg",.84));
          }catch{setError("Unable to read this image.")}finally{URL.revokeObjectURL(url);setBusy(false)}
        }}/>
      </label>
      {photo&&<button type="button" className={s.remove} onClick={()=>setPhoto(undefined)}>Remove photo</button>}
      <label>Display name<input required value={name} maxLength={48} onChange={e=>setName(e.target.value)}/></label>
      <label>Username<input required value={tag} maxLength={32} autoCapitalize="none" onChange={e=>setTag(e.target.value.replace(/^@/,""))}/></label>
      <button className={s.primary} disabled={busy}>Save changes</button></form>;break;
    case "Payment methods":content=<>
      <section>{toggle("bank","Cedar checking •• 1024","Link a practice bank")}{row("Card settings",CreditCard,"Manage debit card")}</section>
      <form onSubmit={e=>{e.preventDefault();if(commit({limit:Number(limit)}))setMessage("Send limit saved")}}>
        <label>Per-transfer limit ({config.currency})<input required type="number" min="1" max="100000000" step=".01" value={limit} onChange={e=>setLimit(e.target.value)}/></label>
        <button className={s.primary}>Save limit</button></form></>;break;
    case "Security":content=<section>
      {toggle("confirm","Extra confirmation","Confirm before completing a practice send")}
      {row("Card settings",Lock,"Freeze your practice card")}</section>;break;
    case "Notifications":content=<>
      <section>{flags.prices&&<p>Portfolio change · {config.growth}% today</p>}
        {flags.alerts&&row("Transfer history",History,config.prismTransfers?.[0]?.total ?? "No practice transfers yet")}
        {flags.offers&&row("Rewards",Gift,"USDC · 5.1% sample APY")}
      </section>
      <section>{toggle("alerts","Activity updates","Show practice transaction updates")}{toggle("prices","Price alerts","Track crypto price changes")}{toggle("offers","Offers","Rewards and card promotions")}</section></>;break;
    case "Appearance":content=<section>{["#0052ff","#007869","#7147cf","#c43e57"].map((color,i)=>
      <button className={s.row} key={color} onClick={()=>commit({},{accentColor:color})}><i style={{background:color}}/>{["Ocean","Jade","Violet","Rose"][i]}{color===config.accentColor&&<Check/>}</button>)}</section>;break;
    case "Card settings":content=<><div className={s.card}>Prismbay Wallet<b>••••  ••••  ••••  4242</b>{flags.lock?"Frozen":"Active"} · Practice card</div><section>
      {toggle("lock","Freeze card","Pause practice card use")}{toggle("alerts","Card activity alerts","Show transaction updates")}
      {row("Rewards",Gift,"Manage rewards")}</section></>;break;
    case "Rewards":content=<section>{toggle("rewards","USDC rewards","Sample rate of 5.1% APY")}{toggle("offers","Offer reminders","Include limited-time promotions")}</section>;break;
    case "Transfer history":content=<section>{config.prismTransfers?.length?config.prismTransfers.map((t,i)=><details key={i}><summary>{t.mode??"Send"} {t.symbol} · {t.total}</summary>{t.recipient}{t.quantity!==undefined&&<small>{t.quantity.toLocaleString("en-US",{maximumSignificantDigits:10})} {t.symbol}</small>}<small>{new Date(t.time).toLocaleString()} · {t.note||"No note"}</small></details>):<p>No practice activity yet.</p>}</section>;break;
  }
  return <div className={s.screen} style={{"--accent":config.accentColor} as React.CSSProperties}>
    <header><button aria-label="Back" onClick={back}><ArrowLeft/></button><h1>{page}</h1></header>
    <div className={s.body} key={page}>{content}{error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}</div>
  </div>
}
