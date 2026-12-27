"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Bitcoin, Check, ChevronLeft, ChevronRight, CircleUserRound, Clock, CreditCard, Delete, DollarSign, Leaf, Search, Sprout, Wallet } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import type { SprigEntry } from "@/schemas/dashboard-studio";
import s from "./sprig-money.module.css";

type Tab = "Dashboard" | "Activity" | "Pay";
type Props = {
  config: DashboardConfig;
  tab: Tab;
  navigate: (tab: Tab) => void;
  action: (name:string)=>void;
  saveReload?: (enabled:boolean)=>boolean;
  profile: () => void;
  editBalance?: () => void;
  record: (entry: SprigEntry) => boolean;
};
const sample: SprigEntry[] = [
  {name:"Riley Foster",status:"Pending",value:-30,currency:"USD",timestamp:1722535500000},
  {name:"Add money",status:"Completed",value:60,currency:"USD",timestamp:1721915700000,note:"Demo debit •• 9564"}
];

export function SprigMoney({config,tab,navigate,profile,editBalance,record,action,saveReload}:Props) {
  const [hidden,hide]=useState(false);
  const [page,setPage]=useState("");
  const [digits,setDigits]=useState("");
  const [problem,setProblem]=useState("");
  const [query,setQuery]=useState("");
  const [receipt,setReceipt]=useState<SprigEntry|null>(null);
  const entries=[...(config.sprigHistory??[]),...sample];
  const money=(n:number,currency=config.currency)=>new Intl.NumberFormat("en-US",{style:"currency",currency}).format(n);
  const short=(n:number)=>money(n).replace(/\.00$/,"");
  const activity=tab==="Activity";
  const isAmount=page==="Add money"||page==="Withdraw";
  const amount=Number(digits)||0;
  const valid=amount>0&&(page==="Withdraw"?amount<=config.primaryValue:amount+config.primaryValue<=100000000);
  const time=(entry:SprigEntry)=>new Date(entry.timestamp).toLocaleString(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
  function go(next:string){setDigits("");setProblem("");setPage(next)}
  function switchTab(next:Tab){go("");setQuery("");navigate(next)}
  function key(k:string){
    const next=k==="Delete"?digits.slice(0,-1):digits+k;
    if(/^\d{0,9}(\.\d{0,2})?$/.test(next))setDigits(next.replace(/^0+(?=\d)/,""));
  }
  function finish(){
    if(!valid)return;
    const entry:SprigEntry={name:page,value:page==="Withdraw"?-amount:amount,currency:config.currency,
      timestamp:Date.now(),status:"Completed",note:"Demo debit •• 9564"};
    if(!record(entry)){setProblem("Unable to save this transaction. Try again.");return}
    setReceipt(entry);go("Complete");
  }
  const detail=(entry:SprigEntry)=>{setReceipt(entry);go("Transaction details")};
  const row=(label:string,description:string,click:()=>void)=><button className={s.row} onClick={click}><span><b>{label}</b><small>{description}</small></span><ChevronRight size={18}/></button>;
  const matches=entries.filter(e=>(e.name+" "+e.status+" "+money(e.value,e.currency)+" "+(e.note??"")).toLowerCase().includes(query.toLowerCase()));
  return <div className={s.app}>
    <header>{page?<button aria-label="Back" onClick={()=>go("")}><ChevronLeft/></button>:<Leaf/>}<strong>SprigPay</strong><button aria-label="Profile" onClick={profile}><CircleUserRound/></button></header>
    <main key={page+tab}>
      {!page&&!activity&&<>
        <h1>Money</h1>
        <section className={s.cash}><span>Cash balance <button className={s.hide} onClick={()=>hide(!hidden)}>{hidden?"Show":"Hide"}</button></span><button data-editable={!!editBalance} onClick={editBalance??(()=>go("Cash balance"))}>{hidden&&!editBalance?"••••":money(config.primaryValue)}</button>
          <small>Account •• 1617　 Routing •• 488</small>
          <div><button onClick={()=>go("Add money")}><ArrowDownLeft/>Add money</button><button onClick={()=>go("Withdraw")}><ArrowUpRight/>Withdraw</button></div>
        </section>
        {row("Paychecks","Direct deposit",()=>go("Paychecks"))}
        <h2>Save & invest</h2>
        <div className={s.tiles}><button onClick={()=>go("Savings")}><Sprout/>Savings<strong>{short(124000)}</strong><small>Example portfolio</small></button><button onClick={()=>go("Bitcoin")}><Bitcoin/>Bitcoin<strong>+1.21%</strong><small>Today · demo market</small></button></div>
        <h2>Explore</h2>{row("Automatic top-ups",config.sprigReload?"On":"Off",()=>go("Automatic top-ups"))}{row("SprigPay rewards","Earn status",()=>action("Earn status"))}{row("SprigPay Mobile","Explore the mobile plan",()=>action("Mobile plan offer"))}{row("Your activity","Payments and deposits",()=>switchTab("Activity"))}
      </>}
      {!page&&activity&&<>
        <h1>Activity</h1><label className={s.search}><Search size={19}/><input placeholder="Search transactions" aria-label="Search transactions" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        {["Pending","Recent"].map(group=>{
          const list=matches.filter(e=>(e.status==="Pending")===(group==="Pending"));
          return list.length>0&&<section key={group}><h2>{group}</h2>{list.map((e,i)=><button className={s.entry} key={e.timestamp+"-"+i} onClick={()=>detail(e)}>
            <i>{e.value>=0?<ArrowDownLeft/>:<ArrowUpRight/>}</i><span><b>{e.name}</b><small>{time(e)}</small></span><strong>{e.value>0?"+":""}{money(e.value,e.currency)}</strong>
          </button>)}</section>
        })}
        {!matches.length&&<p>No matching transactions</p>}
      </>}
      {isAmount&&<div className={s.pad}><h2>{page}</h2><output>{short(amount)}{digits.endsWith(".")?".":""}</output>
        <small>{page==="Withdraw"?"Available "+money(config.primaryValue):"From demo debit •• 9564"}</small>
        <div>{["1","2","3","4","5","6","7","8","9",".","0","Delete"].map(k=><button key={k} aria-label={k} onClick={()=>key(k)}>{k==="Delete"?<Delete/>:k}</button>)}</div>
        {problem&&<p role="alert">{problem}</p>}<button className={s.primary} disabled={!valid} onClick={finish}>{page==="Add money"?"Add":"Withdraw"}</button>
      </div>}
      {page==="Complete"&&receipt&&<section className={s.done}><i><Check/></i><h1>You {receipt.value>0?"added":"withdrew"} {short(Math.abs(receipt.value))}</h1><p>Your cash balance is {money(config.primaryValue)}.</p>
        {receipt.name==="Add money"&&row("Add money automatically",config.sprigReload?"Manage top-ups":"Get started",()=>go("Automatic top-ups"))}
        {row("Transaction details",time(receipt),()=>detail(receipt))}
        <button className={s.primary} onClick={()=>go("")}>Done</button></section>}
      {page==="Transaction details"&&receipt&&<section className={s.done}><i><DollarSign/></i><h1>{receipt.name}</h1><p>{time(receipt)}</p>
        <h2>{receipt.value>0?"+":""}{money(receipt.value,receipt.currency)}</h2><h3>Transaction details</h3>
        <dl>{[["Status",receipt.status],["Transferred from",receipt.value>0?(receipt.note||receipt.name):"Cash balance"],["Transferred to",receipt.value>0?"Cash balance":receipt.name==="Withdraw"?"Demo debit •• 9564":receipt.name]].map(([l,v])=><div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl></section>}
      {page==="Automatic top-ups"&&<><h1>Automatic top-ups</h1><section className={s.info}><Sprout/><h2>{short(100)} per top-up</h2><p>After a completed payment or withdrawal takes your balance below {short(50)}, add {short(100)} from your demo debit card.</p></section>
        {saveReload?<button className={s.primary} onClick={()=>{if(saveReload(!config.sprigReload))go("");else setProblem("Could not save this setting.")}}>{config.sprigReload?"Turn off":"Enable automatic top-ups"}</button>:<p>Open Play Mode to change this setting.</p>}
        {problem&&<p role="alert">{problem}</p>}</>}
      {["Cash balance","Paychecks","Savings","Bitcoin","Card"].includes(page)&&<><h1>{page}</h1><section className={s.info}>{page==="Cash balance"?money(config.primaryValue):page==="Savings"?short(124000):page==="Bitcoin"?"+1.21% today":page==="Card"?"SprigPay debit •• 9564":"Direct deposit"}<p>{page==="Savings"?"Sample savings balance":page==="Bitcoin"?"Simulated daily price change":page==="Card"?"Demo payment method":"Account •• 1617　Routing •• 488"}</p></section>{row("View activity","Payments and deposits",()=>switchTab("Activity"))}</>}
    </main>
    {!page&&<nav aria-label="SprigPay sections">{[[Wallet,"Money"],[CreditCard,"Card"],[DollarSign,"Pay"],[Search,"Search"],[Clock,"Activity"]].map((pair,i)=>{
      const Icon=pair[0] as typeof Wallet;const label=String(pair[1]);return <button key={label} aria-label={label} aria-current={!activity&&i===0||activity&&i===4?"page":undefined} onClick={()=>i===1?go("Card"):switchTab(i===2?"Pay":i>=3?"Activity":"Dashboard")}><Icon size={20}/>{label}</button>;
    })}</nav>}
  </div>;
}
