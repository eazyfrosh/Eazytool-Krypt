"use client";

import { PrismSettings, accountTag, avatarStyle, type SaveChanges } from "./prism-settings";
import { PrismOrderReview } from "./prism-order-review";
import type { OrderMode } from "./prism-order";
import { PrismSend } from "./prism-send";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BatteryFull, Bell, ChartLine, ChevronDown, ChevronRight, ChevronsUpDown, CreditCard, Delete, Ellipsis, House, Plus, Search, Shield, Signal, Star, UserRound, Wallet, Wifi, X } from "lucide-react";
import type { DashboardConfig, DashboardItem, DashboardTemplate, EditTarget, TokenTarget } from "@/templates/dashboard-studio/types";
import { portfolioItems } from "@/templates/dashboard-studio/portfolio";
import "@fontsource-variable/inter";
import s from "./business-revenue.module.css";

type Asset = ReturnType<typeof portfolioItems>[number];
type Props = { saveChanges?:SaveChanges; template: DashboardTemplate; config: DashboardConfig; editMode: boolean; onEditField?: (key: EditTarget) => void };
const icons = [House, ChartLine, ChevronsUpDown, Wallet, Ellipsis];
const marks: Record<string,string> = { BTC:"₿", DOGE:"Ð", ADA:"₳", LTC:"Ł" };
const trends = [
  [16,13,10,9,6,8,5,7,5,5,7,3,0,0], [9,10,10,7,8,6,5,7,7,6,3,5,2],
  [15,12,9,9,10,7,8,9,5,6,9,9,7,8], [8,7,8,11,12,12,13,16,17,17,17],
  [11,12,16,11,8,3,0,0], [8,9,8,6,8,7,8,3,2,0,2],
];
const assetTrends:Record<string,number[]> = {
  DOGE:[6,7,10,10,10,8,7,7,8,7,9,7,6,4],
  ADA:[16,13,9,7,6,6,5,4,3,7,8,9,6,3],
  LINK:[13,10,12,13,13,10,7,4,4,1,1,1,2,3],
  LTC:[4,5,7,6,7,10,9,14,13,16,17],
  USDC:[7,7,7,7,7],
};
const periods = ["1H","1D","1W","1M","1Y","ALL"];
const filters = ["Top","Gainers","Losers","New","Watchlist"];
const pct = (n:number) => (n > 0 ? "+" : "") + n.toFixed(2) + "%";
function Chart({ data, large = false }: { data: number[]; large?: boolean }) {
  const low = Math.min(...data);
  const span = Math.max(...data) - low || 1;
  const points = data.map((n,i) => [i * 100 / (data.length - 1), large ? 90 - (n-low)*80/span : 50 - (n-low-span/2)*5].join(",")).join(" ");
  return <svg aria-hidden="true" className={large ? s.chart : s.spark} viewBox="0 0 100 100" preserveAspectRatio="none">
    <polyline points={points} stroke="currentColor" strokeWidth={large ? 2.1 : 1.7} fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
  </svg>;
}
function Coin({ item }: { item: DashboardItem }) {
  return <span className={s.coin} style={{background:item.color}} aria-hidden="true">
    {item.symbol === "SOL" ? <svg viewBox="0 0 30 24"><path fill="#2adac2" d="M5 1H29L24 6H0Z"/><path fill="#718cec" d="M0 9H24L29 14H5Z"/><path fill="#b04bed" d="M5 17H29L24 22H0Z"/></svg>
    : item.symbol === "USDT" ? <svg viewBox="0 0 24 24"><path stroke="white" strokeWidth="4" d="M3 5H21M12 5V23"/><ellipse cx="12" cy="12" rx="11" ry="2" stroke="white" fill="none"/></svg>
    : item.symbol === "ETH" ? <svg viewBox="0 0 24 24"><path fill="white" d="M12 7 18 12 12 17 6 12Z"/></svg>
    : item.symbol === "XRP" ? <svg viewBox="0 0 24 24"><path d="M7 7 17 17M7 17 17 7" stroke="white" strokeWidth="2.4"/></svg>
    : item.symbol === "BNB" ? <svg viewBox="0 0 24 24"><path fill="white" d="M12 6 18 12 12 18 6 12Z"/><path stroke={item.color} fill="none" d="m8 14 4-4 4 4"/></svg>
    : item.symbol === "LINK" ? <svg viewBox="0 0 24 24"><path fill="none" stroke="white" strokeWidth="2" d="m12 7 4 2.5v5L12 17l-4-2.5v-5Z"/></svg>
    : item.symbol === "USDC" ? <b>$</b> : marks[item.symbol]}
  </span>;
}

export function BusinessRevenue({ template, config, editMode, onEditField, saveChanges }: Props) {
  const [preview,setPreview]=useState<Partial<DashboardConfig>>({});
  const save:SaveChanges=saveChanges??(patch=>{setPreview(old=>({...old,...patch}));return true});
  if(!saveChanges)config={...config,...preview};
  const [settings,panel]=useState("");
  const [review,setReview]=useState(false);
  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState(2);
  const [filter, setFilter] = useState("Top");
  const [query, setQuery] = useState("");
  const [watch, setWatch] = useState(["BTC","ETH","SOL"]);
  const [symbol, setSymbol] = useState("BTC");
  const [mode, setMode] = useState<OrderMode|"Send">("Buy");
  const [amount, setAmount] = useState("0");
  const [sheet, open] = useState<{ title:string; body:ReactNode } | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const assets = portfolioItems(template.items, config);
  const holdings = assets.filter(a => a.held).sort((a,b) => b.units*b.value - a.units*a.value);
  const total = holdings.reduce((sum,a)=>sum+a.units*a.value,0);
  const selected = assets.find(a=>a.symbol===symbol)!;
  const money = (n:number, price=false) => n.toLocaleString("en-US", {style:"currency", currency:config.currency,
    minimumFractionDigits: price && n < 1 ? 4 : 2, maximumFractionDigits:price ? 12 : 2});
  const balance = money(config.primaryValue);
  const initials = config.profileName.split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase();
  const go = (page:number) => { open(null); setTab(page); };
  const trade = (action:OrderMode|"Send", coin="BTC") => { setMode(action); setSymbol(coin); setAmount("0"); go(2); };
  const profile = () => panel("Settings");
  const field = (target:EditTarget, fallback?:()=>void) => ({
    "data-editable":editMode, onClick:editMode ? ()=>onEditField?.(target) : fallback,
  });
  const menu = [
    {icon:CreditCard,name:"CoinBase Wallet",note:config.prismPreferences?.flags?.lock?"Frozen":"Card controls and alerts",page:"Card settings"},
    {icon:Star,name:"Rewards",note:config.prismPreferences?.flags?.rewards?"Enrolled":"Earn up to 5.1% APY on USDC",page:"Rewards"},
    {icon:Shield,name:"Security",note:"Card controls and transfer confirmation",page:"Security"},
    {icon:UserRound,name:"Profile & settings",note:"Personal details, payment methods and limits",page:"Settings"},
  ];
  const details = (a:Asset) => open({title:a.name, body:<>
    <p>{money(a.value,true)} · {pct(a.change)}</p>
    <button className={s.primary} onClick={()=>trade("Buy",a.symbol)}>Buy {a.symbol}</button>
    {a.held&&<button className={s.secondary} onClick={()=>trade("Sell",a.symbol)}>Sell {a.symbol}</button>}
    <button className={s.secondary} onClick={()=>trade("Receive",a.symbol)}>Receive {a.symbol}</button>
    {a.held&&<button className={s.secondary} onClick={()=>trade("Send",a.symbol)}>Send {a.symbol}</button>}
    <button className={s.secondary} onClick={()=>{
      setWatch(w=>w.includes(a.symbol)?w.filter(v=>v!==a.symbol):[...w,a.symbol]); open(null);
    }}>{watch.includes(a.symbol)?"Remove from":"Add to"} watchlist</button>
  </>});
  const quoted = assets.filter(a=>(a.name+" "+a.symbol).toLowerCase().includes(query.trim().toLowerCase()));
  const market = filter==="Gainers" ? quoted.filter(a=>a.change>0).sort((a,b)=>b.change-a.change)
    : filter==="Losers" ? quoted.filter(a=>a.change<0).sort((a,b)=>a.change-b.change)
    : filter==="New" ? quoted.slice().reverse() : filter==="Watchlist" ? quoted.filter(a=>watch.includes(a.symbol)) : quoted;
  const row = (a:Asset,i:number) => {
    const {symbol,units,value,change} = a;
    const prices = tab===1;
    const precision = ({ BTC:5, ETH:4, SOL:3, USDC:2 } as Record<string,number>)[symbol] ?? 0;
    const original = template.items.find(item=>item.symbol===symbol)!;
    const changedUnits = units !== (original.holding ?? 0) / original.value;
    const quantity = units.toLocaleString("en-US",{minimumFractionDigits:precision, maximumFractionDigits:changedUnits?12:precision || 6});
    const line = assetTrends[symbol] ?? trends[template.items.indexOf(original) % trends.length];
    const valueField = (key:TokenTarget["field"], text:string) => editMode ?
      <button {...field({symbol,field:key})}>{text}</button> : <span>{text}</span>;
    return <div key={symbol} className={s.row} data-view={prices?"prices":tab===3?"holdings":"home"} data-down={change<0}>
      {!editMode && <button className={s.hit} aria-label={a.name} onClick={()=>details(a)}/>}
      {prices && <small>{i+1}</small>}<Coin item={a}/>
      <div className={s.name}>{a.name}<div>{prices ? symbol : <>{valueField("units",quantity+" "+symbol)}
        {tab===3 && <> · {valueField("price",money(value,true))}</>}</>}</div></div>
      {tab!==3 && <Chart data={line}/>}
      <div className={s.cost}>{prices ? valueField("price",money(value,true)) : valueField("balance",money(units*value))}
        <div>{valueField("change",pct(change))}</div></div>
    </div>;
  };
  const keys = ["1","2","3","4","5","6","7","8","9",".","0","delete"];
  const enter = (k:string) => {
    if(k==="delete") return setAmount(amount.slice(0,-1)||"0");
    const next = amount==="0" && k!=="." ? k : amount+k;
    if(/^\d{1,8}(\.\d{0,2})?$/.test(next)) setAmount(next);
  };
  const order = (Number(amount)/selected.value).toFixed(8)+" "+symbol;
  const lineData = period===2 ? config.chartData.map(p=>p.value) : trends[period];
  if(settings)return <PrismSettings config={config} save={save} start={settings} close={()=>panel("")}/>;
  if(review)return <div className={s.app} style={{"--blue":config.accentColor} as CSSProperties}>
    <div className={s.status}>9:41 <Signal size={17} strokeWidth={3}/><Wifi size={14}/><BatteryFull size={25}/></div>
    {mode==="Send"?<PrismSend asset={selected} amount={Number(amount)} config={config} icon={<Coin item={selected}/>} save={save}
      back={()=>setReview(false)} done={()=>{setReview(false);setAmount("0");go(3)}}/>:
    <PrismOrderReview mode={mode} asset={selected} amount={Number(amount)} config={config} icon={<Coin item={selected}/>} save={save}
      back={()=>setReview(false)} done={()=>{setReview(false);setAmount("0");go(3)}}/>}
  </div>;
  return <div className={s.app} style={{"--blue":config.accentColor,background:config.backgroundColor} as CSSProperties}>
    <div className={s.status}>9:41 <Signal size={17} strokeWidth={3}/><Wifi size={14}/><BatteryFull size={25}/></div>
    <header inert={!!sheet}>
      <button className={s.avatar} style={avatarStyle(config)} aria-label="Profile" {...field("profileName",profile)}>{!config.prismPreferences?.photo&&initials}</button>
      <button aria-label="Search" onClick={()=>{go(1);setFilter("Top");requestAnimationFrame(()=>search.current?.focus());}}><Search/></button>
      <button aria-label="Notifications" onClick={()=>panel("Notifications")}><Bell/></button>
    </header>
    <div key={tab} className={s.scroll} inert={!!sheet}>
      {(tab===0 || tab===3) && <>
        <div className={s.summary}>
          {tab===0 ? <button {...field("dashboardTitle",()=>go(3))}>{config.dashboardTitle}</button> : "Portfolio value"}
          <button className={s.balance} style={{fontSize:"min("+(tab===0?44:38)+"px, "+Math.min(12,144/balance.length)+"cqw)"}} {...field("primaryValue",()=>go(3))}>{balance}</button>
          <div className={s.change} data-down={config.growth<0}>
            <button {...field("secondaryValue",()=>go(3))}><small>{config.growth<0?"▼":"▲"}</small> {money(config.secondaryValue)}</button>
            <button {...field("growth",()=>go(3))}>({pct(config.growth)})</button> Today
          </div>
        </div>
        {tab===0 ? <>
          <div className={s.chartFrame} data-down={config.growth<0}><Chart data={lineData} large/></div>
          <div className={s.periods}>{periods.map((p,i)=><button key={p} aria-pressed={period===i} onClick={()=>setPeriod(i)}>{p}</button>)}</div>
          <div className={s.actions}>{[Plus,ArrowLeft,ArrowRight,ChartLine].map((Icon,i)=>{
            const label=["Buy","Send","Receive","Prices"][i];
            return <button key={label} onClick={()=>label==="Prices"?go(1):trade(label as OrderMode|"Send")}><span><Icon/></span>{label}</button>;
          })}</div>
          <h2>Your assets<button onClick={()=>go(3)}>See all</button></h2>
        </> : <>
          <div className={s.bar} aria-label="Asset allocation">{holdings.map(a=><span key={a.symbol} style={{flex:a.units*a.value,background:a.color}}/>)}</div>
          <div className={s.legend}>{holdings.map(a=><button key={a.symbol} onClick={()=>details(a)}>
            <i style={{background:a.color}}/>{a.symbol} <strong>{(100*a.units*a.value/total).toFixed(1)}%</strong></button>)}</div>
          <h2>Holdings</h2>
        </>}
        {holdings.map(row)}
        {!holdings.length && <p>No holdings yet.</p>}
      </>}
      {tab===1 && <>
        <label className={s.search}><Search size={18}/><input type="search" ref={search} placeholder="Search all assets" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        <div className={s.filters}>{filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
        {market.map(row)}
        {!market.length && <p>No matching assets.</p>}
      </>}
      {tab===2 && <div className={s.trade}>
        <div className={s.switch}>{(["Send","Receive"].includes(mode)?["Send","Receive"] as const:["Buy","Sell"] as const).map(m=>
          <button key={m} aria-pressed={mode===m} onClick={()=>setMode(m)}>{m}</button>)}</div>
        <div className={s.amount} style={{fontSize:"min(60px, "+155/(amount.length+2)+"cqw)"}}>{money(0).replace(/[0.,]/g,"")}{amount}</div>
        {order}
        {mode==="Sell"&&<button className={s.max} disabled={selected.units*selected.value<.005} onClick={()=>setAmount((selected.units*selected.value).toFixed(2))}>Sell all · {money(selected.units*selected.value)}</button>}
        <button className={s.picker} onClick={()=>open({title:"Select asset",body:assets.map(a=>
          <button className={s.choice} key={a.symbol} onClick={()=>{setSymbol(a.symbol);open(null);}}><Coin item={a}/>{a.name}</button>)})}>
          <Coin item={selected}/>{selected.name}<ChevronDown size={12}/></button>
        <div className={s.keys}>{keys.map(k=><button key={k} aria-label={k} onClick={()=>enter(k)}>{k==="delete"?<Delete strokeWidth={1.4} size={26}/>:k}</button>)}</div>
        <button className={s.primary} onClick={()=>Number(amount)>0?setReview(true):open({title:mode+" preview",body:
          "Enter an amount above zero."})}>Preview {mode.toLowerCase()}</button>
      </div>}
      {tab===4 && <div className={s.menu}>
        <button className={s.member} onClick={()=>panel("Edit profile")}><i style={avatarStyle(config)}>{!config.prismPreferences?.photo&&initials}</i><div>{config.profileName}<small>@{accountTag(config)} · Edit profile</small></div><ChevronRight/></button>
        {menu.map(({icon:Icon,name,note,page})=>
        <button key={name} onClick={()=>panel(page)}><span><Icon/></span><div>{name}<small>{note}</small></div><ChevronRight/></button>)}</div>}
    </div>
    <nav inert={!!sheet} aria-label="CoinBase sections">{template.navigation.map((name,i)=>{
      const Icon=icons[i];
      return <button key={name} aria-label={name} aria-current={tab===i?"page":undefined} onClick={()=>i===2?trade("Buy"):go(i)}>
        <span><Icon/></span>{i!==2 && name}</button>;
    })}</nav>
    {sheet && <div className={s.overlay} onClick={()=>open(null)}><div role="dialog" aria-label={sheet.title} onClick={e=>e.stopPropagation()}>
      <h2>{sheet.title}<button aria-label="Close" onClick={()=>open(null)}><X/></button></h2>{sheet.body}
    </div></div>}
  </div>;
}

export function RevenueThumbnail({template}:{template:DashboardTemplate}) {
  return <div className={s.thumbnail}><span className={s.avatar}><Image src="/assets/brands/coinbase.svg" alt="" width={24} height={24} /></span>Your balance<strong>$15,960.69</strong>
    <b>▲ $342.18 (+2.19%)</b><Chart large data={template.defaultConfig.chartData.map(p=>p.value)}/>
    {template.items.slice(0,2).map(a=><div key={a.symbol}><Coin item={a}/>{a.name}<b>+{a.change}%</b></div>)}</div>;
}
