"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, BatteryMedium, Bike, Bitcoin, ChartPie, Check, ChevronRight, CircleUserRound, CreditCard, DollarSign, Globe, Headphones, Heart, Landmark, List, LockKeyhole, Menu, MessageCircle, Plane, Plus, QrCode, Share, Signal, Store, Users, Wifi, X } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import s from "./vico-wallet.module.css";

type Page="wallet"|"shop"|"launch"|"checkout"|"success";
type Sheet="Menu"|"Manage balance"|"Payment method"|"Delivery"|"Scan"|"Pay or Request"|"Split"|"Share"|"Comments"|"Details";
export type Story={name:string;amount:number;note:string;time:string;bank?:boolean;merchant?:boolean;pending?:boolean};
const stories:Story[]=[
  {name:"Merchant.com",amount:-100,note:"Headphones",time:"4d",merchant:true,bank:true},
  {name:"Bryan Kying",amount:-200,note:"Copenhagen trip",time:"2h"},
  {name:"Roo Goodman",amount:100,note:"For mom’s gift",time:"3d"},
];
type Props={
  config:DashboardConfig;feed:ReactNode;history:Story[];record:(story:Story)=>boolean;
  navigate:(tab:"Cards"|"Me"|"Crypto")=>void;action:(title:string)=>void;edit?:()=>void;
};
function Portrait({person=0}:{person?:number}){
  const skin=["#b17655","#c98b66","#e2a983","#f0bc99"][person];
  const hair=["#301b17","#231711","#573629","#e5bc72"][person];
  return <svg className={s.portrait} viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" fill={["#ddc6b4","#8fb1cd","#d6c6ac","#f5d4ba"][person]}/>
    <path d="M2 49Q4 35 24 34Q45 35 46 49" fill={["#332325","#233854","#7c526d","#fff"][person]}/>
    {(person===0||person===3)&&<path fill={hair} d="M8 40C12 26 2 1 25 2S38 29 42 40Z"/>}
    <path fill={skin} d="M20 29H28V39Q24 44 20 39Z"/>
    <ellipse fill={skin} cx="24" cy="21" rx="11" ry="14"/>
    <path fill={hair} d="M12 22Q9 4 24 4T36 23L32 14Q23 16 19 11Z"/>
    <path d="M17 20h4m6 0h4" stroke={hair} strokeWidth="1.6" strokeLinecap="round"/>
    <path d="M20 27q4 6 8 0" fill="white"/>
  </svg>
}
export function VicoWallet({config,feed,history,record,navigate,action,edit}:Props){
  const [page,setPage]=useState<Page>("wallet");
  const [sheet,open]=useState<Sheet|null>(null);
  const [segment,setSegment]=useState(2);
  const [tab,setTab]=useState(0);
  const [bank,setBank]=useState(true);
  const [delivery,setDelivery]=useState(0);
  const [person,setPerson]=useState("");
  const [amount,setAmount]=useState("");
  const [note,setNote]=useState("");
  const [request,setRequest]=useState(false);
  const [likes,like]=useState(false);
  const [comment,setComment]=useState("");
  const [comments,post]=useState<string[]>([]);
  const [selected,select]=useState(stories[0]);
  const [notice,notify]=useState("");
  const [shared,share]=useState(false);
  const currency=new Intl.NumberFormat("en-US",{style:"currency",currency:config.currency});
  const money=(n:number)=>currency.format(n).replace(/\.00$/,"");
  const addresses=["520 South State Street, Chicago, IL","Pickup at Merchant.com · Lake Street"];
  const items=[...history,...stories];
  const purchase={name:"Merchant.com",amount:-100,note:"Headphones",time:new Date().toLocaleDateString(),merchant:true,bank};
  function go(next:Page){open(null);setPage(next)}
  function pay(name="",sum="",split=false){
    setPerson(name);setAmount(sum);setNote(split?"Headphones":"");setRequest(split);open("Pay or Request");
  }
  function finish(){
    if (!record({name:person.trim(),amount:Number(amount)*(request?1:-1),pending:request,note:note.trim(),time:new Date().toLocaleDateString()})) return;
    open(null);setSegment(2);setTab(1);notify(request?"Practice request added":"Practice payment added");
  }
  useEffect(()=>{
    if(page!=="launch")return;
    const id=setTimeout(()=>setPage("checkout"),850);
    return ()=>clearTimeout(id);
  },[page]);
  useEffect(()=>{
    if(!notice)return;
    const id=setTimeout(()=>notify(""),2400);
    return ()=>clearTimeout(id);
  },[notice]);
  const figure=(n:number)=><div className={s.figure} style={{fontSize:"min(14cqw,"+150/currency.format(n).length+"cqw)"}}>
    {currency.formatToParts(n).map(({type,value},i)=>type==="decimal"||(type==="fraction"&&page==="checkout")?null:
      <span key={i} data-part={type}>{value}</span>)}
  </div>;
  const option=(label:string,fn:()=>void,icon?:ReactNode)=><button className={s.option} onClick={fn}>{icon}{label}<ChevronRight/></button>;
  const merchant=page==="shop"||page==="success";
  return <div className={s.shell} data-page={page}>
    <div className={s.status}>{merchant?"3:28":"9:00"}<Signal/><Wifi/><BatteryMedium/></div>
    <div className={s.main} key={page} inert={!!sheet}>
      {page==="wallet"&&<>
        <div className={s.toolbar}>
          <button aria-label="Profile" onClick={()=>navigate("Me")}><Portrait/></button>
          <div>{[Globe,Users,List].map((Icon,i)=><button key={i} aria-label={["Public feed","Friends","Wallet"][i]} aria-pressed={segment===i} onClick={()=>setSegment(i)}>
            {i===2&&<DollarSign size={16}/>}<Icon size={19}/></button>)}</div>
          <button aria-label="Menu" onClick={()=>open("Menu")}><Menu strokeWidth={3}/></button>
        </div>
        {segment===0?<div className={s.feed}>{feed}</div>:segment===1?<div className={s.scroll}>
          <h2>Friends</h2>{stories.slice(1).map((item,i)=><div key={item.name}>{option(item.name,()=>pay(item.name),<Portrait person={i+1}/>)}</div>)}
          {option("Find people",()=>action("Search people and businesses"),<Plus/>)}
        </div>:<div className={s.scroll}>
          <div className={s.summary}>
            <button aria-label="Vico balance" data-editable={!!edit} onClick={edit??(()=>open("Manage balance"))}>{figure(config.primaryValue)}</button>
            <p>Vico balance</p><button className={s.manage} onClick={()=>open("Manage balance")}>Manage balance</button>
          </div>
          <div className={s.tabs}>{["Your stories","Transactions"].map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>setTab(i)}>{t}</button>)}</div>
          {items.map((item,i)=>{
            const bryan=item===stories[1],incoming=item.amount>0;
            return <article className={s.story} key={i+item.name}>
              {item.merchant?<i><Store size={21}/></i>:bryan||item===stories[2]?<Portrait person={bryan?1:2}/>:<i>{item.name[0]}</i>}
              <div><button className={s.line} onClick={()=>{select(item);if(item.merchant&&!tab)go("shop");else open("Details")}}>
                <span>{item.pending?"Requested from "+item.name:incoming?item.name+" paid you":"You paid "+item.name}</span>
                <b data-plus={incoming}>{incoming?"+":"-"} {money(Math.abs(item.amount))}</b>
              </button>
              <small>{item.time} · {bryan||(item.merchant&&shared)?<Globe/>:<LockKeyhole/>}{item.pending?" Pending":""}</small>
              {(!item.merchant||tab===1)&&item.note&&<p>{item.note} {bryan&&<><Bike/><Plane/></>}</p>}
              {item.merchant&&!tab&&<div className={s.tools}>
                <button onClick={()=>{select(item);open("Split")}}><ChartPie/>Split</button>
                <button onClick={()=>{select(item);open("Share")}}><Share/>Share</button>
              </div>}
              {bryan&&!tab&&<div className={s.tools}><button aria-label="Like" aria-pressed={likes} onClick={()=>like(!likes)}><Heart fill="currentColor"/>{likes?3:2}</button>
                <button aria-label="Comments" onClick={()=>open("Comments")}><MessageCircle fill="currentColor"/>{comments.length||""}</button></div>}
            </div></article>
          })}
        </div>}
        <div className={s.dock}><button onClick={()=>open("Scan")}><QrCode/>Scan</button><button onClick={()=>pay()}><b>V</b> Pay or Request</button></div>
      </>}
      {merchant&&<>
        <div className={s.domain}><button aria-label="Back to wallet" onClick={()=>go("wallet")}><ArrowLeft size={19}/></button>merchant.com</div>
        <div className={s.product}>
          <h2>{page==="shop"?"Headphones":"Your purchase"}</h2>
          {page==="shop"&&<div className={s.headphones}><Headphones/></div>}
          <strong>{money(100)}</strong>
          {page==="success"&&<><h2>Thanks for shopping with us</h2><i><Check size={59} strokeWidth={4}/></i></>}
          <h3>{page==="shop"?"Studio Wireless":"Order confirmed"}</h3>
          <p>{page==="shop"?"Over-ear headphones with soft ear cushions and up to 30 hours of listening time.":"Headphones · "+(bank?"Cedar Bank •• 1020":"Vico balance")}</p>
          <p>{page==="shop"?"Free delivery included.":addresses[delivery]}</p>
        </div>
        <div className={s.shopButtons}>{page==="shop"?<>
          <button onClick={()=>go("checkout")}>Check Out</button>Or
          <button onClick={()=>go("launch")}>Vico Circle</button></>:<button onClick={()=>{setSegment(2);setTab(1);go("wallet")}}>View transactions</button>}
        </div>
      </>}
      {page==="launch"&&<div className={s.launch}>Vico Circle</div>}
      {page==="checkout"&&<div className={s.sky}>
        <button className={s.close} aria-label="Cancel checkout" onClick={()=>go("shop")}><X/></button>
        <section className={s.checkout}>
          <b>V</b><Portrait person={3}/>{figure(100)}
          <button className={s.method} onClick={()=>open("Payment method")}><i>{bank?"Cedar":"Vico"}</i><span>{bank?"Cedar Bank":"Vico balance"}<small>{bank?"Bank •• 1020":money(config.primaryValue)}</small></span><ChevronRight/></button>
          <button className={s.method} onClick={()=>open("Delivery")}><span>{delivery?"Pickup":"Ship to "+config.profileName}<small>{addresses[delivery]}</small></span><ChevronRight/></button>
          <button className={s.primary} disabled={!bank&&config.primaryValue<100} onClick={()=>{if(record(purchase))go("success")}}>{!bank&&config.primaryValue<100?"Choose another payment method":"Continue"}</button>
        </section>
      </div>}
    </div>
    {notice&&<div className={s.notice} role="status">{notice}</div>}
    {sheet&&<div className={s.shade} onClick={()=>open(null)}><section role="dialog" aria-label={sheet} onClick={e=>e.stopPropagation()}>
      <button className={s.dismiss} aria-label="Close" onClick={()=>open(null)}><X/></button>
      <h2>{sheet}</h2>
      {sheet==="Menu"&&<>
        {option("Shop headphones",()=>go("shop"),<Headphones/>)}
        {option("Cards",()=>navigate("Cards"),<CreditCard/>)}
        {option("Crypto",()=>navigate("Crypto"),<Bitcoin/>)}
        {option("My profile",()=>navigate("Me"),<CircleUserRound/>)}
      </>}
      {sheet==="Manage balance"&&<><p>Available · {currency.format(config.primaryValue)}</p>
        {option("Add money",()=>action("Add cash"),<Plus/>)}
        {option("Transfer to bank",()=>action("Transfer money"),<Landmark/>)}
        {option("Cards",()=>navigate("Cards"),<CreditCard/>)}</>}
      {sheet==="Payment method"&&<>
        {option("Cedar Bank •• 1020",()=>{setBank(true);open(null)},<Landmark/>)}
        {option("Vico balance · "+money(config.primaryValue),()=>{setBank(false);open(null)},<DollarSign/>)}</>}
      {sheet==="Delivery"&&addresses.map((a,i)=><div key={a}>{option(a,()=>{setDelivery(i);open(null)})}</div>)}
      {sheet==="Scan"&&<><p>Choose a practice code to scan.</p>{option("Merchant.com",()=>go("shop"),<QrCode/>)}{option("Bryan Kying",()=>pay("Bryan Kying"),<QrCode/>)}</>}
      {sheet==="Pay or Request"&&<form onSubmit={e=>{e.preventDefault();finish()}}>
        <div className={s.tabs}>{["Pay","Request"].map((v,i)=><button type="button" key={v} aria-pressed={request===!!i} onClick={()=>setRequest(!!i)}>{v}</button>)}</div>
        <label>{request?"From":"To"}<input required maxLength={40} placeholder="Name or username" value={person} onChange={e=>setPerson(e.target.value)}/></label>
        <label>Amount ({config.currency})<input required type="number" step=".01" min=".01" max={request?1000000:config.primaryValue} inputMode="decimal" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
        <label>Note<input maxLength={80} value={note} onChange={e=>setNote(e.target.value)}/></label>
        <button className={s.primary} disabled={!person.trim()||Number(amount)<=0||(!request&&Number(amount)>config.primaryValue)}>{!request&&Number(amount)>config.primaryValue?"Insufficient balance":request?"Request":"Pay"}</button>
      </form>}
      {sheet==="Split"&&<><p>Split {money(Math.abs(selected.amount))} equally with a friend.</p>{option("Request half from Bryan",()=>pay("Bryan Kying",String(-selected.amount/2),true),<ChartPie/>)}</>}
      {sheet==="Share"&&<><p>Share a practice story about your headphones with your circle.</p><button className={s.primary} onClick={()=>{share(!shared);open(null);notify(shared?"Story private":"Shared in this practice app")}}>{shared?"Make private":"Share story"}</button></>}
      {sheet==="Comments"&&<form onSubmit={e=>{e.preventDefault();post([...comments,comment.trim()]);setComment("")}}>{comments.map((c,i)=><p key={i}>{c}</p>)}<input placeholder="Add a comment" maxLength={120} value={comment} onChange={e=>setComment(e.target.value)}/><button className={s.primary} disabled={!comment.trim()}>Post</button></form>}
      {sheet==="Details"&&<><p>{selected.name} · {money(selected.amount)}</p><p>{selected.note}</p><p>{selected.pending?"Pending request":selected.bank?"Cedar Bank •• 1020":"Vico balance"} · Fictional data</p>{selected.merchant&&option("Shop again",()=>go("shop"),<ArrowUpRight/>)}</>}
    </section></div>}
  </div>
}
