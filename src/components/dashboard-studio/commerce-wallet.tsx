"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { BatteryFull, BusFront, ChevronLeft, ChevronRight, DollarSign, Ellipsis, Film, Nfc, ShoppingBag, ShoppingCart, Signal, Utensils, Wifi, X } from "lucide-react";
import type { DashboardConfig, DashboardTemplate, EditableField, EditTarget } from "@/templates/dashboard-studio/types";
import "@fontsource-variable/inter";
import s from "./commerce-wallet.module.css";

type Props = { template: DashboardTemplate; config: DashboardConfig; editMode: boolean; onEditField?: (target: EditTarget) => void };
type Page = "Wallet" | "Card Balance" | "Spending" | "Daily Cash" | "Transactions" | "Pay";
const merchants = [
  ["Apple Store", 9.99, 3, 0], ["Whole Foods Market", 64.2, 3, 1],
  ["Blue Bottle Coffee", 6.75, 2, 2], ["Uber", 18.4, 2, 3],
  ["Target", 88.3, 2, 0], ["Netflix", 15.99, 1, 4],
  ["Shell", 52.1, 2, 3], ["Trader Joe's", 41.85, 2, 1],
] as const;
const icons = [ShoppingBag, ShoppingCart, Utensils, BusFront, Film];

function Card({ name, brandSrc }: { name: string; brandSrc?: string }) {
  return <span className={s.card}>
    <svg viewBox="0 0 24 24" width="21" fill="#151515" aria-hidden="true">
      <path d="M16.4 1c.1 2.3-1.8 5-4.5 5 .1-2.8 2.5-4.9 4.5-5ZM12 7.2c1.4 0 2.5-1.2 4.5-1.2 1.7 0 3 .7 4 2.1-3.7 2.2-3.2 7.3.7 8.7-1.1 3-3 5.6-4.8 5.6-1.5 0-2.2-1-4.2-1s-2.9 1-4.1 1C5.2 22.4 2 16.1 3 11.2 3.7 7.9 6 6 8.6 6c1.3 0 2.4 1.2 3.4 1.2Z"/>
    </svg>
    <Nfc size={15} strokeWidth={1.5}/>
    {brandSrc && <Image src={brandSrc} alt="" width={28} height={28} />}
    <span>{name}</span><i/>
  </span>;
}

export function CommerceWallet({ template, config, editMode, onEditField }: Props) {
  const [page, setPage] = useState<Page>("Wallet");
  const [menu, setMenu] = useState(false);
  const [purchase, setPurchase] = useState<typeof merchants[number] | null>(null);
  const [week, setWeek] = useState(1);
  const [amount, setAmount] = useState("");
  const [preview, setPreview] = useState(false);
  const home = page === "Wallet";
  const cash = page === "Daily Cash";
  const { primaryValue: balance, secondaryValue: spending, creditLimit = 6000, dailyCash = 48.2 } = config;
  const money = (value: number, compact = false) => value.toLocaleString("en-US", {
    style: "currency", currency: config.currency, minimumFractionDigits: compact && Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2,
  });
  function go(next: Page) {
    setMenu(false);
    setPurchase(null);
    setPage(next);
    setAmount("");
    setPreview(false);
  }
  function tap(key: EditableField["key"], next: Page) {
    return { "data-editable": editMode, onClick: () => editMode ? onEditField?.(key) : go(next) };
  }
  const total = template.items.reduce((sum,item) => sum + item.value, 0);
  const weeks = template.defaultConfig.chartData;
  const weekMax = Math.max(...weeks.map(point=>point.value));
  const weekly = <section className={s.panel}>
    <h2>{page === "Spending" ? "Weekly Activity" : "This Month"}</h2>
    {page === "Card Balance" && <p>Spending by week</p>}
    <div className={s.weeks}>{weeks.map(({value},i) => {
      const label = "W" + (i+1);
      const sum = money(value * spending / total, true);
      return <button key={label} aria-label={label+" "+sum} title={sum} aria-pressed={week===i} onClick={()=>setWeek(i)}>
        <i style={{height:spending ? 104 * value / weekMax : 1}}/>{label}
      </button>;
    })}</div>
  </section>;
  const activity = <section className={s.panel}>
    {(cash || home) && <h2>{home ? "Latest Transactions" : "Earned From"}</h2>}
    {merchants.slice(0,home ? 3 : merchants.length).map(entry => {
      const [name, value, rate, category] = entry;
      const Icon = icons[category];
      return <button className={s.row} key={name} onClick={()=>setPurchase(entry)}>
        <span className={s.icon} style={{background:template.items[category].color}}><Icon/></span>
        <span className={s.label}>{name}<small>{!cash && <i/>}{rate}% Daily Cash</small></span>
        <span className={cash ? s.reward : undefined}>{cash ? "+"+money(value*rate/100) : money(value)}</span>
      </button>;
    })}
    {home && <button className={s.all} onClick={()=>go("Transactions")}>See All<ChevronRight/></button>}
  </section>;
  return <div className={s.app} style={{"--blue":config.accentColor,background:config.theme==="dark"?"#f2f2f7":config.backgroundColor} as CSSProperties}>
    <div className={s.status}>9:41<Signal size={17} strokeWidth={3}/><Wifi size={14}/><BatteryFull size={25}/></div>
    <header>
      {!home && <><button onClick={()=>go("Wallet")}><ChevronLeft size={20}/>Wallet</button><h1>{page}</h1></>}
      <button className={s.more} aria-label="Wallet menu" onClick={()=>setMenu(true)}><Ellipsis size={15} strokeWidth={3}/></button>
    </header>
    <main key={page} inert={menu || !!purchase} data-home={home}>
      {home && <button className={s.front} aria-label="Cardholder" {...tap("profileName","Card Balance")}><Card name={config.profileName}/></button>}
      {(home || page==="Card Balance") && <section className={s.panel}>
        <h2><button {...tap("dashboardTitle","Card Balance")}>{config.dashboardTitle}</button></h2>
        <button className={s.balance} {...tap("primaryValue","Card Balance")}>{money(balance)}</button>
        <div className={s.paid}>No Payment Due · Paid</div>
        <div className={s.actions}>
          <button onClick={()=>go("Pay")}>{home?"Pay":"Pay Early"}</button>
          {home && <button onClick={()=>go("Card Balance")}>Show Balance Details</button>}
        </div>
      </section>}
      {home && <>
        <button className={s.summary} {...tap("secondaryValue","Spending")}>
          <span className={s.icon}><ShoppingBag/></span><span className={s.label}>Spending<small>This month · 6 categories</small></span>
          <span>{money(spending,true)}</span><ChevronRight/>
        </button>
        <button className={s.summary} {...tap("dailyCash","Daily Cash")}>
          <span className={s.gold}><DollarSign/></span><span className={s.label}>Daily Cash<small>Earned this month</small></span>
          <span>{money(dailyCash)}</span><ChevronRight/>
        </button>
      </>}
      {page==="Card Balance" && <>
        <section className={s.panel}>
          <div className={s.detail}>Available Credit<span>{money(Math.max(0,creditLimit-balance))}</span></div>
          <button className={s.detail} {...tap("creditLimit","Card Balance")}>Credit Limit<span>{money(creditLimit)}</span></button>
          <button className={s.detail} {...tap("growth","Card Balance")}>APR<span>{config.growth.toFixed(2)}%</span></button>
        </section>{weekly}
      </>}
      {page==="Spending" && <>
        <div className={s.hero}>This month<button {...tap("secondaryValue","Spending")}>{money(spending,true)}</button></div>
        <svg className={s.ring} viewBox="0 0 180 180" aria-label="Spending categories">
          {template.items.map(({name,value,color},i)=>{
            const start = template.items.slice(0,i).reduce((sum,item)=>sum+item.value,0)/total*100;
            return <circle key={name} cx="90" cy="90" r="74" fill="none" stroke={spending?color:"#ddd"} strokeWidth="19"
              pathLength="100" strokeDasharray={value/total*100+" 100"} strokeDashoffset={-start} strokeLinecap="round"/>;
          })}
        </svg>
        <section className={s.panel}>{template.items.map(({name,color,value})=>
          <div key={name} className={s.category}><i style={{background:color}}/>{name}
            <span>{money(value*spending/total,true)}</span><small>{spending?Math.round(value/total*100):0}%</small>
          </div>)}</section>{weekly}
      </>}
      {cash && <div className={s.hero}><span className={s.gold}><DollarSign/></span>Daily Cash earned this month
        <button {...tap("dailyCash","Daily Cash")}>{money(dailyCash)}</button></div>}
      {(cash || home || page==="Transactions") && activity}
      {page==="Pay" && <section className={s.panel}>
        <h2>{preview?"Payment preview":"Payment amount"}</h2>
        {preview ? <><div className={s.balance}>{money(Number(amount))}</div><p>Remaining balance · {money(balance-Number(amount))}</p>
          <p>Simulation only. No payment will be sent.</p></> :
          <><input aria-label="Payment amount" type="number" min="0" max={balance} step=".01" inputMode="decimal" placeholder="0.00" value={amount} onChange={e=>setAmount(e.target.value)}/>
            <button className={s.full} onClick={()=>setAmount(String(balance))}>Full balance · {money(balance)}</button></>}
        <div className={s.actions}><button disabled={!(Number(amount)>0 && Number(amount)<=balance)} onClick={()=>preview?go("Wallet"):setPreview(true)}>{preview?"Done":"Preview payment"}</button></div>
      </section>}
    </main>
    <footer>SIMULATION ONLY · NO REAL FUNDS</footer>
    {(menu || purchase) && <div className={s.overlay} onClick={()=>{setMenu(false);setPurchase(null);}}>
      <section role="dialog" aria-label="Wallet details" className={s.panel} onClick={e=>e.stopPropagation()}>
        <button className={s.close} aria-label="Close" onClick={()=>{setMenu(false);setPurchase(null);}}><X size={18}/></button>
        <h2>{purchase ? purchase[0] : config.profileName}</h2>
        {purchase ? <>
          <div className={s.balance}>{money(purchase[1])}</div>
          <div className={s.detail}>{template.items[purchase[3]].name}<span>{purchase[2]}% Daily Cash</span></div>
          <div className={s.detail}>Earned<span className={s.reward}>+{money(purchase[1]*purchase[2]/100)}</span></div>
        </> : template.navigation.map(name=><button key={name} className={s.detail} onClick={()=>go(name as Page)}>{name}<ChevronRight size={16}/></button>)}
      </section>
    </div>}
  </div>;
}

export function WalletThumbnail({template}:{template:DashboardTemplate}) {
  return <div className={s.thumb}><Card name={template.defaultConfig.profileName} brandSrc="/assets/brands/applepay.svg" />
    <section className={s.panel}><h2>Card Balance</h2><strong>$1,240.55</strong><div className={s.paid}>No Payment Due · Paid</div></section>
  </div>;
}
