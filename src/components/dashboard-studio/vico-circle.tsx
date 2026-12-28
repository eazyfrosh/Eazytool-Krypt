"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Banknote, Bell, Check, ChevronLeft, ChevronRight, CreditCard, Eye, EyeOff, Globe, Heart, House, Leaf, LockKeyhole, MessageCircle, MoreHorizontal, Plus, QrCode, RefreshCw, Search, Settings, SmilePlus, Star, UnlockKeyhole, X } from "lucide-react";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import s from "./vico-circle.module.css";

type Controls={options:Record<string,boolean>;toggle:(key:string)=>void;onAction:(label:string)=>void};
export const paymentFeed=[
  {time:"Public  ·  30m",left:"Morgan G.",right:"you",note:"Rent",color:"#785342",icon:House},
  {time:"3 hours ago",left:"Jordan R.",right:"Nina P.",note:"Lawn care",color:"#6356f0",icon:Leaf},
  {time:"7 hours ago",left:"Kevin H.",right:"Leah W.",note:"Dinner",color:"#007887",icon:Star},
  {time:"Yesterday",left:"Taylor S.",right:"Maya C.",note:"Groceries",color:"#c9477b",icon:Banknote}
];
export function PaymentsHome({options,toggle,onAction,initials}:Controls & {initials:string}){
  return <div className={s.app}>
    <div className={s.search}><button onClick={()=>onAction("Search people and businesses")}><Search/>Find a person or business</button>
      <button aria-label="Scan" onClick={()=>onAction("Scan payment code")}><QrCode/></button></div>
    <div className={s.promos}>
      <button onClick={()=>onAction("Link brands")}><b>R</b><b>D</b>Link brands,<br/>pay faster</button>
      <button onClick={()=>onAction("Event tickets")}><b>t</b><span>Get event tickets<small>Powered by TicketNest</small></span></button>
    </div>
    {paymentFeed.map(({time,left,right,note,color,icon:Icon},i)=><article key={left}>
      <div className={s.postTop}>{!i && <Globe size={13}/>}{time}<button aria-label={"Options for "+left} onClick={()=>onAction(left+" post options")}><MoreHorizontal/></button></div>
      <button className={s.post} onClick={()=>onAction(left+" payment")}>
        <i style={{background:color}}>{left[0]+left.split(" ")[1][0]}</i>{left} <span>paid</span> <i>{i?right[0]+right.split(" ")[1][0]:initials}</i>{right}{!i?" $1,300":""} <span>for</span> {note} <Icon color={i?"#438437":"#af6450"}/>
      </button>
      <div className={s.reactions}>
        {!i && <button className={s.thanks} onClick={()=>toggle("thanks")}>{options.thanks?"Thanks sent":"Say thanks"}</button>}
        <button aria-label={"Comment · "+left} onClick={()=>onAction(left+" comments")}><MessageCircle/></button>
        <button aria-label={"Like · "+left} aria-pressed={!!options[left]} onClick={()=>toggle(left)}><Heart fill={i||options[left]?"#ec4242":"none"} color={i||options[left]?"#ec4242":"currentColor"}/>{i||options[left]?Number(!!i)+Number(!!options[left]):""}</button>
        {!!i && <button aria-label={"Money reaction · "+left} aria-pressed={!!options[note]} onClick={()=>toggle(note)}><Banknote color="#6b8b49"/>{options[note]?2:1}</button>}
        <button aria-label={"React · "+left} aria-pressed={!!options[time]} onClick={()=>toggle(time)}><SmilePlus/></button>
      </div>
    </article>)}
  </div>;
}
const offers=[["Staples","5%","#cc151d"],["DoorDash","5%","#eb3d17"],["Chipotle","4%","#872822"]];
const cardRows=[
  [{label:"Add money",icon:Plus},{label:"Auto reloads",icon:RefreshCw},{label:"Direct Deposit",icon:CreditCard}],
  [{label:"Card settings",icon:Settings},{label:"Vico Stash",icon:Star}]
];
export function PaymentsCards({onAction,options,toggle,balance,edit}:Controls & {balance:string;edit?:()=>void}){
  return <div className={s.app}>
    <h1>Cards</h1>
    <div className={s.debit}><span><b>V</b> Debit</span>
      <div><button aria-label="Card digits" onClick={()=>toggle("digits")}>{options.digits?"Practice •••• 7153":"••7153"}{options.digits?<EyeOff/>:<Eye/>}</button>
        <button aria-label="Card lock" aria-pressed={!!options.lock} onClick={()=>toggle("lock")}>{options.lock?<LockKeyhole/>:<UnlockKeyhole/>}</button>
        <i/></div>
    </div>
    {cardRows.map((group,index)=><section key={index} className={s.cardGroup}>
      {!index && <><div className={s.routing}>Vico balance<button onClick={()=>onAction("Account details")}>Account &amp; routing <Eye size={15}/></button></div>
        <button className={s.balance} data-editable={!!edit} onClick={edit??(()=>toggle("hidden"))}>{options.hidden&&!edit?"••••••":balance}</button></>}
      {group.map(({label,icon:Icon})=><button className={s.cardRow} key={label} onClick={()=>label==="Auto reloads"?toggle(label):onAction(label==="Add money"?"Add cash":label)}>
        <i><Icon/></i>{label}{options[label]&&<Check size={16}/>}<ChevronRight/></button>)}
    </section>)}
    <div className={s.caption}>Limited time offers<button onClick={()=>onAction("Rewards")}>See all</button></div>
    <section>{offers.map(([name,rate,color])=><div key={name} className={s.offer}><i style={{background:color}}>{name[0]}</i><span>{name}<small>{rate} cash back</small></span>
      <button aria-pressed={!!options[name]} onClick={()=>toggle(name)}>{options[name]?"Activated":"Activate"}</button></div>)}</section>
    <button className={s.credit} onClick={()=>onAction("Credit card")}><CreditCard/>Vico Credit Card<ChevronRight/></button>
  </div>;
}

const coins=[
  {name:"Bitcoin",ticker:"BTC",price:44901.50,change:-.92,color:"#f79019",mark:"₿"},
  {name:"Ethereum",ticker:"ETH",price:1472.45,change:.87,color:"#e9e9ed",mark:"♦"},
  {name:"Solana",ticker:"SOL",price:55.81,change:-2.31,color:"#000",mark:""},
  {name:"Litecoin",ticker:"LTC",price:40.51,change:-1.99,color:"#787d83",mark:"Ł"},
  {name:"Bitcoin Cash",ticker:"BCH",price:174.28,change:-5.24,color:"#08ba84",mark:"₿"},
  {name:"Chainlink",ticker:"LINK",price:8.59,change:3.36,color:"#295ada",mark:"⬡"}
];
type Coin=typeof coins[number];
export type VicoOrder={ticker:string;value:number;amount:number;date:string};
function Mark({coin}: {coin:Coin}){
  return <i className={s.mark} style={{background:coin.color,color:coin.ticker==="ETH"?"black":"white"}}>{coin.mark||<svg viewBox="0 0 30 24"><path fill="#2adac2" d="M5 1H29L24 6H0Z"/><path fill="#718cec" d="M0 9H24L29 14H5Z"/><path fill="#b04bed" d="M5 17H29L24 22H0Z"/></svg>}</i>
}
const paths=[
 "0,10 4,0 9,6 13,4 16,11 21,1 25,9 30,8 32,14 36,7 42,19 47,18 51,27 59,24 66,32 71,31 77,38 82,37 87,45 93,43 101,52 106,50 112,56 119,53 126,61 131,56 138,64 142,55 148,63 155,65 163,76 169,72 174,81 181,79 186,82 192,75 197,84 203,82 210,93 215,88 220,86 227,88 231,82 235,85 243,80 248,83 254,73 258,74 265,68 270,61 279,63 283,51 289,45 293,50 297,41 300,40",
 "0,40 30,23 48,38 60,22 78,32 101,61 130,55 158,71 180,38 210,60 240,45 279,68 300,58",
 "0,20 26,29 54,16 70,44 83,39 120,65 155,50 205,83 234,61 267,72 300,53",
 "0,11 21,14 52,10 99,40 124,36 162,51 207,37 254,49 273,70 300,81",
 "0,25 33,39 56,32 85,12 110,18 155,45 189,35 231,68 262,53 300,62",
 "0,7 27,12 52,27 95,21 113,24 146,14 173,45 196,39 223,59 246,69 270,62 300,78"
];
const periods=["24h","1w","1m","6m","1y","All"];
const keys=["1","2","3","4","5","6","7","8","9",".","0","⌫"];

type CryptoProps=Pick<Controls,"options"|"toggle"> & {
  config:DashboardConfig; orders:VicoOrder[]; trade:(order:VicoOrder)=>boolean;
  detail: boolean; show:(visible:boolean)=>void;
};
export function PaymentsCrypto({config,orders,trade,detail,show,options,toggle}:CryptoProps){
  const [asset,select]=useState(coins[0]);
  const [period,setPeriod]=useState(0);
  const [side,setSide]=useState("");
  const [input,setInput]=useState("");
  const [review,setReview]=useState(false);
  const [toast,notify]=useState("");
  useEffect(()=>{if(toast){const id=setTimeout(()=>notify(""),3200);return ()=>clearTimeout(id)}},[toast]);
  const money=(value:number)=>value.toLocaleString("en-US",{style:"currency",currency:config.currency});
  const holding=(coin:Coin)=>Math.max(0,Math.round(100*orders.filter(o=>o.ticker===coin.ticker).reduce((sum,o)=>sum+o.value,coin.ticker==="BTC"?22.95:0))/100);
  const change=(coin:Coin)=><small className={coin.change<0?s.loss:s.gain}>{coin.change>0?"+":""}{coin.change.toFixed(2)}%</small>;
  const row=(coin:Coin,held=false)=><button className={s.coin} key={coin.ticker} onClick={()=>{select(coin);setPeriod(0);show(true)}}>
    <Mark coin={coin}/><span>{coin.name}<small>{held?money(holding(coin)):coin.ticker}</small></span><span>{money(coin.price)}{change(coin)}</span>
  </button>;
  const alertKey=detail?asset.ticker+"Alerts":"AllAlerts";
  const alerts=<button className={s.alert} role="switch" aria-checked={!!options[alertKey]} onClick={()=>toggle(alertKey)}>Price alerts<i/></button>;
  const message=toast&&<div className={s.toast} role="status"><Check/>{toast}</div>;
  if(!detail)return <div className={s.app}><h1>Crypto</h1>
    <section><h2>Your crypto</h2>{coins.filter(c=>holding(c)>0).map(c=>row(c,true))}
      {!coins.some(c=>holding(c)>0)&&<p>No holdings yet</p>}</section>
    {alerts}<div className={s.caption}>Explore crypto</div>
    <section>{coins.map(c=>row(c))}</section>
  </div>;
  const {ticker,name,price}=asset;
  const balance=holding(asset);
  const history=orders.filter(o=>o.ticker===ticker);
  if(ticker==="BTC")history.push({ticker,value:22.95,amount:25,date:"Dec 18"});
  const buy=side==="Buy";
  const amount=Number(input);
  const fee=Math.round(amount*2.49)/100;
  const net=Math.round((amount-fee)*100)/100;
  const available=buy?config.primaryValue:balance;
  const valid=amount>0&&amount<=available;
  const press=(key:string)=>{
    if(key==="⌫")return setInput(input.slice(0,-1));
    const next=input==="0"&&key!=="."?key:!input&&key==="."?"0.":input+key;
    if(/^\d{1,8}(\.\d{0,2})?$/.test(next))setInput(next);
  };
  const submit=()=>{
    if(!valid)return;
    if (!trade({ticker,value:buy?net:-amount,amount:buy?amount:-net,date:new Date().toLocaleDateString("en-US",{month:"short",day:"numeric"})})) return;
    notify("You "+(buy?"bought ":"sold ")+money(amount)+" of "+name);
    setReview(false);setSide("");
  };
  if(side)return <div className={s.order}>
    <div inert={review}>
      <div className={s.orderTitle}><button aria-label="Cancel" onClick={()=>setSide("")}><X/></button>{side} {name}</div>
      <output style={{fontSize:"min(20cqw, "+(142/(input.length+1))+"cqw, 10cqh)"}}>{money(0).replace(/[0.,]/g,"")}{input||"0"}</output>
      <small>{buy?"Vico":name} balance: {money(available)}</small>
      <div className={s.quick}>{[10,25,50,100].map(n=><button key={n} onClick={()=>setInput(String(n))}>{money(n).replace(/[.,]00$/,"")}</button>)}</div>
      <div className={s.keys}>{keys.map(k=><button key={k} aria-label={k==="⌫"?"Delete":k} onClick={()=>press(k)}>{k==="⌫"?<ChevronLeft/>:k}</button>)}</div>
      <button className={s.primary} disabled={!valid} onClick={()=>setReview(true)}>{amount>available?"Insufficient balance":"Review"}</button>
    </div>
    {review&&<div className={s.overlay} onClick={()=>setReview(false)}>
      <div role="dialog" aria-label="Review order" onClick={e=>e.stopPropagation()}>
        <button aria-label="Close review" onClick={()=>setReview(false)}><i/></button>
        <h2>{side} {money(amount)} of {name}</h2>
        <section>
          <div>{name} price<b>{money(price)}</b></div><div>Fee<b>{money(fee)}</b></div>
          <div>You’ll get<b>{buy?(net/price).toFixed(8).replace(/0+$/,"").replace(/\.$/,"")+" "+ticker:money(net)}</b></div>
          <div>{buy?"Pay with":"Deposit to"}<b>Vico balance</b></div>
        </section>
        <p>Practice order using practice prices. No real funds or assets will move.</p>
        <button className={s.primary} onClick={submit}>{side}</button>
      </div>
    </div>}
  </div>;
  return <div className={s.detail}><div className={s.app}>
    <div className={s.detailTop}><button aria-label="Back to crypto" onClick={()=>{notify("");show(false)}}><ArrowLeft/></button>
      <button aria-label="Toggle alerts" aria-pressed={!!options[alertKey]} onClick={()=>toggle(alertKey)}><Bell fill={options[alertKey]?"currentColor":"none"}/></button></div>
    <div className={s.quote}>{name}<strong>{money(price)}</strong><small>
      <span className={asset.change<0?s.loss:s.gain}>{period===0&&ticker==="BTC"?"−"+money(402.12)+" (0.89%)":((asset.change*(1+period*.6)).toFixed(2)+"%")}</span> {period?periods[period]:"Today"}</small>
    </div>
    <svg className={s.graph} viewBox="0 0 300 100" preserveAspectRatio="none" style={{color:asset.change<0?"#c51924":"#007866"}}>
      <path d="M0 7H300" stroke="#ddd" strokeDasharray="2 4"/>
      <polyline transform={asset.change>0?"translate(0 100) scale(1 -1)":undefined} points={paths[period]} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" strokeWidth="1.8" strokeLinejoin="round"/>
    </svg>
    <div className={s.periods}>{periods.map((p,i)=><button key={p} aria-pressed={period===i} onClick={()=>setPeriod(i)}>{p}</button>)}</div>
    <section className={s.position}><h2>Your {name}</h2><strong>{money(balance)}</strong>
      <div>Quantity<b>{(balance/price).toFixed(8).replace(/0+$/,"").replace(/\.$/,"")} {ticker}</b></div>
      <div>Price<b>{money(price)}</b></div><div>24h change{change(asset)}</div>
    </section>
    {alerts}
    <div className={s.caption}>Activity</div>
    <section>{history.map((o,i)=><div key={i} className={s.coin}><Mark coin={asset}/><span>{name} {o.value>0?"purchase":"sale"}<small>{o.date} <LockKeyhole size={12}/></small></span><span className={o.value>0?s.loss:s.gain}>{money(-o.amount)}</span></div>)}{!history.length&&<p>No activity yet</p>}</section>
    <section><h2>About {name}</h2><p>{name} ({ticker}) is a digital asset. Explore its example price history and practice trading with your Vico balance.</p></section>
    </div>{message}<div className={s.trade}>{["Sell","Buy"].map(label=><button key={label} onClick={()=>{setInput("");setSide(label)}}>{label}</button>)}</div>
  </div>
}
