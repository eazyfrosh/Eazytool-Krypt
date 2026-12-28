import { useSimulatorAlerts } from "./simulator-alerts";
import {useState, type ReactNode} from "react";
import {ArrowLeft, Check, Info} from "lucide-react";
import type {DashboardConfig} from "@/templates/dashboard-studio/types";
import {portfolioItems,tokenValues,editToken} from "@/templates/dashboard-studio/portfolio";
import type {SaveChanges} from "./prism-settings";
import s from "./prism-send.module.css";

type Props={asset:ReturnType<typeof portfolioItems>[number];amount:number;icon:ReactNode;config:DashboardConfig;save:SaveChanges;back:()=>void;done:()=>void};
export function PrismSend({asset,amount,icon,config,save,back,done}:Props){
  const alerts = useSimulatorAlerts();
  const [recipient,setRecipient]=useState("sample_"+asset.symbol.toLowerCase()+"_39rfG4uDmWB6P8qp");
  const [note,setNote]=useState("");
  const [editing,edit]=useState(false);
  const [feeInfo,explain]=useState(false);
  const [help,learn]=useState(false);
  const [sent,finish]=useState(false);
  const [confirm,ask]=useState(false);
  const [error,setError]=useState("");
  const fee=asset.symbol==="BTC" ? 0.56 : 0.10;
  const total=Math.round((amount+fee)*100)/100;
  const money=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:config.currency});
  const quantity=amount/asset.value;
  const limit=config.prismPreferences?.limit??5000;
  const issue=!recipient.trim()?"Enter a practice recipient.":total>limit?"Total exceeds your "+money(limit)+" send limit.":total>config.primaryValue||total>asset.units*asset.value?"Insufficient "+asset.symbol+" for the amount and network fee.":"";
  function send(){
    if(issue||sent)return;
    if(config.prismPreferences?.flags?.confirm&&!confirm){ask(true);return}
    const token=editToken(tokenValues(asset,config),"balance",Math.max(0,asset.units*asset.value-total));
    const entry={recipient:recipient.trim(),symbol:asset.symbol,note:note.trim(),time:Date.now(),total:money(total)};
    if(!save({primaryValue:Math.round((config.primaryValue-total)*100)/100,
      tokens:{...config.tokens,[asset.symbol]:token},prismTransfers:[entry,...(config.prismTransfers??[])]})){
      setError("Could not save the transaction. Check device storage.");return;
    }
    finish(true);
    alerts?.notify("Transfer complete", money(total) + " including the network fee");
  }
  if(sent)return <div className={s.done}><Check/><h1>Practice send complete</h1><p>{money(total)} including the network fee</p><p>No real assets moved.</p><button onClick={done}>Done</button></div>;
  return <div className={s.page}>
    <div className={s.body}>
      <button className={s.back} aria-label="Back to amount" onClick={back}><ArrowLeft/></button>
      <div className={s.icon}>{icon}</div>
      <h1>Send {amount.toFixed(2)} <span>{config.currency}</span></h1>
      <p>{quantity.toLocaleString("en-US",{maximumFractionDigits:8,minimumFractionDigits:8})} {asset.symbol}</p>
      <div className={s.note}><div>Note<small>{note||"Optional"}</small></div><button onClick={()=>edit(!editing)}>{editing?"Done":note?"Edit note":"Add note"}</button></div>
      {editing&&<input autoFocus aria-label="Note" value={note} maxLength={100} placeholder="Add a note" onChange={e=>setNote(e.target.value)}/>}
      <label>To<input aria-label="To" value={recipient} maxLength={100} autoCapitalize="none" spellCheck={false} onFocus={e=>e.target.select()} onChange={e=>{setRecipient(e.target.value);ask(false)}}/></label>
      <dl>
        <div><dt>Network</dt><dd>{asset.name}</dd></div>
        <div><dt><button aria-expanded={feeInfo} onClick={()=>explain(!feeInfo)}>Network fee <Info size={16}/></button></dt><dd>~{money(fee)}</dd></div>
        {feeInfo&&<div className={s.info}>A fixed practice fee is included in the total deducted from your holding.</div>}
        <div><dt>Send time</dt><dd>est. about 30 minutes</dd></div>
        <div><dt>Total</dt><dd>{money(total)}</dd></div>
      </dl>
    </div>
    <footer>
      {(issue||error)&&<p role="alert">{issue||error}</p>}
      <button className={s.send} disabled={!!issue} onClick={send}>{confirm?"Confirm practice send":"Send now"}</button>
      <p>Avoid scams and fraud. If you’re sending cryptocurrency at someone else’s request, stop immediately. <button aria-expanded={help} onClick={e=>{const btn=e.currentTarget;learn(!help);if(!help)requestAnimationFrame(()=>btn.parentElement?.parentElement?.scrollIntoView({block:"end"}))}}>{help?"Show less":"Learn more"}</button></p>
      {help&&<div className={s.info}>Check the recipient and network before sending. Use fictional addresses here. This simulator never broadcasts transfers.</div>}
    </footer>
  </div>
}
