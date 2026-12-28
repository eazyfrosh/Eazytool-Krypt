import { useSimulatorAlerts } from "./simulator-alerts";
import {useState,type ReactNode} from "react";
import {ArrowLeft,Check} from "lucide-react";
import type {DashboardConfig} from "@/templates/dashboard-studio/types";
import type {SaveChanges} from "./prism-settings";
import {orderPatch,quoteOrder,type Asset,type OrderMode} from "./prism-order";
import s from "./prism-send.module.css";

type Props={mode:OrderMode;asset:Asset;amount:number;icon:ReactNode;config:DashboardConfig;save:SaveChanges;back:()=>void;done:()=>void};
export function PrismOrderReview({mode,asset,amount,icon,config,save,back,done}:Props){
  const alerts = useSimulatorAlerts();
  const [sender,setSender]=useState("Practice wallet");
  const [note,setNote]=useState("");
  const [error,setError]=useState("");
  const [completed,setCompleted]=useState("");
  const receive=mode==="Receive";
  const sell=mode==="Sell";
  const bank=config.prismPreferences?.flags?.bank?"Cedar checking •• 1024":"Practice bank";
  const quote=quoteOrder(config,asset,mode,amount);
  const money=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:config.currency});
  const units=quote.quantity.toLocaleString("en-US",{maximumSignificantDigits:10})+" "+asset.symbol;
  const issue=quote.issue||(receive&&!sender.trim()?"Enter a practice sender.":"");
  function submit(){
    if(issue||completed)return;
    const patch=orderPatch(config,asset,mode,amount,receive?sender:bank,note);
    if(!patch||!save(patch))return setError("Could not save this order. Check your device storage and try again.");
    setCompleted(units);
    alerts?.notify(sell ? "Sale complete" : receive ? "Deposit complete" : "Purchase complete", units);
  }
  if(completed)return <div className={s.done}>
    <Check/><h1>{sell?"Sale":receive?"Deposit":"Purchase"} complete</h1>
    <p>{completed} {sell?"removed from":"added to"} your simulated holdings.</p>
    <p>Portfolio balance · {money(config.primaryValue)}</p><button onClick={done}>Done</button>
  </div>;
  return <div className={s.page}>
    <div className={s.body}>
      <button className={s.back} aria-label="Back to amount" onClick={back}><ArrowLeft/></button>
      <div className={s.icon}>{icon}</div>
      <h1>{mode} {amount.toFixed(2)} <span>{config.currency}</span></h1>
      <p>{units}</p>
      <dl>
        {receive?<><div><dt>Network</dt><dd>{asset.name}</dd></div>
          <div><dt>Receive at</dt><dd>demo_{asset.symbol.toLowerCase()}_prismbay</dd></div></>:
          <div><dt>{sell?"Deposit to":"Pay with"}</dt><dd>{bank}</dd></div>}
        <div><dt>{asset.name} price</dt><dd>{asset.value.toLocaleString("en-US",{style:"currency",currency:config.currency,maximumFractionDigits:12})}</dd></div>
        <div><dt>Current holding</dt><dd>{money(quote.held)}</dd></div>
        {!quote.issue&&<div><dt>New holding</dt><dd>{money(quote.remaining)}</dd></div>}
        {!quote.issue&&<div><dt>New portfolio balance</dt><dd>{money(quote.primaryValue)}</dd></div>}
      </dl>
      {receive&&<label className={s.entry}>From<input value={sender} maxLength={100} onChange={e=>setSender(e.target.value)}/></label>}
      <label className={s.entry}>Note<input placeholder="Optional" maxLength={100} value={note} onChange={e=>setNote(e.target.value)}/></label>
    </div>
    <footer>
      {(issue||error)&&<p role="alert">{issue||error}</p>}
      <button className={s.send} disabled={!!issue} onClick={submit}>{receive?"Simulate receipt":"Confirm "+mode.toLowerCase()}</button>
      <p>Simulation only. No real funds move and no trading fees apply.</p>
    </footer>
  </div>
}
