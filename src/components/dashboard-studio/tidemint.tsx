"use client";

import {useState, type ReactNode} from "react";
import {ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Check, ChevronRight, CirclePlus, CreditCard, Delete, Landmark, Menu, Plus, Search, ShieldCheck, Wallet} from "lucide-react";
import type {DashboardConfig} from "@/templates/dashboard-studio/types";
import s from "./tidemint.module.css";

type Action=(title:string)=>void;
type Props={config:DashboardConfig;onAction:Action};
export type Source={name:string;last:string;bank:boolean};
export const sources:Source[]=[
  {name:"Cedar Checking",last:"1234",bank:true},{name:"PayPal Debit",last:"7788",bank:false},
  {name:"Harbor Debit",last:"1062",bank:false},{name:"Brook Debit",last:"9564",bank:false},
  {name:"Northline Checking",last:"2470",bank:true}
];
const cash=(n:number,c:string)=>new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(n);
export const tideActions=["PayPal balance","Link a source","Transfer money","Add money"];
function PayPalMark({className=""}:{className?:string}){return <img src="/assets/brands/paypal.png" alt="PayPal" className={className} />}
function Crest(){return <span className={s.crest}><PayPalMark className="h-6 w-6 object-contain" /></span>}
function choice(label:string,fn:()=>void,icon:ReactNode){
  return <button className={s.choice} onClick={fn}>{icon}<b>{label}</b><ChevronRight size={16}/></button>;
}
function Plastic({source}:{source:Source}){
  return <div className={s.plastic}><span><PayPalMark className="h-5 w-5 object-contain" /></span><CreditCard/><b>••••　{source.last}</b><small>{source.name}</small></div>;
}
export function TideHome({config,onAction,profile,editName,editBalance,activity,rows}:Props&{
  profile:()=>void;editName?:()=>void;editBalance?:()=>void;activity:()=>void;rows:ReactNode;
}){
  return <div className={s.home}>
    <header><button aria-label="Menu" onClick={profile}><Menu/></button><PayPalMark className="h-7 w-7 object-contain" /><button aria-label="Notifications" onClick={()=>onAction("Notifications")}><Bell size={21}/></button></header>
    <button className={s.hello} data-editable={!!editName} onClick={editName??profile}>Hello, {config.profileName}</button>
    <section className={s.hero}><span>Available balance</span><button data-editable={!!editBalance} onClick={editBalance??(()=>onAction("PayPal balance"))}>{cash(config.primaryValue,config.currency)}</button>
      <div><button onClick={()=>onAction("Add money")}><Plus/>Add money</button><button onClick={()=>onAction("Transfer money")}><ArrowUpRight/>Transfer</button></div>
    </section>
    <h2>Send again</h2><div className={s.contacts}>
      <button aria-label="Search people" onClick={()=>onAction("Search people")}><i><Search/></i>Search</button>
      {["Emma","James","Sofia"].map((n,i)=><button key={n} onClick={()=>onAction("Send money to "+n)}><i data-color={i}>{n[0]}</i>{n}</button>)}
    </div>
    {choice("Link a card or bank",()=>onAction("Link a source"),<CreditCard/>)}
    <div className={s.sectionTitle}><h2>Recent activity</h2><button onClick={activity}>View all</button></div>{rows}
    {choice("Request money",()=>onAction("Request money"),<ArrowDownLeft/>)}
    {choice("Rewards center",()=>onAction("Rewards center"),<ShieldCheck/>)}
  </div>;
}
export function TideWallet({config,onAction,linked,activity}:Props&{linked:number[];activity:()=>void}){
  return <div className={s.home}><div className={s.sectionTitle}><h1>Wallet</h1><button onClick={activity}>Activity <ChevronRight size={15}/></button></div>
    <section className={s.hero}><span>PayPal balance</span><button onClick={()=>onAction("PayPal balance")}>{cash(config.primaryValue,config.currency)}</button>
      <div><button onClick={()=>onAction("Transfer money")}>Transfer <ArrowRight/></button></div></section>
    <div className={s.sectionTitle}><h2>Banks and cards</h2><button onClick={()=>onAction("Link a source")}><Plus size={16}/>Add new</button></div>
    <div className={s.cards}>{linked.filter(i=>!sources[i].bank).map(i=><button key={i} onClick={()=>onAction("Source "+i)}><Plastic source={sources[i]}/></button>)}</div>
    {linked.filter(i=>sources[i].bank).map(i=><div key={i}>{choice(sources[i].name+" •• "+sources[i].last,()=>onAction("Source "+i),<Landmark/>)}</div>)}
    {choice("Savings · "+cash(config.secondaryValue,config.currency),()=>onAction("PayPal Savings"),<Wallet/>)}
    {choice("Crypto holdings",()=>onAction("Crypto holdings"),<CirclePlus/>)}
  </div>;
}
export function TideFlow({config,onAction,title,linked,link,post,close,rows,activity}:Props&{
  title:string;linked:number[];link:(index:number)=>void;post:(amount:number,label:string,note:string)=>boolean;
  close:()=>void;rows:ReactNode;activity:()=>void;
}){
  const transfer=title==="Transfer money";
  const adding=title==="Add money";
  const linking=title==="Link a source";
  const sourceDetail=title.startsWith("Source ");
  const [step,setStep]=useState("start");
  const [bank,setBank]=useState(false);
  const [index,select]=useState(linked[0]);
  const [instant,setInstant]=useState(false);
  const [input,enter]=useState("");
  const [last,setLast]=useState("");
  const currency=(value:number)=>cash(value,config.currency);
  const amount=Number(input)||0;
  const fee=transfer&&instant?1:0;
  const valid=amount>0&&amount+fee<=(transfer?config.primaryValue:100000000-config.primaryValue);
  const source=sources[index];
  const sourceName=source ? source.name+" •• "+source.last : "";
  const back=()=>{
    if(step==="form")setStep("start");
    else if(step==="review")setStep("amount");
    else if(step==="amount"&&transfer)setStep("start");
    else close();
  };
  function confirm(){
    if(!valid)return;
    if (!post(transfer ? -(amount + fee) : amount, title, sourceName)) return;
    setLast(sourceName);setStep("done");
  }
  return <div className={s.flow}>
    <header><button aria-label="Back" onClick={back}><ArrowLeft size={20}/></button><Crest/></header>
    {step==="done"?<><i className={s.check}><Check/></i><h1>{linking?"Source linked":adding?"Money added":"Transfer complete"}</h1>
      <p>{linking?last:currency(amount)+" · "+last}</p>{!linking&&<p>Available balance · {currency(config.primaryValue)}</p>}
      {linking&&<button className={s.secondary} onClick={()=>setStep("start")}>Link another source</button>}
      <button className={s.primary} onClick={close}>Done</button></>:
    linking?<><h1>{step==="form"?(bank?"Link a bank":"Link a card"):"Banks and cards"}</h1>
      {step==="start"?<><Plastic source={sources[2]}/><p>Choose a  payment method to add to your wallet.</p>
        {["Link a card","Link a bank"].map((label,i)=><div key={label}>{choice(label,()=>{
          setBank(!!i);const available=sources.findIndex((source,j)=>source.bank===!!i&&!linked.includes(j));select(available);setStep("form");
        },i?<Landmark/>:<CreditCard/>)}</div>)}</>:
      index<0?<><p>All available  {bank?"banks":"cards"} are linked.</p><button className={s.primary} onClick={close}>Done</button></>:
      <><label> {bank?"account":"card"}<select value={index} onChange={e=>select(Number(e.target.value))}>{sources.map((v,i)=>v.bank===bank&&!linked.includes(i)&&<option key={i} value={i}>{v.name} •• {v.last}</option>)}</select></label>
        <dl><div><dt>{bank?"Account":"Card"} number</dt><dd>••••　••••　••••　{source.last}</dd></div>
        {!bank&&<div><dt>Expiration / security code</dt><dd>12/30　·　•••</dd></div>}<div><dt>Billing address</dt><dd>18 Harbor Lane ·  City</dd></div></dl>
        <button className={s.primary} onClick={()=>{link(index);setLast(sourceName);setStep("done")}}>Link {bank?"bank":"card"}</button></>}
      </>:
    title==="PayPal balance"?<><h1>PayPal balance</h1><output>{currency(config.primaryValue)}</output>
      <button className={s.primary} onClick={()=>onAction("Transfer money")}>Transfer</button>
      {choice("Add money",()=>onAction("Add money"),<Plus/>)}<h2>Recent activity</h2>{rows}{choice("All activity",activity,<ArrowRight/>)}</>:
    sourceDetail?<><h1>Payment method</h1><Plastic source={sources[Number(title.slice(7))]}/><p>Linked to your  wallet</p><button className={s.primary} onClick={close}>Done</button></>:
    transfer&&step==="start"?<><h1>Transfer money</h1><label>Destination<select value={index} onChange={e=>select(Number(e.target.value))}>{linked.map(i=><option key={i} value={i}>{sources[i].name} •• {sources[i].last}</option>)}</select></label>
      <h2>Delivery</h2>{["Standard · 1–3 business days","Instant · usually in minutes"].map((v,i)=><button className={s.method} key={v} aria-pressed={instant===!!i} onClick={()=>setInstant(!!i)}>{v}<small>{i?currency(1)+"  fee":"No fee"}</small></button>)}
      <button className={s.primary} onClick={()=>setStep("amount")}>Next</button></>:
    step==="review"?<><h1>Review {transfer?"transfer":"top-up"}</h1><output>{currency(amount)}</output><dl>
      <div><dt>{transfer?"To":"From"}</dt><dd>{sourceName}</dd></div><div><dt>Fee</dt><dd>{currency(fee)}</dd></div>
      <div><dt>Balance after</dt><dd>{currency(config.primaryValue+(transfer?-amount-fee:amount))}</dd></div></dl>
      <button className={s.primary} disabled={!valid} onClick={confirm}>Confirm {transfer?"transfer":"top-up"}</button></>:
    <><h1>{adding?"Add money":"Enter the amount"}</h1><output>{currency(amount)}</output><p>Available · {currency(config.primaryValue)}</p>
      {adding&&<label>From<select value={index} onChange={e=>select(Number(e.target.value))}>{linked.map(i=><option value={i} key={i}>{sources[i].name} •• {sources[i].last}</option>)}</select></label>}
      <div className={s.pad}>{["1","2","3","4","5","6","7","8","9",".","0","Delete"].map(key=><button aria-label={key} key={key} onClick={()=>{const next=key==="Delete"?input.slice(0,-1):input+key;if(/^\d{0,8}(\.\d{0,2})?$/.test(next))enter(next)}}>{key==="Delete"?<Delete/>:key}</button>)}</div>
      <button className={s.primary} disabled={!valid} onClick={()=>setStep("review")}>{amount&&!valid?"Amount exceeds limit":"Review"}</button></>}
  </div>;
}
