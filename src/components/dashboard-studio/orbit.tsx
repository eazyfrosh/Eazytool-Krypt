"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, BadgeCheck, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, CircleHelp, Clock, Copy, Delete, Gift, Globe, Heart, Info, Layers, LockKeyhole, MessageCircle, Pencil, Plus, QrCode, Rocket, Search, Send, Settings, Shuffle, SlidersHorizontal, User, Wallet, X } from "lucide-react";
import type { DashboardConfig, DashboardItem } from "@/templates/dashboard-studio/types";
import s from "./orbit.module.css";

type Props={
  tab:string; go:(name:string)=>void; tabs:string[]; config:DashboardConfig;
  items:DashboardItem[]; money:(value:number,decimals?:number)=>string;
  history:string[]; blocked:boolean; children:ReactNode; fundedSummary?:ReactNode;
  open:(sheet:{title:string;body:ReactNode;action?:string;confirm?:()=>void}|null)=>void;
  transact:(amount:number,entry:string)=>void;
};
export function Portrait(){
  return <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" className={s.avatar}>
    <circle cx="20" cy="20" r="20" fill="#ffd4cb"/>
    <path fill="#1abb89" d="M5 34Q16 7 31 19L39 26Q26 49 5 34"/>
    <path fill="#ff633c" d="m12 4 2 6 6 1-6 2-2 6-2-6-6-2 6-1zm6 23q-3-4 3-5l4 2q5-9 10 0l-4 3-6-1q-1 6-7 1M29 8q7 3 7 12L26 10Z"/>
  </svg>;
}
function WelcomeArt(){
  return <svg className={s.art} viewBox="0 0 220 190" aria-hidden="true">
    <defs>
      <linearGradient id="pocket" x2=".3" y2="1"><stop stopColor="#746296"/><stop offset="1" stopColor="#302845"/></linearGradient>
      <linearGradient id="mint"><stop stopColor="#ad5bff"/><stop offset="1" stopColor="#00e6ac"/></linearGradient>
    </defs>
    <g transform="rotate(-9 110 100)">
      <rect x="37" y="61" width="144" height="110" rx="18" fill="#24203a"/>
      <g transform="rotate(-36 70 60)"><rect x="46" y="36" width="45" height="27" rx="7" fill="#ffcf65"/><path d="M46 45h45" stroke="#38294d" strokeWidth="5"/></g>
      <g transform="rotate(-28 123 90)"><rect x="101" y="49" width="45" height="89" rx="10" fill="#ff815c"/><text x="111" y="78" fontWeight="800" fontSize="17">Pay</text></g>
      <circle cx="79" cy="105" r="27" fill="#fff"/><path d="M69 96q3-8 6 0m5 0q3-8 6 0" fill="none" stroke="#59488a" strokeWidth="2"/>
      <circle cx="153" cy="48" r="35" fill="#0b0b12"/>
      <path fill="url(#mint)" d="M141 30h31l-7 9h-31zm-7 14h31l7 9h-31zm7 14h31l-7 9h-31z"/>
      <path fill="url(#pocket)" d="M37 109Q69 93 102 109Q114 115 122 107Q148 82 181 93V151Q181 170 162 170H56Q37 170 37 151Z"/>
    </g>
  </svg>;
}
const sample=[
  ["$1","1.5M",.00177,279.7,"#89876b"],["TAPP","853K",.00089,65.9,"#784ae2"],["neet","35M",.03468,18.68,"#777"],
  ["xORCA","11M",1.82,8.08,"#55606b"],["ORCA","65M",1.07,9.75,"#fac34f"],
  ["BTC","",49584,.36,"#fb9620"],["HYPE","",70.11,1.18,"#129d89"],["SUI","",.572,-2.21,"#2272cc"],
  ["ZEC","14B",808.98,.69,"#d99520"],["FIGHT","47M",.02283,-.2,"#c12641"],["GWEI","4.4M",.01689,-9.75,"#06a5cd"]
] as const;
const articles=[
  ["36 Sources · 2h","US spot Bitcoin ETFs drew $282 million on Christmas Eve, reversing weekly outflows, though December remained mixed.","BTC  +0.3%"],
  ["8 Sources · 3h","A pseudonymous XRP Ledger developer has proposed burning 30.8 billion XRP, about $25 billion in tokens.","XRP  -0.7%"],
  ["7 Sources · 4h","Lido operator LaunchNodes begins exiting its Ethereum validators after a security breach, a process monitored by the network.","ETH  +0.4%"],
];
const menu=[
  ["Profile",User],["Chats",MessageCircle],["Watchlist",Heart],["History",Clock],["Refer and Earn",Gift],["Settings",Settings],["Help & Support",CircleHelp]
] as const;
const groups=[
  [["Manage Accounts",Wallet],["Preferences",SlidersHorizontal],["Security & Privacy",LockKeyhole]],
  [["Active Networks",Globe],["Contacts",User],["Connected Apps",Layers]],
  [["Developer Settings",Wallet]],
  [["Help & Support",CircleHelp],["Invite your friends",Heart],["About Orbitveil",Info]]
] as const;
const shortcuts=[["Send",Send],["Receive",QrCode],["Add Cash",CircleDollarSign],["Withdraw",Wallet],["Trade",Shuffle]] as const;

function canNotify() {
  return "Notification" in window && "serviceWorker" in navigator &&
    (window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true) &&
    window.location.pathname === "/apps/stock-portfolio";
}

async function notifyActivity(title: string, entry: string) {
  if (!canNotify() || Notification.permission !== "granted") return;
  try {
    const registration = await navigator.serviceWorker.getRegistration("/apps/stock-portfolio");
    if (registration?.active) {
      await registration.showNotification("Orbitveil · " + title, {
        body: entry + " · Simulation",
        icon: "/apps/stock-portfolio/192.png",
        data: { openSimulator: true },
      });
    }
  } catch {
    // The completed transaction remains visible in History if system alerts fail.
  }
}
const preferences:Record<string,string[]>={
  "Preferences":["Hide balances","Compact market rows","Show news"],
  "Security & Privacy":["Use Face ID Authentication","Require authentication","Upgrade Wallet Security","Blocked Accounts","Show Wallet Shortcuts","Share Anonymous Analytics"],
  "Developer Settings":["Test networks","Show asset symbols"],
  "Active Networks":["Solana","Ethereum","Bitcoin"]
};
const info:Record<string,string>={
  "Help & Support":"Use + to add practice funds, send to a demo contact or try a token swap. Open Account 1 to see your portfolio. Changes last for this session.",
  "About Orbitveil":"Orbitveil is an interactive EazyTool simulation. Prices, news and accounts are fictional.",
  "Refer and Earn":"Invite friends to explore the simulator with practice code ORBIT-DEMO.",
  "Invite your friends":"Your practice invitation code is ORBIT-DEMO.",
  "Connected Apps":"No apps connected. This practice wallet stays offline.",
  "Followers":"No followers yet.",
  "Auth Factors":"This simulation uses a practice account. No credentials are required.",
  "Verify my profile":"Verification is unavailable for fictional profiles.",
  "Solana 101":"Solana is a network for tokens and applications. SOL is its native token.",
  "Memecoins 101":"These tokens follow community trends. Try comparing their sample prices in Trade.",
  "Prediction Markets":"Choose an outcome on Predict and save your practice pick in this session.",
  "View Disclosures":"All activity and market information here are fictional. No funds move."
};
export function Orbit({tab,go,tabs,config,items,money,history,blocked,children,fundedSummary,open,transact}:Props){
  const [stack,setStack]=useState<string[]>([]);
  const page=stack.at(-1)??"";
  const [query,search]=useState("");
  const [filter,choose]=useState("Trending");
  const [expanded,expand]=useState(false);
  const [promo,showPromo]=useState(true);
  const [watch,save]=useState<string[]>([]);
  const [prefs,update]=useState<Record<string,boolean>>({"Show news":true,"Use Face ID Authentication":true,"Show Wallet Shortcuts":true,"Share Anonymous Analytics":true,Solana:true,Ethereum:true,Bitcoin:true});
  const [name,rename]=useState(config.profileName.replace(/[^a-zA-Z0-9_]/g,"")||"Orbit");
  const [bio,describe]=useState("");
  const [bank,setBank]=useState("Apple Pay");
  const [network,setNetwork]=useState("Solana");
  const [cash,selectCash]=useState(false);
  const [amount,enter]=useState("");
  const [recipient,address]=useState("");
  const [pick,setPick]=useState("");
  const [copied,copy]=useState(false);
  const [messages,post]=useState<string[]>([]);
  const [text,write]=useState("");
  const push=(next:string)=>{search("");copy(false);enter("");setStack(old=>[...old,next])};
  const back=()=>{search("");setStack(old=>old.slice(0,-1))};
  const reset=()=>{search("");setStack([])};
  const jump=(next:string)=>{reset();go(next)};
  const legacy=(next:string)=>{go(next);search("");setStack([["Portfolio","Swap","Predictions","Market rankings"][tabs.indexOf(next)]])};
  const note=(title:string,body:ReactNode=info[title])=>open({title,body});
  const show=(title:string)=>info[title]?note(title):push(title);
  const code="DEMO-"+(cash?"CASH":network.toUpperCase())+"-"+name;
  async function clipboard(value:string){
    try {await navigator.clipboard.writeText(value);copy(true)}
    catch {note("Copy manually",value)}
  }
  const markets:DashboardItem[]=[...sample.map(([symbol,cap,value,change,color])=>({symbol,name:cap?"$"+cap+" MC":symbol,value,change,color})),...items];
  const matches=(v:string)=>v.toLowerCase().includes(query.trim().toLowerCase());
  const row=(item:DashboardItem)=>{
    const {symbol,value,color,change}=item;
    const saved=watch.includes(symbol);
    const price=money(value,value>=1000&&Number.isInteger(value)?0:value<1?Math.max(3,String(value).split(".")[1]?.length||0):2);
    return <button key={symbol} className={s.row} data-small={prefs["Compact market rows"]} onClick={()=>open({title:symbol,body:<p>{price} · {change}% today</p>,
      action:saved?"Remove from watchlist":"Add to watchlist",confirm:()=>{save(saved?watch.filter(x=>x!==symbol):[...watch,symbol]);open(null)}})}>
      <i style={{background:color,color:color==="#ffffff"?"black":"white"}}>{symbol==="BTC"?"₿":symbol==="ETH"?"♦":symbol==="SOL"?<em/>:symbol.slice(0,2)}</i>
      <span>{symbol} {item.name.startsWith("$")&&<BadgeCheck size={14} fill="var(--accent)" color="#222"/>}
        {item.name.startsWith("$")&&<small>{item.name}</small>}</span>
      <span>{price}<small className={change<0?s.red:s.green}>{change>0?"+":""}{change}%</small></span>
    </button>;
  };
  const rows=(symbols:string[])=>symbols.map(symbol=>markets.find(m=>m.symbol===symbol)).filter((m):m is DashboardItem=>!!m).map(row);
  const heading=(title:string,fn:()=>void)=><button className={s.heading} onClick={fn}>{title}<ChevronRight size={18}/></button>;
  const link=(title:string,fn:()=>void,extra?:ReactNode)=><button className={s.link} onClick={fn}>{title}<span>{extra}</span><ChevronRight size={17}/></button>;
  const find=(label:string)=><label className={s.search}><Search size={19}/><input type="search" aria-label={label} placeholder={label} value={query} onChange={e=>search(e.target.value)}/></label>;
  const chip=(title:string,fn:()=>void)=><button className={s.chip} onClick={fn}>{title}</button>;
  const select=(title:string,choices:string[],fn:(v:string)=>void)=>note(title,choices.map(v=><div key={v}>{link(v,()=>{fn(v);open(null)})}</div>));
  const tradeRows=filter==="Watchlist"?watch:filter==="Memes"?["neet","DOGE","HAT","TAPP"]:filter==="Perps"?["BTC","ETH","SOL","HYPE"]:filter==="Graduated"?["FIGHT","ORCA","xORCA"]:["ZEC","FIGHT","GWEI","TAPP","ORCA"];
  const news=articles.map(([source,title,ticker])=><button key={title} className={s.news} onClick={()=>note(source,title)}><small>{source}</small><span>{title}</span><b className={ticker.includes("-")?s.red:s.green}>{ticker}</b></button>);
  const learn=["Solana 101","Memecoins 101","Prediction Markets"];
  const sites=["Famous Fox","Photon","GMGN"];
  const list=(labels:string[])=><div className={s.group}>{labels.map((label,i)=><button key={label} onClick={()=>note(label,info[label]??label+" · Demo listing for exploring sample token activity.")}><i>{label[0]}</i><span>{label}<small>{learn.includes(label)?["A beginner’s guide to Solana","Memecoin starter guide","How prediction markets work"][i]:i?"DeFi":"Tools"}</small></span><ArrowUpRight size={16}/></button>)}</div>;
  const prediction=(label:string)=>open({title:"Your prediction",body:label,action:"Save demo pick",confirm:()=>{setPick(label);open(null)}});
  const primary=(label:string,fn:()=>void,disabled=false)=><button className={s.primary} disabled={disabled} onClick={fn}>{label}</button>;
  const handle="@"+name;
  const amountValue=Number(amount)||0;
  const sending=page==="Send amount";
  const withdrawing=page==="Withdraw";
  const debiting=sending || withdrawing;
  const insufficient=debiting && amountValue>config.secondaryValue;

  async function enableNotifications() {
    if (!canNotify()) {
      note("Activity notifications", "Open Orbitveil from your home screen to enable device alerts.");
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      note("Activity notifications", permission === "granted"
        ? "Alerts are on for simulated deposits, transfers and withdrawals."
        : permission === "denied"
          ? "Allow Orbitveil notifications in your device or browser settings."
          : "You can enable alerts later in Orbitveil settings.");
    } catch {
      note("Activity notifications", "Device alerts are unavailable. You can still see completed activity in History.");
    }
  }

  function confirm(){
    if (amountValue <= 0 || insufficient) return;
    const amountLabel = money(amountValue);
    const destination = sending ? " to " + recipient : withdrawing ? " to Practice bank" : " via " + bank;
    const action = sending ? "Send" : withdrawing ? "Withdraw" : "Add";
    const entry = sending ? "Sent " + amountLabel + " to " + recipient
      : withdrawing ? "Withdrew " + amountLabel + " to Practice bank"
      : "Added " + amountLabel + " via " + bank;
    const title = sending ? "Transfer complete" : withdrawing ? "Withdrawal complete" : "Cash added";
    open({title:"Review",body:action + " " + amountLabel + destination,action:"Confirm simulation",confirm:()=>{
      transact(debiting?-amountValue:amountValue,entry);
      if(debiting)reset();
      else jump("Home");
      void notifyActivity(title, entry);
      const body = entry + " · Added to History.";
      if (canNotify() && Notification.permission === "default") {
        open({title:"Simulation complete",body,action:"Enable activity notifications",confirm:enableNotifications});
      } else {
        note("Simulation complete",body);
      }
    }});
  }
  const legacyPage=["Portfolio","Swap","Predictions","Market rankings"].includes(page);
  const active=page==="Actions"||page==="Drawer";
  return <div className={s.orbit} inert={blocked} onKeyDown={e=>{if(e.key==="Escape"&&page){e.stopPropagation();back()}}}>
    <div className={s.base} aria-hidden={!!page} inert={!!page} data-drawer={page==="Drawer"}>
      <header><button aria-label="Profile and settings" onClick={()=>push("Drawer")}><Portrait/></button>
        {tabs.map(t=><button key={t} aria-pressed={t===tab} onClick={()=>jump(t)}>{t}</button>)}
      </header>
      <main key={query?"search":tab}>
        {query?<>{markets.filter(m=>matches(m.name+" "+m.symbol)).map(row)}
          {!markets.some(m=>matches(m.name+" "+m.symbol))&&<p>No markets found</p>}</>:<>
        {tab==="Home"&&<>
          {fundedSummary ? <>
            {prefs["Hide balances"] ? <h2 aria-label="Portfolio balance hidden">••••</h2> : fundedSummary}
            {link("View portfolio",()=>legacy("Home"))}
            {chip("Add Funds",()=>select("Add Funds",["Add Cash","Receive"],push))}
          </> : <div className={s.welcome}>
            <button aria-label="View portfolio" onClick={()=>legacy("Home")}><WelcomeArt/></button>
            <h2>Welcome to Orbitveil</h2><p>Add cash or crypto to start trading</p>
            {primary("Add Funds",()=>select("Add Funds",["Add Cash","Receive"],push))}
          </div>}
          {promo&&<div className={s.promo}>
            <button onClick={()=>jump("Predict")}><small>6 days ’til 2027 <Gift size={13}/></small>Will NVDA price be higher or lower in the next 5 min?<b>Make your call ›</b><i><Gift size={60}/></i></button>
            <button aria-label="Dismiss" onClick={()=>showPromo(false)}><X size={15}/></button>
          </div>}
          {heading("Trending",()=>jump("Trade"))}{rows(["$1","TAPP","neet","xORCA","ORCA"])}
          {heading("Majors",()=>legacy("Explore"))}{rows(["BTC","ETH","SOL","HYPE","SUI"])}
          <h3>Support</h3>
          {["View FAQ","Chat with us","View Disclosures"].map((t,i)=><div key={t}>{link(t,()=>show(["Help & Support","Chats","View Disclosures"][i]))}</div>)}
        </>}
        {tab==="Trade"&&<>
          <div className={s.between}><h3>Hot Markets</h3><button aria-label="Watchlist" onClick={()=>push("Watchlist")}><Heart size={19}/></button></div>
          <p>Based on trader activity</p>
          <div className={s.rail}>{["TAPP","ORCA","ZEC"].map((v,i)=><button className={s.hot} key={v} onClick={()=>legacy("Trade")}>
            <strong>{v}</strong><b>{money([.00089,1.07,808.98][i],i?2:5)}</b><small>↗ {2.9-i}k traders in 4h</small>
          </button>)}</div>
          {heading("Explore Markets",()=>legacy("Explore"))}
          <div className={s.rail}>{["Watchlist","Trending","Perps","Memes","Graduated"].map(t=><button key={t} aria-label={t} aria-pressed={filter===t} onClick={()=>{choose(t);expand(false)}}>{t==="Watchlist"?<Heart size={16}/>:t}</button>)}</div>
          {rows(tradeRows)}{!tradeRows.length&&<p>Tap a market to add it to your watchlist.</p>}
          {expanded&&items.filter(m=>!tradeRows.includes(m.symbol)).map(row)}
          <button className={s.more} onClick={()=>expand(!expanded)}>{expanded?"Show less":"Show More"}</button>
          {heading("Top Traders",()=>note("Top Traders","Practice leaderboard ranked by portfolio growth."))}
          {["@HeaviestCoinBag","@shadowshadowshadow"].map((t,i)=><div key={t}>{link(t,()=>note(t,(6+i)+"K followers · Practice trader"),<b className={s.green}>+{money(i?21189.94:25190.83)}</b>)}</div>)}
          {prefs["Show news"]&&<>{heading("News",()=>jump("Explore"))}{news}</>}
        </>}
        {tab==="Predict"&&<>
          <section className={s.match}>
            <div><i>O</i>0　-　0<i>W</i></div>
            <p>OLEU <b>• Live　79′</b> WEST</p><hr/>
            <footer>{chip("21%",()=>prediction("OLEU wins"))}{chip("15%",()=>prediction("WEST wins"))}</footer>
          </section>
          {heading("Upcoming",()=>legacy("Predict"))}
          <div className={s.rail}>{["Hull City vs Liverpool","POR Trail Blazers vs LA","Virginia vs Northwestern"].map((t,i)=><button key={t} className={s.game} onClick={()=>prediction(t)}><i>{t[0]}</i>{t}<small>{["66′","Q2 · 7:05","Q3 · 13:27"][i]} · Live</small></button>)}</div>
          {heading("Up or Down",()=>legacy("Predict"))}
          <section className={s.chart}><div><i>₿</i><span>{money(49591.82)}<small>Target {money(49591.39)}</small></span><small>04:49</small></div>
            <svg viewBox="0 0 320 118"><path d="M0 106L24 90 39 86 84 62 90 64 121 50 136 48 148 37 159 39 201 22 224 18" stroke="#75f580" strokeWidth="2" fill="none"/><circle cx="224" cy="18" r="4" fill="#75f580"/><path d="M0 28H320" stroke="#aaa" strokeDasharray="5 5"/><text x="245" y="23" fill="white" fontSize="13">{money(49591.39)}</text></svg>
            <footer>{chip("▲ Up · 44%",()=>prediction("BTC Up"))}{chip("▼ Down · 56%",()=>prediction("BTC Down"))}</footer>
          </section>
          {pick&&<p>My pick · {pick}</p>}
          {heading("Football",()=>legacy("Predict"))}
          {[["Virginia","Northwestern"],["James Madison","Pittsburgh"],["SF 49ers","KC Chiefs"]].map(([a,b],i)=><div key={a} className={s.group}><h4>{a} vs {b} · {["Q3","in 4m","in 1d"][i]}</h4>{[a,b].map((team,j)=><button key={team} onClick={()=>prediction(team)}><i>{team[0]}</i>{team}<small>{(j?[58,20,40]:[42,80,60])[i]}%</small></button>)}</div>)}
          {heading("More predictions",()=>legacy("Predict"))}
        </>}
        {tab==="Explore"&&<>
          <div className={s.rail}><button onClick={()=>note("Sites",list(sites))}><Globe size={20} color="#68abff"/>Sites</button><button onClick={()=>note("Learn",list(learn))}><BookOpen size={20} color="#ff2548"/>Learn</button></div>
          {prefs["Show news"]&&<>{heading("What’s Happening",()=>note("News",news))}{news}</>}
          {heading("Lists",()=>legacy("Explore"))}
          {[["Graduated","Bonding","DeFi","Hype"],["Top Gainers","Top Volume","Memes"]].map(group=><div className={s.rail} key={group[0]}>{group.map(t=><button key={t} onClick={()=>{choose(t==="Graduated"||t==="Memes"?t:"Trending");jump("Trade")}}><Rocket size={15} color="var(--accent)"/>{t}</button>)}</div>)}
          {heading("Earnings",()=>push("Earnings"))}
          <div className={s.rail}>{["MU","TSM","INTC"].map((t,i)=><button key={t} className={s.game} onClick={()=>note(t,"Sample earnings · "+["Beat 1.11%","13 January","24 January"][i])}><i>{t[0]}</i>{t}<small>{["+0.02%","+0.05%","-0.1%"][i]}</small></button>)}</div>
          {heading("Trending Sites",()=>note("Sites",list(sites)))}{list(sites)}
          {heading("Learn",()=>note("Learn",list(learn)))}{list(learn)}
        </>}
        </>}
      </main>
      <footer className={s.dock}>{find("Search Orbitveil")}<button aria-label="Portfolio actions" onClick={()=>push("Actions")}><Plus size={28}/></button></footer>
    </div>
    {active&&<button className={s.scrim} aria-label="Dismiss menu" onClick={reset}/>}
    {page==="Actions"&&<aside className={s.actions}>{shortcuts.map(([t,Icon])=><button key={t} onClick={()=>t==="Trade"?legacy("Trade"):push(t)}>{t}<i><Icon size={20}/></i></button>)}<button aria-label="Close" onClick={reset}><X/></button></aside>}
    {page==="Drawer"&&<aside className={s.drawer}>
      <div className={s.between}><Portrait/><button aria-label="Copy username" onClick={()=>clipboard(handle)}>{copied?<Check/>:<Copy/>}</button></div>
      <h2>{handle}</h2><button onClick={()=>push("Manage Profile")}>Connect your X account</button>
      <button onClick={()=>legacy("Home")}><i>A1</i> Account 1 <ChevronDown size={17}/></button>
      {menu.map(([t,Icon])=><button key={t} onClick={()=>show(t)}><Icon size={19}/>{t}</button>)}
    </aside>}
    {page&&!active&&<section key={page} className={s.panel} data-page={page} role="dialog" aria-label={page}>
      <header><button aria-label="Back" onClick={back}>{stack.length>2?<ChevronLeft/>:<X/>}</button>{page==="Profile"?handle:page==="Swap"?"Trade":page}
        {page==="Send"&&<button aria-label="New contact" onClick={()=>push("Contacts")}><Plus/></button>}</header>
      {page==="Earnings"&&<Earnings/>}
      {legacyPage&&children}
      {page==="Settings"&&<>
        {find("Search")}
        {matches("Activity notifications")&&<div className={s.group}>{link("Activity notifications",()=>push("Activity notifications"))}</div>}
        {matches(handle)&&<div className={s.group}><button onClick={()=>push("Manage Profile")}><Portrait/>{handle}<ChevronRight/></button></div>}
        {groups.map(group=><div key={group[0][0]} className={s.group}>{group.filter(([t])=>matches(t)).map(([t,Icon])=><button key={t} onClick={()=>show(t)}><Icon size={17}/>{t}<small>{t==="Manage Accounts"?"1":t==="Active Networks"?"All":""}</small><ChevronRight/></button>)}</div>)}
      </>}
      {page==="Activity notifications"&&<>
        <p>Get device alerts when Orbitveil completes a simulated deposit, transfer or withdrawal.</p>
        {canNotify() && Notification.permission === "granted"
          ? <p role="status">Activity notifications are on. Manage access in your device or browser settings.</p>
          : primary("Enable notifications",enableNotifications)}
      </>}
      {preferences[page]?.map(t=><div className={s.group} key={t}><button role="switch" aria-checked={!!prefs[t]} onClick={()=>update({...prefs,[t]:!prefs[t]})} disabled={page==="Active Networks"&&prefs[t]&&preferences[page].filter(n=>prefs[n]).length===1}>{t}<u/></button></div>)}
      {page==="Manage Accounts"&&link("Account 1",()=>legacy("Home"),prefs["Hide balances"]?"••••":money(config.primaryValue))}
      {page==="Profile"&&<>
        <div className={s.stats}><Portrait/><span>Trade Volume<small>{money(0)}</small></span><span>Followers<small>0</small></span><span>Following<small>0</small></span></div>
        <p>{bio}</p><div className={s.rail}>{chip("Manage Profile",()=>push("Manage Profile"))}{chip(copied?"Copied":"Share Profile",()=>clipboard("Orbitveil simulation "+handle))}</div>
        {heading("History",()=>push("History"))}{history[0]||"No activity yet"}
      </>}
      {page==="Manage Profile"&&<>
        <div className={s.profile}><Portrait/><button aria-label="Edit username" onClick={()=>push("Username")}><Pencil size={16}/></button></div><p>About</p>
        <div className={s.group}>{link("Username",()=>push("Username"),handle)}{link("Bio",()=>push("Bio"),bio.slice(0,12))}
          {["X","TikTok"].map(t=><button key={t} onClick={()=>update({...prefs,[t]:!prefs[t]})}>{prefs[t]?"Disconnect":"Connect"} your {t} account<ChevronRight/></button>)}
        </div>
        <p>Manage</p><div className={s.group}>{link("Followers",()=>show("Followers"),"0")}{link("Auth Factors",()=>show("Auth Factors"),"1")}{link("Privacy",()=>update({...prefs,private:!prefs.private}),prefs.private?"Private":"Public")}{link("Verify my profile",()=>show("Verify my profile"))}</div>
      </>}
      {(page==="Username"||page==="Bio")&&<form onSubmit={e=>{e.preventDefault();const value=String(new FormData(e.currentTarget).get("value")).trim();if(page==="Username")rename(value);else describe(value);back()}}>
        <label className={s.search}><Pencil size={17}/><input name="value" aria-label={page} defaultValue={page==="Username"?name:bio} maxLength={page==="Username"?25:140} pattern={page==="Username"?"[a-zA-Z0-9_]+":undefined} required={page==="Username"}/></label>
        <button className={s.primary}>Save</button></form>}
      {page==="Chats"&&<><h3>Trending</h3><div className={s.group}>{["BTC Up or Down · 5m","Hull City vs Liverpool","BTC Up or Down · 15m"].map((t,i)=><button key={t} onClick={()=>jump("Predict")}><i>{i===1?"H":"₿"}</i>{t}<small>{[29,18,11][i]}</small></button>)}</div>
        <h3>Recent</h3>{!messages.length&&<p>No chats to show yet.</p>}{messages.map((m,i)=><p key={i}>{m}</p>)}
        <form onSubmit={e=>{e.preventDefault();if(text.trim()){post([...messages,text]);write("")}}}><label className={s.search}><input value={text} placeholder="Practice message" maxLength={120} onChange={e=>write(e.target.value)}/><button aria-label="Post"><Send size={17}/></button></label></form></>}
      {page==="History"&&(history.length?history.map((entry,i)=><div className={s.group} key={i}>{link(entry,()=>note("Activity",entry))}</div>):<p>No simulated activity yet.</p>)}
      {page==="Watchlist"&&(watch.length?rows(watch):<p>Tap a market and select Add to watchlist.</p>)}
      {page==="Contacts"&&["Jordan","Alex","Taylor"].map(n=><div key={n}>{link(n,()=>{address(n);push("Send amount")})}</div>)}
      {page==="Send"&&<>
        <div className={s.empty}><Send size={54} color="var(--accent)"/>No recent sends<p>You can search a username and wallet<br/>or create a contact or bank account.</p></div>
        <form className={s.bottom} onSubmit={e=>{e.preventDefault();if(recipient.trim())push("Send amount")}}>
          <label className={s.search}><Search size={17}/><input aria-label="Recipient" placeholder="@username or wallet" value={recipient} maxLength={55} onChange={e=>address(e.target.value)}/>
          <button type="button" aria-label="Practice scan" onClick={()=>address("@demo")}><QrCode size={18}/></button></label>
          {recipient.trim()&&<button className={s.primary}>Continue</button>}
        </form>
      </>}
      {page==="Receive"&&<>
        <div className={s.switch}>{["Tokens","Cash"].map((t,i)=><button key={t} aria-pressed={cash===!!i} onClick={()=>{selectCash(!!i);copy(false)}}>{t}</button>)}</div>
        <div className={s.pattern} aria-label="Decorative practice code"><svg viewBox="0 0 304 304" aria-hidden="true">{Array.from({length:38*38},(_,i)=>Math.sin(i*478.173)>-.12?<circle key={i} cx={4+i%38*8} cy={4+Math.floor(i/38)*8} r="2.55" fill="white"/>:null)}</svg><i/><i/><i/><strong>DEMO</strong></div>
        {link(cash?"Cash":network,()=>select("Receive",["Solana","Ethereum","Bitcoin"].filter(n=>prefs[n]),v=>{setNetwork(v);selectCash(false);copy(false)}),code.slice(0,16))}
        <div className={s.bottom}>{primary(copied?"Copied":"Copy Address",()=>clipboard(code))}{chip("Share",()=>note("Share practice address",code))}</div>
      </>}
      {(page==="Add Cash"||debiting)&&<>
        <output>{money(amountValue,amount.includes(".")?2:0)}</output>
        <div className={s.bottom}>
          {debiting?<p>To {withdrawing?"Practice bank":recipient} · Available {money(config.secondaryValue)}</p>:link(bank,()=>select("Payment method",["Apple Pay","Demo debit","Practice bank"],setBank))}
          <div className={s.rail}>{(debiting?[.25,.5,1]:[50,100,500]).map(v=><span key={v}>{chip(debiting?v*100+"%":money(v,0),()=>enter(String(debiting?Math.floor(config.secondaryValue*v*100)/100:v)))}</span>)}</div>
          <div className={s.keys}>{["1","2","3","4","5","6","7","8","9",".","0","Backspace"].map(k=><button aria-label={k} key={k} onClick={()=>{const next=k==="Backspace"?amount.slice(0,-1):amount+k;if(/^\d{0,7}(\.\d{0,2})?$/.test(next))enter(next)}}>{k==="Backspace"?<Delete/>:k}</button>)}</div>
          {amountValue>0&&primary(insufficient?"Insufficient cash":"Review",confirm,insufficient)}
        </div>
      </>}
    </section>}
  </div>;
}
function Earnings(){
  const [view,filter]=useState("All");
  const reports=["COIN","NVDA","SPCX","GOOGL","CRCL","MU","SNDK","MSTR","AAPL","META","AMZN","TSLA","HOOD","TSM","INTC"];
  const values=[4397.95,6.13,230.64,-14.1,132.89,1.11,5.01,82.66,3.64,7.68,-5.64,10.14,-9.01];
  return <>
    <h2>Earnings</h2>
    <p>Explore earnings reports and upcoming announcements in this simulated market.</p>
    <div className={s.rail}>{["All","Reported","Upcoming"].map(t=><button key={t} aria-pressed={view===t} onClick={()=>filter(t)}>{t}</button>)}</div>
    <div className={s.between}><small>Company</small><small>Results</small></div>
    {reports.map((symbol,i)=>{
      const result=values[i];
      if(view!=="All" && (view==="Upcoming")!==(result===undefined))return null;
      return <div className={s.report} key={symbol}>{symbol}{result===undefined?<span>{i===13?"13":"24"} January</span>:
        <span className={result>0?s.green:s.red}>{Math.abs(result)}% {result>0?"Beat":"Miss"}</span>}</div>;
    })}
  </>;
}
