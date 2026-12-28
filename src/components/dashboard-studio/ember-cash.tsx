"use client";
import {useState} from "react";
import {ArrowDownLeft, ArrowUpRight, Check, ChevronLeft, ChevronRight, X} from "lucide-react";
import { useSimulatorAlerts } from "./simulator-alerts";
import s from "./commerce-wallet.module.css";

export type CashEntry = {person:string; amount:number; request:boolean};
type Props = {
  brunch:boolean; dismiss:()=>void;
  balance:number;
  money:(value:number)=>string;
  edit?:()=>void;
  entries:CashEntry[];
  record:(entry:CashEntry)=>void;
};

export function EmberCash({brunch,dismiss,balance,money,edit,entries,record}:Props){
  const alerts = useSimulatorAlerts();
  const [open,setOpen]=useState(false);
  const [request,setRequest]=useState(false);
  const [person,setPerson]=useState("");
  const [amount,setAmount]=useState("");

  const [payingBrunch,setPayingBrunch]=useState(false);
  const [review,setReview]=useState(false);
  const [notice,setNotice]=useState("");
  const [completed,setCompleted]=useState<CashEntry|null>(null);
  const [completedAt,setCompletedAt]=useState("");
  const value=Number(amount);
  const valid=person.trim().length>0 && /^\d{1,8}(\.\d{1,2})?$/.test(amount) && value>0 && (request||value<=balance);
  function start(invite:boolean){
    setPerson(invite?"Liz Dizon":"");setAmount(invite?"37.24":"");setPayingBrunch(invite);
    setRequest(false);setReview(false);setNotice("");setOpen(true);
  }
  function confirm(){
    if(!valid)return;
    record({person:person.trim(),amount:value,request});
    if (!request) alerts?.notify("Payment complete", money(value));
    if(payingBrunch&&!request&&person.trim()==="Liz Dizon"&&value===37.24)dismiss();
    setOpen(false);
    if(request)setNotice("Payment request added");
    else {setCompleted({person:person.trim(),amount:value,request:false});setCompletedAt(new Date().toLocaleString("en-US",{month:"numeric",day:"numeric",year:"2-digit",hour:"numeric",minute:"2-digit"}));}
  }
  if(completed)return <section className={s.receipt}>
    <button className={s.receiptBack} aria-label="Back to wallet" onClick={()=>setCompleted(null)}><ChevronLeft/></button>
    <div className={s.receiptHero}><strong>{money(completed.amount)}</strong><span>To {completed.person}</span><span>{completedAt}</span></div>
    <section className={s.receiptCard}><strong>Status: Completed</strong><span>Sent to {completed.person}</span><hr/><strong>Sent <b>{money(completed.amount)}</b></strong></section>
    <button className={s.sendAgain} onClick={()=>{setPerson(completed.person);setAmount("");setRequest(false);setReview(false);setPayingBrunch(false);setCompleted(null);setOpen(true)}}>Send Again</button>
    <section className={s.receiptId}><span>Transaction ID</span><strong>EMB-{Date.now().toString(36).toUpperCase()}</strong></section>
  </section>;
  return <>
    <section className={s.cashStrip}>
      <div><small>Cash balance</small><button data-editable={!!edit} onClick={edit??(()=>start(false))}>{money(balance)}</button></div>
      <button onClick={()=>start(false)}>Send or Request</button>
    </section>
    {notice&&<p className={s.notice} role="status"><Check size={15}/>{notice}</p>}
    {brunch&&<section className={s.invite}>
      <div><i>LD</i><span><strong>Liz Dizon</strong><b>Requested {money(37.24)}</b><small>Sunday brunch · Expires tomorrow</small></span>
        <button aria-label="Dismiss request" onClick={()=>dismiss()}><X size={15}/></button></div>
      <button onClick={()=>start(true)}>Send money <ChevronRight size={16}/></button>
    </section>}
    {open&&<div className={s.overlay} onClick={()=>setOpen(false)}><section role="dialog" aria-label="Send or request" className={s.panel} onClick={e=>e.stopPropagation()}>
      <button className={s.close} aria-label="Close" onClick={()=>setOpen(false)}><X size={18}/></button>
      <h2>{review?"Review payment":"Send or request"}</h2>
      {review?<><div className={s.balance}>{money(value)}</div><p>{request?"Request from":"Send to"} {person}</p></>:
        <><div className={s.mode}>{["Send","Request"].map((t,i)=><button key={t} aria-pressed={request===!!i} onClick={()=>setRequest(!!i)}>{t}</button>)}</div>
          <label className={s.cashField}>Recipient<input value={person} placeholder="Name or tag" maxLength={40} onChange={e=>setPerson(e.target.value)}/></label>
          <label className={s.cashField}>Amount<input inputMode="decimal" value={amount} placeholder="0.00" onChange={e=>setAmount(e.target.value)}/></label>
          <p>{!request&&value>balance?"Insufficient cash balance":"Available · "+money(balance)}</p></>}
      <div className={s.actions}><button disabled={!valid} onClick={()=>review?confirm():setReview(true)}>{review?(request?"Request money":"Send payment"):"Review"}</button>
        {review&&<button onClick={()=>setReview(false)}>Edit</button>}</div>
    </section></div>}
    {entries.length>0&&<CashRows entries={entries.slice(0,3)} money={money}/>}
  </>;
}

export function CashRows({entries,money}:{entries:CashEntry[];money:(n:number)=>string}){
  const [detail,select]=useState<CashEntry|null>(null);
  return <section className={s.panel}><h2>Wallet activity</h2>{entries.map((item,i)=><button key={i} className={s.row} onClick={()=>select(item)}>
    <span className={s.cashIcon}>{item.request?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</span>
    <span className={s.label}>{item.person}<small>{item.request?"Requested · Pending":"Sent · Complete"}</small></span>{money(item.amount)}</button>)}
    {detail&&<div className={s.overlay} onClick={()=>select(null)}><section role="dialog" aria-label="Transaction details" className={s.panel} onClick={e=>e.stopPropagation()}>
      <button className={s.close} aria-label="Close" onClick={()=>select(null)}><X/></button><h2>{detail.request?"Request pending":"Payment complete"}</h2>
      <div className={s.balance}>{money(detail.amount)}</div><p>{detail.person} · Embercard Cash</p></section></div>}
  </section>;
}
