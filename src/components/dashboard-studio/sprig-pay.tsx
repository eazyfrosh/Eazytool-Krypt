"use client";

import type { SprigEntry } from "@/schemas/dashboard-studio";
import { useState } from "react";
import { Check, ChevronDown, ChevronLeft, CircleUserRound, Scan, Clock, Bitcoin, TrendingUp, QrCode, Download, FileText, Search, X } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import s from "./sprig-pay.module.css";

import { contacts, findRecipients } from "./sprig-contacts";
const keys = ["1","2","3","4","5","6","7","8","9",".","0","<"];
type Props = {
  config:DashboardConfig;
  onProfile:()=>void;
  locked:boolean;
  toggleLock:()=>void;
  onNavigate:(screen:"Dashboard"|"Activity")=>void;
  onEntry:(entry:SprigEntry)=>boolean;
};
type Step = "amount" | "recipient" | "review" | "summary" | "confirmation" | "details";

export function CryptoPayScreen({config,onNavigate,onEntry,onProfile,locked,toggleLock}:Props){
  const [step,setStep]=useState<Step>("amount");
  const [tool,setTool]=useState<"Search"|"Scan"|"Card"|"Markets"|null>(null);
  const [filter,setFilter]=useState("");
  const [request,setRequest]=useState(false);
  const [digits,setDigits]=useState("");
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState<typeof contacts[number] | null>(null);
  const [note,setNote]=useState("");
  const [source,setSource]=useState(false);
  const [type,setType]=useState("Payment to");
  const [status,setStatus]=useState<SprigEntry["status"]>("Pending");
  const [day,setDay]=useState("Today");
  const [time,setTime]=useState("18:10");
  const [error,setError]=useState("");
  const currency = new Intl.NumberFormat("en-US",{style:"currency",currency:config.currency,useGrouping:false});
  const sign=currency.formatToParts(0).find(p=>p.type==="currency")?.value ?? "$";
  const amount=Number(digits);
  const value=currency.format(amount);
  const display=sign+(digits || "0");
  const balance=currency.format(config.primaryValue);
  const received=type==="Payment from";
  const results=tool==="Scan"?contacts:findRecipients(filter).suggestions;
  const {suggestions:matches,exact}=findRecipients(query);
  const recipient=selected ?? exact;
  const [hour,minute]=time.split(":");
  const when=day+" at "+(Number(hour)%12||12)+":"+minute+" "+(Number(hour)>=12?"PM":"AM");

  function press(key:string){
    setError("");
    if(key==="<") return setDigits(digits.slice(0,-1));
    const next=digits==="0" && key!=="."?key:!digits && key==="."?"0.":digits+key;
    if(/^\d{1,7}(\.\d{0,2})?$/.test(next)) setDigits(next);
  }
  function finish(){
    if(!selected || !time || step!=="review")return;
    if(!request && !received && status==="Completed" && amount>config.primaryValue){
      setError("This exceeds the practice balance of "+balance+".");
      return;
    }
    const date = new Date();
    if(day==="Yesterday") date.setDate(date.getDate()-1);
    date.setHours(Number(hour),Number(minute),0,0);
    const saved=onEntry({
      name:type+" "+selected.name, value:received || request ? amount : -amount,
      status:request?"Pending":status, timestamp:date.getTime(), currency:config.currency, note,
    });
    if(!saved) return setError("Could not save this transaction. Check device storage and balance limits.");
    setStep("summary");
  }
  function reset(){
    setRequest(false);setStep("amount");setDigits("");setSelected(null);setQuery("");setNote("");setStatus("Pending");
    setType("Payment to");setSource(false);setDay("Today");setTime("18:10");setError("");
  }
  const close = (fn:()=>void)=><button className={s.close} aria-label="Close" onClick={fn}><X/></button>;
  const practice=<strong className={s.practice}>SprigPay simulation · No money moved</strong>;

  function start(isRequest:boolean){
    if(!amount) return setError("Enter an amount to continue.");
    setDigits(digits.replace(/\.$/,""));
    setRequest(isRequest);
    setTime(new Date().toTimeString().slice(0,5));
    setType(isRequest?"Request from":"Payment to");
    setStatus("Pending");
    setStep("recipient");
  }
  if(step==="amount")return <div className={s.pad} style={{background:config.backgroundColor==="#000000"?"linear-gradient(155deg,#126e50,#058753 59%,#116749)":config.backgroundColor}}>
    <div className={s.keypad} inert={!!tool}>
      <div className={s.tools}><strong className={s.brand}>SprigPay</strong>
        <button aria-label="Scan" onClick={()=>setTool("Scan")}><Scan strokeWidth={3}/></button>
        <button aria-label="Search" onClick={()=>{setFilter("");setTool("Search")}}><Search/></button>
        <button aria-label="Profile" onClick={onProfile}><CircleUserRound/></button>
      </div>
      <output aria-live="polite" style={{fontSize:"min(23cqw, 13cqh, "+(135/display.length)+"cqw)"}}>{display}</output>
      <p role="status">{error || selected?.tag}</p>
      <div className={s.keys}>{keys.map(key=><button key={key} aria-label={key==="<"?"Delete":key} onClick={()=>press(key)}>{key==="<"?<ChevronLeft strokeWidth={4}/>:key}</button>)}</div>
      <div className={s.actions}><button onClick={()=>start(true)}>Request</button><button onClick={()=>start(false)}>Pay</button></div>
      <nav className={s.tabs} aria-label="SprigPay tabs">
        <button aria-label="Wallet" onClick={()=>onNavigate("Dashboard")}><svg viewBox="0 0 24 24"><path d="M2 9 11 3q1-.6 2 0l9 6M5 12v8m7-8v8m7-8v8"/></svg></button>
        <button aria-label="Card" onClick={()=>setTool("Card")}><svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="16" rx="4"/><circle cx="9" cy="10" r="1" fill="currentColor"/></svg></button>
        <button aria-label="Payment keypad" aria-current="page" onClick={reset}><svg viewBox="0 0 24 24"><path d="M18 7c-2-3-11-4-11 1 0 4 10 3 10 8 0 4-8 5-12 1M14 3l.3-1M10 22l.4-2"/></svg></button>
        <button aria-label="Markets" onClick={()=>setTool("Markets")}><span><TrendingUp/><Bitcoin/></span></button>
        <button aria-label="Activity" onClick={()=>onNavigate("Activity")}><Clock/></button>
      </nav>
    </div>
    {tool && <div className={s.shade} onClick={()=>setTool(null)}>
      <section className={s.sheet} role="dialog" aria-label={tool} onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setTool(null)}}>
        {close(()=>setTool(null))}<h2>{tool}</h2>
        {tool==="Search" || tool==="Scan" ? <>
          {tool==="Search" ? <label>Find people<input autoFocus placeholder="Name or tag" value={filter} onChange={e=>setFilter(e.target.value)}/></label> :
            <p className={s.hint}>Choose a sample code to simulate a scan.</p>}
          {results.map(c=>
            <button key={c.tag} className={s.contact} onClick={()=>{setSelected(c);setQuery(c.tag);setError("");setTool(null)}}>
              {tool==="Scan"?<QrCode/>:<span className={s.avatar}>{c.name.replace(/^\$/, "")[0]?.toUpperCase()}</span>}<span>{c.name}<small>{c.name===c.tag?"Custom practice recipient":c.tag}</small></span></button>)}
          {!results.length && <p className={s.hint}>Enter a name or a cashtag with 1–32 letters, digits or underscores.</p>}
        </> : tool==="Card" ? <>
          <div className={s.demoCard}>SprigPay · Practice card<strong>•••• 1247</strong>{locked?"Locked":"Active"}</div>
          <button className={s.blue} onClick={toggleLock}>{locked?"Unlock":"Lock"} practice card</button>
        </> : <>
          <p className={s.hint}>Simulated market prices</p>
          {["Bitcoin · $63,180.24","Ethereum · $1,904.08","Solana · $77.86"].map(item=><p key={item} className={s.contact}><TrendingUp/>{item}</p>)}
        </>}
      </section>
    </div>}
  </div>;

  if(step==="recipient" || step==="review")return <div className={s.paper}>
    <div inert={step==="review"}>
      <header className={s.bar}>{close(()=>{setStep("amount");setSource(false);})}
        <button className={s.source} aria-expanded={source} onClick={()=>setSource(!source)}>{display}<small>Cash Balance <ChevronDown size={15}/></small></button>
        <button className={s.green} disabled={!recipient} onClick={()=>{if(recipient){setSelected(recipient);setQuery(recipient.tag);setSource(false);setStep("review");}}}>{request?"Request":"Pay"}</button>
      </header>
      {source && <button className={s.account} onClick={()=>setSource(false)}>Practice balance · {balance} <Check size={18}/></button>}
      <div className={s.field}><label htmlFor="sprig-to">{request?"From":"To"}</label><input id="sprig-to" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Name or $cashtag" value={query}
        data-picked={!!selected} onChange={e=>{setSelected(null);setQuery(e.target.value);}}/>
        <button aria-label="Show all contacts" onClick={()=>{setQuery("");setSelected(null);document.getElementById("sprig-to")?.focus();}}><Search size={20}/></button>
      </div>
      <div className={s.field}><label htmlFor="sprig-note">For</label><input id="sprig-note" placeholder="Add a note" maxLength={60} value={note} onChange={e=>setNote(e.target.value)}/></div>
      {!selected && <h3>Suggested</h3>}
      {matches.map(c=><button key={c.tag} className={s.contact} aria-pressed={selected?.tag===c.tag} onClick={()=>{setSelected(c);setQuery(c.tag);}}>
        <span className={s.avatar}>{c.name.replace(/^\$/, "")[0]?.toUpperCase()}</span><span>{c.name}<small>{c.name===c.tag?"Custom practice recipient":c.tag}</small></span>{selected?.tag===c.tag && <Check/>}</button>)}
      {!matches.length && <p className={s.hint}>Enter a cashtag with 1–32 letters, digits or underscores.</p>}
    </div>
    {step==="review" && <div className={s.shade} onClick={()=>{setError("");setStep("recipient");}}>
      <section className={s.sheet} role="dialog" aria-label="Payment simulation options" onClick={e=>e.stopPropagation()}>
        {close(()=>{setError("");setStep("recipient");})}<h2>{request?"Practice request":"Practice payment"}</h2>
        {request ? <p>Request {display} from {selected?.name}. Your balance will stay the same.</p> : <>
        <p>{display} · {selected?.tag}</p>
        <label>Type<select value={type} onChange={e=>{setType(e.target.value);setError("");}}><option>Payment to</option><option>Payment from</option></select></label>
        <label>Status<select aria-label="Status" value={status} onChange={e=>{setStatus(e.target.value as SprigEntry["status"]);setError("");}}><option>Pending</option><option>Completed</option><option>Failed</option></select></label></>}
        <label>Set Day<select value={day} onChange={e=>setDay(e.target.value)}><option>Today</option><option>Yesterday</option></select></label>
        <label>Set Time<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label>
        {error && <p role="alert">{error}</p>}
        <button className={s.blue} disabled={!time} onClick={finish}>Finish</button>
      </section>
    </div>}
  </div>;

  const summary=["SPRIGPAY PRACTICE EXERCISE","Simulation only. No money moved.",type+" "+selected?.name,
    "Practice amount: "+value,"Scenario: "+status,"Practice time: "+when,"Note: "+note].join("\n");
  const download=<a download="SprigPay-practice.txt" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(summary)} aria-label="Download practice summary"><Download/>Summary</a>;
  if(step==="confirmation")return <div className={s.confirm}>
    <span className={s.avatar}><Check/></span>
    <h2>Simulated {received?"receipt from":"payment to"} {selected?.name} · {display}</h2>
    {practice}
    <div className={s.controls}>{download}</div>
    <button className={s.green} onClick={reset}>Done</button>
  </div>;
  return <div className={s.result}>
    {close(step==="details"?()=>setStep("summary"):reset)}
    <span className={s.avatar}>{selected?.name.replace(/^\$/, "")[0]?.toUpperCase()}</span>
    <h2>{selected?.name}</h2><p>{type} {selected?.tag}</p>
    <div className={s.amount}>{practice}<b>{value}</b><p>{note}</p><p>{when}</p></div>
    <strong className={s.status} data-status={status}>Simulated · {request?"Request pending":status}</strong>
    {step==="details"?<dl>
      <dt>Practice amount</dt><dd>{value}</dd><dt>Source</dt><dd>Demo cash</dd>
      <dt>To</dt><dd>{received||request?config.profileName:selected?.name}</dd><dt>From</dt><dd>{received||request?selected?.name:config.profileName}</dd>
    </dl>:<div className={s.controls}>
      <button aria-label="Receipt details" onClick={()=>setStep("details")}><FileText/></button>
      {status==="Completed" && <button aria-label="Confirmation" onClick={()=>setStep("confirmation")}><Check/></button>}
      {download}
    </div>}
    <button className={s.done} onClick={reset}>Done</button>
  </div>;
}
