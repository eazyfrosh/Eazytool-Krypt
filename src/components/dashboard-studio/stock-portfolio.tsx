"use client";

import { useSimulatorActivity } from "./simulator-activity";
import { orbitActivitySchema } from "@/schemas/simulator-activity";
import { useSimulatorAlerts } from "./simulator-alerts";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowDown, BadgeCheck, Banknote, BatteryMedium, ChevronDown, ChevronRight, Moon, Plus, Search, Signal, Wifi, X } from "lucide-react";
import type { DashboardConfig, DashboardItem, DashboardTemplate, EditableField, EditTarget, TokenTarget } from "@/templates/dashboard-studio/types";
import { portfolioItems } from "@/templates/dashboard-studio/portfolio";
import "@fontsource-variable/inter";
import { Orbit, Portrait } from "./orbit";
import s from "./stock-portfolio.module.css";

type Props = {
  template: DashboardTemplate;
  config: DashboardConfig;
  editMode: boolean;
  onEditField?: (key: EditTarget) => void;
};
type Sheet = { title: string; body: ReactNode; action?: string; confirm?: () => void };
type Open = (sheet: Sheet | null) => void;
type Money = (value: number, decimals?: number) => string;

type EditToken = (symbol: string, field: TokenTarget["field"]) => void;
const decimal = (value: number, minimumFractionDigits = 0) =>
  value.toLocaleString("en-US", { minimumFractionDigits, maximumFractionDigits: 12 });
function priceLabel(value: number, money: Money) {
  const minimum = value < 1 ? 4 : value >= 1000 && Number.isInteger(value) ? 0 : 2;
  const precision = decimal(value).split(".")[1]?.length ?? 0;
  return money(value, Math.max(minimum, precision));
}

function Avatar() { return <Portrait/>; }

function Coin({ asset }: { asset: DashboardItem }) {
  const { symbol, color } = asset;
  return <span aria-hidden="true" className={s.coin} style={{ background: color }}>
    {symbol === "ETH" ? <svg viewBox="0 0 32 32">
      <path fill="#888" d="M16 4 9 17l7 4z"/><path fill="#333" d="m16 4 7 13-7 4z"/>
      <path fill="#111" opacity=".55" d="m9 17 7-3 7 3-7 4z"/>
      <path fill="#888" d="m9 18 7 10v-6z"/><path fill="#222" d="m23 18-7 10v-6z"/>
    </svg> : symbol === "SOL" ? <span className={s.sol} /> : symbol === "USDT" ?
      <svg viewBox="0 0 32 32"><path stroke="white" strokeWidth="5" d="M6 8h20M16 8v19"/><ellipse cx="16" cy="15" rx="13" ry="2" stroke="white" fill="none"/></svg> :
      symbol === "USDC" ? <svg viewBox="0 0 32 32" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round">
        <path d="M10 3a14 14 0 0 0 0 26M22 3a14 14 0 0 1 0 26M16 7v2m0 14v2m4-13c-1-4-9-4-9 0 0 5 10 2 10 7 0 4-9 5-10 0"/>
      </svg> : symbol}
    {symbol !== "ETH" && symbol !== "SOL" && <small>♦</small>}
  </span>;
}

export function StockPortfolio({ template, config, editMode, onEditField }: Props) {
  const alerts = useSimulatorAlerts();
  const scroller = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState("Home");
  const [sheet, open] = useState<Sheet | null>(null);
  const [search, setSearch] = useState("");
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [activity, saveActivity] = useSimulatorActivity("stock-portfolio", orbitActivitySchema, []);
  const history = activity.map(item => item.entry);
  const cashCents = activity.reduce((total, item) => total + item.cashCents, 0);
  const hasDeposit = activity.some(item => item.cashCents > 0);
  const cash = cashCents / 100;
  const { appName } = template;
  const items = portfolioItems(template.items, config);
  const editToken: EditToken | undefined = editMode ? (symbol, field) => onEditField?.({ symbol, field }) : undefined;
  const money: Money = (value, decimals = 2) => new Intl.NumberFormat("en-US", {
    style: "currency", currency: config.currency, minimumFractionDigits: decimals, maximumFractionDigits: decimals,
  }).format(value);
  const go = (name: string) => { setTab(name); setSearch(""); open(null); };
  const field = (key: EditableField["key"], action: () => void) => ({
    "data-editable": editMode,
    onClick: () => editMode ? onEditField?.(key) : action(),
  });
  const profile = () => open({ title: config.profileName, body: <>
    <p>{appName} · Personal portfolio</p>
    <button className={s.line} onClick={() => open({ title: "Activity", body: history.length
      ? history.map((entry, i) => <p key={i}>{entry}</p>) : "No practice orders yet." })}>Activity <ChevronRight /></button>
    <button className={s.line} onClick={() => open({ title: "Settings", body: <>
      <p>Display currency · {config.currency}</p><p>Exit full screen and choose Edit to customize your profile, values and colors.</p>
    </> })}>Settings <ChevronRight /></button>
  </> });
  const details = (item: DashboardItem) => open({ title: item.name, body: <>
    <div className={s.line}><Coin asset={item}/>{item.symbol}<strong>{priceLabel(item.value, money)}</strong></div>
    <p>Market change · {item.change}%</p>
  </>, action: "Explore markets", confirm: () => go("Explore") });
  // Scale the sample change with the editable percentage, independently of the total.
  const change = .0753 * config.growth / template.defaultConfig.growth;
  const balance = money(config.primaryValue);
  const cashBalance = money(cash);
  const availableCash = editMode ? config.secondaryValue : cash;
  const matches = (item: DashboardItem) => (item.name + " " + item.symbol).toLowerCase().includes(search.trim().toLowerCase());
  const results = items.filter(item => search.trim() ? matches(item) : item.held);
  const start = <div className={s.tabs} inert={!!sheet}>
      <button aria-label="Profile and settings" onClick={profile}><Avatar/></button>
      <nav aria-label="Portfolio sections">{template.navigation.map(name =>
        <button key={name} aria-pressed={tab === name} onClick={() => go(name)}>{name}</button>)}</nav>
    </div>;
  const balanceSummary = <>
        <button className={s.account} {...field("profileName", profile)}><span>{config.profileName}</span><ChevronDown size={15}/></button>
        <button className={s.total} style={{ fontSize: "min(62px, " + Math.min(16.4, 155 / balance.length) + "cqw)" }}
          {...field("primaryValue", () => open({ title: "Portfolio value", body: balance }))}>{balance}</button>
        <button className={s.growth} data-down={change < 0} {...field("growth", () => open({ title: "Portfolio change", body: config.growth + "% today" }))}>
          {change >= 0 && "+"}{money(change, 4)} <b>{change >= 0 && "+"}{config.growth.toFixed(2)}%</b>
        </button>
  </>;
  const legacy = <>
    {tab === "Home" && <>
        {balanceSummary}
        <button className={s.cash} {...field("secondaryValue", () => open({ title: "Cash", body: "Available balance · " + money(availableCash), action: "Trade", confirm: () => go("Trade") }))}>
          <Banknote size={34} strokeWidth={1.5}/> Cash <strong>{money(availableCash)}</strong>
        </button>
        <button className={s.tokens} {...field("dashboardTitle", () => go("Explore"))}>{config.dashboardTitle}<ChevronRight size={19}/></button>
        {results.map(item => {
          const { units, delta, symbol, held } = item;
          const amount = held ? money(units * item.value) : priceLabel(item.value, money);
          const quantity = held ? units.toLocaleString("en-US", { maximumSignificantDigits: 8 }) + " " + symbol : symbol;
          const movement = !held ? "Market" : (delta < 0 ? "-" : "+") +
            (delta !== 0 && Math.abs(delta) < .01 ? "<" + money(.01) : money(Math.abs(delta)));
          const long = amount.length > 10 || movement.length > 12;
          if (editToken) return <div className={s.holding} key={symbol} data-long={long}>
            <Coin asset={item}/>
            <span>{symbol === "USDC" ? symbol : item.name}
              <button data-editable aria-label={"Edit " + symbol + " quantity"} onClick={() => editToken(symbol, "units")}>{quantity}</button>
            </span>
            <strong>
              <button data-editable aria-label={"Edit " + symbol + (held ? " balance" : " price")}
                onClick={() => editToken(symbol, held ? "balance" : "price")}>{amount}</button>
              {held && <button data-editable data-down={delta < 0} aria-label={"Edit " + symbol + " gain or loss"}
                onClick={() => editToken(symbol, "delta")}>{movement}</button>}
            </strong>
          </div>;
          return <button key={item.symbol} className={s.holding} data-long={long} onClick={() => details(item)}>
            <Coin asset={item}/>
            <span>{item.symbol === "USDC" ? "USDC" : item.name} <BadgeCheck size={14} fill="var(--accent)" stroke="white"/>
              <small>{quantity}</small></span>
            <strong>{amount}<small data-down={delta < 0}>{movement}</small></strong>
          </button>;
        })}
        {!results.length && <p className={s.empty}>No tokens found</p>}
      </>}
      {tab === "Trade" && <Trade items={items} money={money} cash={availableCash} open={open} editToken={editToken} record={entry => {
        const saved = saveActivity(previous => [{ entry, cashCents: 0 }, ...previous]);
        if (saved) alerts?.notify("Swap complete", entry);
        return saved;
      }} />}
      {tab === "Predict" && <Predict picks={picks} choose={(question, answer) => setPicks({ ...picks, [question]: answer })} open={open}/>}
      {tab === "Explore" && <Explore items={items} money={money} details={details} editToken={editToken}/>}
  </>;
  return <div className={s.app} style={{ "--accent": config.accentColor, background: config.backgroundColor } as CSSProperties}>
    <div className={s.status}><b>19:54 <Moon size={12} fill="#ccc" stroke="none" /></b>
      <span><Signal size={17} strokeWidth={3}/><Wifi size={14}/><BatteryMedium size={24}/></span>
    </div>
    {editMode ? <>
    {start}
    <div ref={scroller} className={s.scroll} key={tab} inert={!!sheet}>{legacy}</div>
    {tab === "Home" && <div className={s.dock} inert={!!sheet}>
      <label><Search size={18}/><input type="search" placeholder={"Search " + appName} aria-label="Search tokens" value={search} onChange={e => {setSearch(e.target.value); scroller.current?.scrollTo(0, 0);}}/></label>
      <button aria-label="Portfolio actions" onClick={() => open({ title: "Portfolio actions", body: template.navigation.slice(1).map(name =>
        <button className={s.line} key={name} onClick={() => go(name)}>{name}<ChevronRight/></button>) })}><Plus size={22}/></button>
    </div>}
    </> : <Orbit tab={tab} go={go} tabs={template.navigation} config={config} items={items} money={money}
      history={history} blocked={!!sheet} open={open}
      cashCents={cashCents}
      fundedSummary={hasDeposit ? <div className={s.cashSummary}>
        <span>Cash balance</span>
        <button className={s.total} style={{ fontSize: "min(62px, " + Math.min(16.4, 155 / cashBalance.length) + "cqw)" }}
          onClick={() => open({ title: "Cash balance", body: cashBalance })}>{cashBalance}</button>
      </div> : undefined}
      transact={(value, entry) => saveActivity(previous => [{ entry, cashCents: Math.round(value * 100) }, ...previous])}>{legacy}</Orbit>}
    {sheet && <div className={s.backdrop} onClick={() => open(null)}>
      <section role="dialog" aria-modal="true" aria-label={sheet.title} onClick={e => e.stopPropagation()}
        onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); open(null); } }}>
        <div className={s.line}><h2>{sheet.title}</h2><button autoFocus aria-label="Close" onClick={() => open(null)}><X/></button></div>
        {sheet.body}
        {sheet.action && <button className={s.primary} onClick={sheet.confirm}>{sheet.action}</button>}
      </section>
    </div>}
  </div>;
}

function Trade({ items, cash, money, open, record, editToken }: { items: DashboardItem[]; cash:number; money: Money; open: Open; record: (entry: string) => boolean; editToken?: EditToken }) {
  const quick=!editToken;
  if(quick) items=[...items,{symbol:"Cash",name:"Cash",value:1,color:"#8270c9",change:0}];
  const [pair, setPair] = useState(["SOL", quick?"Cash":"USDC"]);
  const [amount, setAmount] = useState(quick?"":"0.025");
  const [from, to] = pair.map(symbol => items.find(item => item.symbol === symbol)!);
  const rate = +(from.value / to.value).toPrecision(3);
  const fee = .001;
  const input = Number(amount) || 0;
  const receive = Math.max(0, input * rate - fee / to.value);
  const output = Number(receive.toFixed(receive < .1 ? 8 : 2)).toString();
  const valid = Number(output) > 0 && input <= 1e8;
  function select(index: number) {
    open({ title: index ? "You receive" : "You pay", body: items.map(item =>
      <button key={item.symbol} className={s.line} onClick={() => {
        setPair(pair.includes(item.symbol) ? (pair[index] === item.symbol ? pair : [...pair].reverse())
          : pair.map((symbol, i) => i === index ? item.symbol : symbol));
        open(null);
      }}><Coin asset={item}/>{item.name}<strong>{item.symbol}</strong></button>) });
  }
  function review() {
    const entry = amount + " " + from.symbol + " → " + output + " " + to.symbol;
    open({ title: "Review Order", body: <><p>{entry}</p><p>Network fee · {money(fee, 3)}</p></>,
      action: "Confirm swap", confirm: () => {
        if (!record(entry)) return;
        open({ title: "Swap complete", body: <><p>{entry}</p><p>Added to practice activity. No funds moved.</p></> });
      } });
  }
  return <>
    {!quick&&<h1>Swap</h1>}
    <div className={s.swap}>
      {[from, to].map((item, i) => <div className={s.amount} key={i}>
        <div className={s.quoteAmount}>{i ? "You receive" : "You pay"}
          {i ? <output>{output}</output> : <input inputMode="decimal" placeholder="0" aria-label="You pay" value={amount}
            onChange={event => { const next = event.target.value.replace(",", "."); if (/^\d{0,9}(\.\d{0,8})?$/.test(next)) setAmount(next); }}/>}
          {editToken ? <button data-editable aria-label={"Edit " + item.symbol + " price"} onClick={() => editToken(item.symbol, "price")}>
            {priceLabel(item.value, money)} / {item.symbol}</button>
            : <small>≈ {money(i ? Number(output) * to.value : input * from.value)}</small>}
        </div>
        <button onClick={() => select(i)}><Coin asset={item}/>{item.symbol}<ChevronDown size={12} fill="white"/></button>
      </div>)}
      <button className={s.reverse} aria-label="Reverse swap" onClick={() => { setPair([to.symbol, from.symbol]); setAmount(output); }}><ArrowDown size={19}/></button>
    </div>
    {quick&&<div className={s.pad}>
      {["25%","50%","Sell all"].map((label,i)=><button key={label} onClick={()=>{
        const available=from.symbol==="Cash"?cash:(from as DashboardItem & {units?:number}).units??0;
        setAmount(String(Number((available*[.25,.5,1][i]).toFixed(8))));
      }}>{label}</button>)}
      {["1","2","3","4","5","6","7","8","9",".","0","Backspace"].map(k=><button key={k} aria-label={k} onClick={()=>{
        const next=k==="Backspace"?amount.slice(0,-1):amount+k;
        if(/^\d{0,9}(\.\d{0,8})?$/.test(next))setAmount(next);
      }}>{k==="Backspace"?"<":k}</button>)}
    </div>}
    {(!quick||valid)&&<dl className={s.quote}>
      <dt>Rate</dt><dd>1 {from.symbol} ≈ {rate} {to.symbol}</dd>
      <dt>Network fee</dt><dd>{money(fee, 3)}</dd>
      <dt>Provider</dt><dd>Orbitveil</dd>
    </dl>}
    {(!quick||valid)&&<button className={s.primary} disabled={!valid} onClick={review}>Review Order</button>}
  </>;
}

const questions = [
  { question: "Will BTC close above $100k in 2026?", volume: "$2.4M", yes: 64 },
  { question: "Will ETH flip $5,000 this quarter?", volume: "$880K", yes: 41 },
  { question: "Will Solana hit a new all-time high?", volume: "$1.1M", yes: 57 },
  { question: "Fed rate cut at the next meeting?", volume: "$3.9M", yes: 72 },
];

function Predict({ picks, choose, open }: { picks: Record<string, string>; choose: (question: string, answer: string) => void; open: Open }) {
  return <>
    <h1>Predict</h1>
    {questions.map(({ question, volume, yes }) => <section key={question} className={s.market}>
      <h2>{question}</h2><small>{volume} Vol.</small>
      <div>{["Yes " + yes + "¢", "No " + (100 - yes) + "¢"].map(answer =>
        <button key={answer} aria-pressed={picks[question] === answer} onClick={() => open({
          title: "Your prediction", body: <><p>{question}</p><strong>{answer}</strong></>,
          action: "Save practice pick", confirm: () => { choose(question, answer); open(null); },
        })}>{answer}</button>)}</div>
    </section>)}
  </>;
}

function Explore({ items, money, details, editToken }: { items: DashboardItem[]; money: Money; details: (item: DashboardItem) => void; editToken?: EditToken }) {
  const [filter, setFilter] = useState("Trending");
  const symbols = ["SOL", "ETH", "DOGE", "USDC", "HAT"];
  const rows = filter === "Trending" ? symbols.map(symbol => items.find(item => item.symbol === symbol)!)
    : filter === "New" ? items.slice(-2).reverse()
    : filter === "Gainers" ? items.filter(item => item.change > 0).sort((a, b) => b.change - a.change)
    : items.filter(item => item.change < 0).sort((a, b) => a.change - b.change);
  return <>
    <h1>Explore</h1>
    <div className={s.filters}>{["Trending", "Gainers", "Losers", "New"].map(label =>
      <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}</div>
    {rows.map((item, index) => {
      const { symbol, change } = item;
      const price = priceLabel(item.value, money);
      const percent = (change > 0 ? "+" : "") + decimal(change, 1) + "%";
      const identity = <><b>{index + 1}</b><Coin asset={item}/><span>{item.name}<small>{symbol}</small></span></>;
      const long = price.length > 10 || percent.length > 12;
      return editToken ? <div className={s.rank} key={symbol} data-long={long}>
        {identity}
        <strong>
          <button data-editable aria-label={"Edit " + symbol + " price"} onClick={() => editToken(symbol, "price")}>{price}</button>
          <button data-editable data-down={change < 0} aria-label={"Edit " + symbol + " percentage"} onClick={() => editToken(symbol, "change")}>{percent}</button>
        </strong>
      </div> : <button key={symbol} className={s.rank} data-long={long} onClick={() => details(item)}>
        {identity}<strong>{price}<small data-down={change < 0}>{percent}</small></strong>
      </button>;
    })}
    {!rows.length && <p className={s.empty}>No {filter.toLowerCase()} right now</p>}
  </>;
}

export function StockThumbnail({ template }: { template: DashboardTemplate }) {
  return <div className={s.thumbnail}>
    <div><Avatar/>{template.navigation.map(label => <span key={label}>{label}</span>)}</div>
    <small>{template.defaultConfig.profileName}</small>
    <h3>${template.defaultConfig.primaryValue}</h3>
    <b>+$0.0753　+{template.defaultConfig.growth}%</b>
    <div><Banknote size={17}/> Cash <strong>${template.defaultConfig.secondaryValue}</strong></div>
    <h4>{template.defaultConfig.dashboardTitle}　›</h4>
    {template.items.slice(0, 2).map(item => <div key={item.symbol}><Coin asset={item}/>{item.name}</div>)}
  </div>;
}
