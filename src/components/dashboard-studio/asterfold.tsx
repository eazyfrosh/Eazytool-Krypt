"use client";

import { useSimulatorActivity } from "./simulator-activity";
import { bankPaymentsSchema } from "@/schemas/simulator-activity";
import { useSimulatorAlerts } from "./simulator-alerts";
import {useEffect,useState,type ReactNode,type CSSProperties} from "react";
import {BatteryLow,BriefcaseBusiness,ChartNoAxesCombined,Check,ChevronDown,ChevronLeft,ChevronRight,CircleDollarSign,CircleEllipsis,CircleUserRound,CreditCard,Ellipsis,Info,Landmark,MessagesSquare,NotebookPen,PiggyBank,Plus,Receipt,ScanFace,Signal,Wallet,WalletCards,X} from "lucide-react";
import type {DashboardConfig, EditTarget} from "@/templates/dashboard-studio/types";
import {Review,NewSale} from "./asterfold-sales";
import {Confirmation,type Payment} from "./asterfold-confirmation";
import s from "./asterfold.module.css";

type Page="Dashboard"|"PayTransfer"|"Plan"|"Benefits"|"Menu"|"Investments";
type Props={
  config:DashboardConfig;editMode:boolean;skipIntro:boolean;onEditField?:(key:EditTarget)=>void;
  render:(page:Page,config:DashboardConfig,action:(title:string)=>void,other:string,back:()=>void,adjust:(value:number)=>boolean)=>ReactNode;
};
const exchangeNavigation=[
  ["Dashboard","Accounts",Wallet],["PayTransfer","Pay & transfer",CircleDollarSign],
  ["Plan","Plan & track",NotebookPen],["Investments","Investments",ChartNoAxesCombined]
] as const;
const products=[
  ["Credit cards",CreditCard,"Review your card and rewards."],
  ["Checking account",WalletCards,"Manage payments and deposits from your account."],
  ["Savings and CDs",PiggyBank,"Plan your savings and review your goals."],
  ["Business",BriefcaseBusiness,"Explore Chase Bank business tools."]
] as const;
const names=["TOTAL CHECKING (...5051)","CHASE BANK SECURE BANKING (...6350)"];
const payees=["Visa 5816","Jordan","Sam","Morgan","Taylor","Casey"];
const samples=[
  [["PAYMENT TO LUNA ·  6017",45],["PAYMENT TO LUNA ·  7958",60],["PAYMENT TO UNCLE PACO ·  3341",30],["NORTH CAFE ·  2031",4]],
  [["PAYMENT TO MAR ·  5440",12],["BOOKSTORE ·  4320",8]]
] as const;
type Screen="review"|"sale"|"home"|"account"|"payment"|"success";
export function ExchangeHome({config,editMode,onEditField,skipIntro,render}:Props){
  const [intro,stage]=useState(skipIntro?0:1);
  const [tab,setTab]=useState<Page>("Dashboard");
  const [screen,setScreen]=useState<Screen>("home");
  const [other,setOther]=useState("");
  const [sheet,show]=useState("");
  const [selected,select]=useState<number|null>(null);
  const [expanded,expand]=useState(false);
  const [all,setAll]=useState(false);
  const [source,setSource]=useState(0);
  const [target,setTarget]=useState(payees[0]);
  const [input,setInput]=useState("");
  const [memo,setMemo]=useState("");
  const [date,setDate]=useState(new Date());
  const alerts = useSimulatorAlerts();
  const [payments, record] = useSimulatorActivity("crypto-exchange.payments", bankPaymentsSchema, []);
  const [receipt,setReceipt]=useState<Payment|null>(null);
  useEffect(()=>{
    if(!intro||skipIntro)return;
    const timer=setTimeout(()=>stage(intro===1?2:0),intro===1?1400:1550);
    return ()=>clearTimeout(timer);
  },[intro,skipIntro]);
  const balances=payments.reduce((values,p)=>{
    values[p.source]+=p.sale||p.deposit?p.amount:-p.amount;
    if(p.destination!==undefined)values[p.destination]+=p.amount;
    return values;
  },[config.primaryValue,config.secondaryValue]).map(n=>Math.round(n*100)/100);
  const money=(n:number)=>n.toLocaleString("en-US",{style:"currency",currency:config.currency});
  const currentConfig={...config,primaryValue:balances[0],secondaryValue:balances[1]};
  const index=selected??0;
  const amount=Number(input);
  const valid=amount>0&&amount<=balances[source]&&/^\d+(\.\d{1,2})?$/.test(input);
  const go=(next:Page)=>{
    select(null);setOther("");show("");setScreen("home");setTab(next);
  };
  const openAccount=(i:number)=>{select(i);expand(false);setAll(false);show("");setScreen("account")};
  function action(title:string){
    if(/^(Pay a bill|Send money|Transfer between|Wire transfer)| recipient$/.test(title)){
      const contact=["JD","SM","MO","TY","CR"].indexOf(title.slice(0,2));
      setTarget(title.startsWith("Transfer")?"internal":title.startsWith("Send")?"Jordan":payees[contact+1]);
      setSource(index);setInput("");setMemo("");show("");setScreen("payment");
    }else setOther(title);
  }
  function sale(){show("");select(null);setTab("Dashboard");setScreen("sale")}
  function complete(item:Payment) {
    if (!record(previous => [item, ...previous])) return;
    setReceipt(item);
    setScreen("success");
    alerts?.notify(item.sale ? "Sale complete" : item.destination === undefined ? "Payment complete" : "Transfer complete", money(item.amount));
  }
  function adjust(value: number) {
    const deposit = value > 0;
    const item: Payment = {
      deposit, source: 0, amount: Math.abs(value), memo: "",
      payee: deposit ? "Deposit" : "Withdrawal",
      date: new Date().toLocaleDateString(),
      reference: "ASTER-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
    };
    const saved = record(previous => [item, ...previous]);
    if (saved) alerts?.notify(deposit ? "Cash added" : "Withdrawal complete", money(item.amount));
    return saved;
  }
  function pay(){
    if(!valid)return;
    const now=new Date();
    const destination=target==="internal"?1-source:undefined;
    const item:Payment={amount,memo,source,destination,payee:destination===undefined?target:names[destination],
      date:date.toLocaleDateString("en-US",{month:"2-digit",day:"2-digit",year:"numeric"}),
      reference:"-"+String(now.getTime()).slice(-10)};
    complete(item);
  }
  const balance=(i:number)=><button className={s.amount} data-editable={editMode} onClick={()=>editMode?onEditField?.(i?"secondaryValue":"primaryValue"):openAccount(i)}>
    {money(balances[i])}<small>Available balance</small></button>;
  const row=(label:string,click:()=>void)=><button className={s.row} onClick={click}>{label}<ChevronRight size={16}/></button>;
  const profile=<button aria-label="Profile" className={s.profile} onClick={()=>go("Menu")}><CircleUserRound/></button>;
  const history=payments.filter(p=>p.source===index||p.destination===index);
  const showIntro=!!intro&&!skipIntro;
  const success=screen==="success"&&receipt;
  const account=screen==="account";
  const home=screen==="home"&&tab==="Dashboard"&&!other;
  const tabs=screen==="home"&&!other;
  const back=()=>{if(other)setOther("");else if(screen==="payment"&&selected!==null)setScreen("account");else go("Dashboard")};
  const header=<div className={s.toolbar}>
    {home?<><button aria-label="Messages" onClick={()=>show("Messages")}><MessagesSquare/></button><button aria-label="Add product" onClick={()=>show("Products")}><WalletCards/><Plus size={12}/></button></>:
      <button aria-label="Back" onClick={back}><ChevronLeft/></button>}
    {profile}
  </div>;
  return <div className={s.app} lang="en" style={{"--blue":config.accentColor,"--paper":config.backgroundColor} as CSSProperties}>
    {!success&&screen!=="review"&&<div style={screen==="sale"?{background:"#0059a5",color:"white"}:undefined} className={s.status} data-intro={showIntro}><b>6:12</b><Signal size={18} strokeWidth={3}/> LTE <BatteryLow size={23}/></div>}
    {showIntro?<div className={s.intro} data-login={intro===2}>
      <button aria-label="Entrar a Chase Bank" onClick={()=>stage(0)}>CHASE BANK <Landmark/></button>
      {intro===2&&<>
        <section><small>Practice user</small><p>{config.profileName}</p><small>Sample access</small><p>•••••••• <ScanFace/></p>
          <div>Remember me <Check size={15}/> <span>Use identifier</span></div>
          <button onClick={()=>stage(0)}>Sign in</button>
          <small>Simulation · No real credentials</small>
        </section>
        <aside><ScanFace size={40}/>Practice access</aside>
      </>}
    </div>:<>
      <div className={s.content} inert={!!sheet}>
        {(home||account||screen==="payment"||tab==="Investments"&&!other&&!success)&&header}
        <div key={screen+tab+other} className={s.scroll}>
          {success?<Confirmation payment={receipt} amount={money(receipt.amount)} from={receipt.sale?" card 5816":"CHASE BANK BANK "+(receipt.source?"6350":"5051")} done={()=>{setTab("Dashboard");openAccount(selected??receipt.source)}}/>:
          screen==="sale"?<NewSale money={money} exit={()=>go("Dashboard")} finish={(value,description)=>complete({
            sale:true,source:0,amount:value,memo:description,payee:"Chase Bank Business 5051",
            date:new Date().toLocaleDateString("en-US",{month:"2-digit",day:"2-digit",year:"numeric"}),
            reference:"-"+String(Date.now()).slice(-10)
          })}/>:
          screen==="review"?<Review recipient={target==="internal"?names[1-source]:target}
            sender={config.profileName} amount={money(amount)} from={names[source]} memo={memo} date={date}
            back={()=>setScreen("payment")} cancel={()=>go("Dashboard")} send={pay} valid={valid}/>:
          screen==="payment"?<form className={s.form} onSubmit={e=>{e.preventDefault();if(valid){setDate(new Date());setScreen("review")}}}>
            <h1>{target==="internal"?"Transfer money":"Make a payment"}</h1>
            <label>From<select value={source} onChange={e=>setSource(Number(e.target.value))}>{names.map((n,i)=><option value={i} key={n}>{n}</option>)}</select></label>
            <p>Available balance · {money(balances[source])}</p>
            <label>To<select value={target} onChange={e=>setTarget(e.target.value)}>{payees.map(n=><option key={n}>{n}</option>)}<option value="internal">{names[1-source]}</option></select></label>
            <label >Amount ({config.currency})<input required placeholder="0.00" inputMode="decimal" value={input} onChange={e=>setInput(e.target.value.replace(",","."))}/></label>
            {input&&!valid&&<p role="alert">{amount>balances[source]?"Insufficient balance":"Enter a valid amount"}</p>}
            <label>Memo<input maxLength={80} value={memo} placeholder="Optional" onChange={e=>setMemo(e.target.value)}/></label>
            <button disabled={!valid}>Review</button>
          </form>:other?render(tab,currentConfig,action,other,back,adjust):account?<div className={s.detail}>
            <h1>{names[index]}</h1>
            <section><strong>{names[index]}</strong>{balance(index)}
              <div><button onClick={()=>action("Pay a bill")} >Pay</button><button onClick={()=>action("Transfer between accounts")} >Transfer</button><button aria-label="More" onClick={()=>show("Options")}><Ellipsis size={18}/></button></div>
            </section>
            <article><h2>Account details</h2>
              {["Available balance","Current balance"].map(label=><button key={label} className={s.info} onClick={()=>show(label)}>{label}<Info size={14}/><b>{money(balances[index])}</b></button>)}
              {expanded&&<p>Account holder · {config.profileName}<br/>Account · {index?"6350":"5051"}<br/>Currency · {config.currency}</p>}
              <button className={s.more} aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?"Hide":"Show"} details <ChevronDown size={17}/></button>
            </article>
            <article><h2>Recent transactions</h2>
              <button className={s.row} onClick={()=>show("Digital receipts")}><Receipt size={18}/>Digital receipts<ChevronRight size={16}/></button>
              {history.map(p=><button key={p.reference} className={s.transaction} onClick={()=>{setReceipt(p);setScreen("success")}}>
                {p.sale?"Card purchase":p.source===index?p.payee:"Transfer received"}<small>{p.date} · Account activity</small><b data-credit={!!p.sale||!!p.deposit||p.source!==index}>{money(!p.sale&&!p.deposit&&p.source===index?-p.amount:p.amount)}</b>
              </button>)}
              {samples[index].slice(0,all?undefined:3).map(([title,n])=><button key={title} className={s.transaction} onClick={()=>show(title)}>
                {title}<small>Pending</small>--<b>{money(-n)}</b></button>)}
              <button className={s.more} onClick={()=>setAll(!all)}>{all?"View fewer":"View all transactions"}</button>
            </article>
          </div>:home?<div className={s.home}>
            <h1>Good morning</h1><p>June 27, 2022</p>
            <div className={s.quick}><button aria-label="More actions" onClick={()=>show("Options")}><Plus size={20}/></button>
              <button onClick={()=>action("Send money")}>Send money</button><button onClick={()=>setOther("Add cash")}>Deposit a check</button><button onClick={()=>action("Pay a bill")}>Pay a bill</button>
            </div>
            <button className={s.summary} onClick={()=>go("Plan")}><WalletCards size={28}/><span>Today&apos;s summary <em>30-second read</em><small>Money this month: {money(1612).replace(/\.00$/,"")}</small></span><ChevronRight size={19}/></button>
            <div className={s.heading}>Accounts<button aria-label="Account options" onClick={()=>show("Options")}><CircleEllipsis size={20}/></button></div>
            <section className={s.accounts}>
              <h2>Bank accounts (2)</h2>
              {names.map((n,i)=><div key={n}><button onClick={()=>openAccount(i)}>{n}<ChevronRight size={13}/></button>{balance(i)}</div>)}
            </section>
            <section className={s.products}><h2>Open an account</h2>
              <div>{products.map(([title,Icon])=><button key={title} onClick={()=>title==="Business"?sale():show(title)}><i><Icon size={24}/></i>{title}</button>)}</div>
              <button onClick={()=>show("Products")}>Explore all products</button>
            </section>
          </div>:tab==="Investments"?<div className={s.form}><h1>Investments</h1>
            <p>Sample markets</p>{config.chartData.map((v,i)=><div key={i} className={s.info}>{v.label}<b>{money(v.value)}</b></div>)}
            {row("Benefits and rewards",()=>go("Benefits"))}
          </div>:render(tab,currentConfig,action,"",back,adjust)}
        </div>
        {tabs&&<nav className={s.nav} aria-label="Sections">{exchangeNavigation.map(([id,label,Icon])=><button key={id} aria-pressed={tab===id} onClick={()=>go(id)}><Icon size={21}/>{label}</button>)}</nav>}
      </div>
      {sheet&&<div className={s.shade} onClick={()=>show("")}><section role="dialog" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <h2>{sheet}<button aria-label="Close" onClick={()=>show("")}><X/></button></h2>
        {sheet==="Options"?<>{row("New Sale",sale)}{row("Pay",()=>action("Pay a bill"))}{row("Transfer",()=>action("Transfer between accounts"))}{row("Benefits",()=>go("Benefits"))}{row("Profile",()=>go("Menu"))}</>:
        sheet==="Products"?products.map(([label])=><div key={label}>{row(label,()=>label==="Business"?sale():show(label))}</div>):
        sheet==="Digital receipts"?(history.length?history.map(p=><div key={p.reference}>{row(p.reference,()=>{show("");setReceipt(p);setScreen("success")})}</div>):<p>No digital receipts yet.</p>):
        sheet==="Messages"?<p>Welcome to Chase Bank. Your accounts are ready.</p>:
        sheet.startsWith("Available balance")?<p>{sheet==="Available balance"?"Money available for use in this simulator.":"Balance from recorded activity."}</p>:
        products.some(([t])=>t===sheet)?<><p>{products.find(([t])=>t===sheet)?.[2]}</p>{row("Explore",()=>go(sheet==="Credit cards"?"Benefits":"Plan"))}</>:<p>Pending · Example operation</p>}
      </section></div>}
    </>}
  </div>;
}
