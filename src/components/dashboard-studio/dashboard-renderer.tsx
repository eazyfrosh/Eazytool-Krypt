"use client";

import { useMemo, useState } from "react";
import { SprigMoney } from "./sprig-money";
import { ExchangeHome } from "./asterfold";
import { VicoWallet, type Story } from "./vico-wallet";
import { PaymentsHome, PaymentsCards, PaymentsCrypto, paymentFeed, type VicoOrder } from "./vico-circle";
import { Gift, Waves } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ArrowDownLeft, ArrowLeft, ArrowRight, ArrowUpRight, BadgeDollarSign, Banknote, BatteryMedium, Bell, Bitcoin, Building2, Check, CheckCircle2, ChevronRight, CircleDollarSign, Clock3, Copy, CreditCard, EyeOff, FileText, HelpCircle, House, Smile, Landmark, LockKeyhole, LogOut, MoreHorizontal, Moon, Pencil, PiggyBank, Plus, QrCode, Search, Send, Settings, ShieldCheck, Signal, SlidersHorizontal, Smartphone, TrendingUp, Trophy, UserRound, WalletCards, Wifi, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { PaymentsProfile, paymentInitials } from "./payments-profile";
import { StockPortfolio, StockThumbnail } from "./stock-portfolio";
import { BusinessRevenue, RevenueThumbnail } from "./business-revenue";
import { SprigProfile, type AccountState } from "./sprig-profile";
import type { SprigEntry } from "@/schemas/dashboard-studio";
import { recordSprigEntry } from "./sprig-history";
import { CryptoPayScreen } from "./sprig-pay";
import { CommerceWallet, WalletThumbnail } from "./commerce-wallet";
import type { DashboardConfig, DashboardMetric, DashboardTemplate, EditableField, EditTarget } from "@/templates/dashboard-studio/types";

type EditableKey = EditableField["key"];
type RendererProps = { saveChanges?: (patch:Partial<DashboardConfig>)=>boolean; scenario?:boolean; template: DashboardTemplate; config: DashboardConfig; editMode?: boolean; onEditField?: (field: EditTarget) => void };

export function formatDashboardValue(value: number, currency: DashboardConfig["currency"]) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard", maximumFractionDigits: Math.abs(value) >= 10_000 ? 0 : 2 }).format(value);
}

function formatMetric(metric: DashboardMetric, value: number, currency: DashboardConfig["currency"]) {
  if (metric.format === "currency") return formatDashboardValue(value, currency);
  if (metric.format === "percent") return `${Math.abs(value).toFixed(1)}%`;
  return new Intl.NumberFormat("en-US", { notation: value > 100_000 ? "compact" : "standard", maximumFractionDigits: 0 }).format(Math.abs(value));
}

function EditableTap({ field, editMode, onEditField, className = "", children }: { field: EditableKey; editMode: boolean; onEditField?: (field: EditableKey) => void; className?: string; children: React.ReactNode }) {
  if (!editMode) return <div className={className}>{children}</div>;
  return <button type="button" onClick={(event) => { event.stopPropagation(); onEditField?.(field); }} className={`group/edit relative w-full rounded-xl text-left outline outline-2 outline-violet-500/70 ${className}`} aria-label={`Edit ${field}`}>{children}<span className="absolute -right-2 -top-2 z-10 grid size-6 place-items-center rounded-full bg-violet-600 text-white shadow-lg"><Pencil className="size-3" /></span></button>;
}

function TideMark() { return <Waves className="size-4 text-blue-600"/>; }

function DashboardChart({ config }: { config: DashboardConfig }) {
  const common = { data: config.chartData, margin: { top: 8, right: 3, bottom: 0, left: 3 } };
  const axes = <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .4, fontSize: 9 }} />;
  const tooltip = <Tooltip contentStyle={{ background: "#15171f", border: "1px solid #ffffff18", borderRadius: 12, fontSize: 11 }} />;
  const content = config.chartStyle === "bar" ? <BarChart {...common}><CartesianGrid stroke="currentColor" strokeOpacity={.07} vertical={false} />{axes}{tooltip}<Bar dataKey="value" fill={config.accentColor} radius={[5, 5, 0, 0]} /></BarChart> : config.chartStyle === "line" ? <LineChart {...common}><CartesianGrid stroke="currentColor" strokeOpacity={.07} vertical={false} />{axes}{tooltip}<Line dataKey="value" stroke={config.accentColor} strokeWidth={3} dot={false} /></LineChart> : <AreaChart {...common}><defs><linearGradient id={`chart-${config.accentColor.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={config.accentColor} stopOpacity={.45} /><stop offset="1" stopColor={config.accentColor} stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="currentColor" strokeOpacity={.07} vertical={false} />{axes}{tooltip}<Area type="monotone" dataKey="value" stroke={config.accentColor} strokeWidth={3} fill={`url(#chart-${config.accentColor.slice(1)})`} /></AreaChart>;
  return <ResponsiveContainer width="100%" height="100%">{content}</ResponsiveContainer>;
}

const navigation = [
  { id: "Dashboard", label: "Home", icon: House },
  { id: "Activity", label: "Activity", icon: Clock3 },
  { id: "Profile", label: "Profile", icon: UserRound },
  { id: "Settings", label: "Settings", icon: Settings },
] as const;

const bankingNavigation = [
  { id: "Dashboard", label: "Home", icon: House },
  { id: "Wallet", label: "Wallet", icon: WalletCards },
  { id: "Scan", label: "Scan", icon: QrCode },
  { id: "Activity", label: "Activity", icon: ArrowRight },
  { id: "More", label: "More", icon: MoreHorizontal },
] as const;

const walletNavigation = [
  { id: "Dashboard", label: "Money", icon: Landmark },
  { id: "Pay", label: "Pay", icon: CircleDollarSign },
  { id: "Activity", label: "Activity", icon: Clock3 },
] as const;

const paymentsNavigation = [
  { id: "Dashboard", label: "Home", icon: House },
  { id: "Cards", label: "Cards", icon: CreditCard },
  { id: "PayRequest", label: "Pay/Request", icon: Send },
  { id: "Crypto", label: "Crypto", icon: Bitcoin },
  { id: "Me", label: "Me", icon: UserRound },
] as const;



type AppScreen = (typeof navigation)[number]["id"] | "Wallet" | "More" | "Pay" | "Cards" | "Crypto" | "Me" | "PayTransfer" | "Plan" | "Benefits" | "Menu";

function PaymentsNavigation({ active, initials, onSelect }: {
  active: AppScreen;
  initials: string;
  onSelect: (id: (typeof paymentsNavigation)[number]["id"]) => void;
}) {
  return (
    <nav className="absolute inset-x-0 bottom-0 z-20" aria-label="Payments navigation">
      {paymentsNavigation.map(({ id, label, icon: Icon }) => (
        <button key={id} onClick={() => onSelect(id)} aria-current={active === id ? "page" : undefined}
          className={id === "PayRequest" ? "payments-primary" : undefined}>
          <span className={id === "Me" ? "payments-icon payments-me" : "payments-icon"} aria-hidden="true">
            {id === "PayRequest" ? "V" : id === "Me" ? initials :
              id === "Crypto" ? <Bitcoin className="size-[21px] rounded-full bg-current p-0.5" stroke="white" /> :
              <Icon size={22} fill="currentColor" stroke={id === "Cards" ? "white" : "currentColor"} />}
          </span>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

export function DashboardRenderer({ template, config, editMode = false, onEditField, saveChanges, scenario }: RendererProps) {
  const [detail,showDetail]=useState(false);
  const [purchases,setPurchases]=useState<Story[]>([]);
  const [orders,setOrders]=useState<VicoOrder[]>([]);
  const [account,setAccount] = useState<AccountState>({});
  const [options,setOptions] = useState<Record<string,boolean>>({});
  const [exerciseEntries,setExerciseEntries]=useState<SprigEntry[]>([]);
  const [entries,setEntries] = useState<{name:string;value:number}[]>([]);
  const adjustment=entries.reduce((sum,entry)=>sum+entry.value,0);
  const toggle=(key:string)=>setOptions(prev=>({...prev,[key]:!prev[key]}));
  const playOptions={options,toggle};
  const [active, setActive] = useState<AppScreen>(template.id==="crypto-wallet" ? "Pay" : "Dashboard");
  const [actionPage, setActionPage] = useState<string | null>(null);
  if (template.id === "ecommerce") {
    return <CommerceWallet template={template} config={config} editMode={editMode} onEditField={onEditField} />;
  }
  if (template.id === "business-revenue") {
    return <BusinessRevenue saveChanges={scenario?undefined:saveChanges} template={template} config={config} editMode={editMode} onEditField={onEditField} />;
  }
  if (template.id === "stock-portfolio") {
    return <StockPortfolio template={template} config={config} editMode={editMode} onEditField={onEditField} />;
  }
  const isWallet = template.id === "crypto-wallet";
  const isBanking = template.id === "digital-banking";
  const isPayments = template.id === "digital-payments";
  const isExchange = template.id === "crypto-exchange";
  const isLight = isBanking || isPayments || isExchange || (!isWallet && config.theme === "light");
  const appBackground = isPayments && ["#f5f5f7","#ffffff"].includes(config.backgroundColor) ? "#efefef" : config.backgroundColor;
  const sessionRows=entries.map(({name,value})=>({name,value,initials:"S",note:"Simulated · Just now",color:config.accentColor}));

  if (isPayments) config={...config,primaryValue:Math.max(0,config.primaryValue+adjustment+purchases.reduce((sum,item)=>sum+(item.bank||item.pending?0:item.amount),0)-orders.reduce((sum,o)=>sum+o.amount,0))};
  if (!isPayments && !editMode && adjustment) config = {...config,primaryValue:Math.max(0,config.primaryValue+adjustment)};
  if(isWallet && scenario) {
    for(const entry of [...exerciseEntries].reverse()) config={...config,...recordSprigEntry(config,entry)};
  }
  function record(entry:SprigEntry) {
    if(scenario) {
      setExerciseEntries(old=>[entry,...old]);
      return true;
    }
    return saveChanges?.(recordSprigEntry(config,entry)) ?? false;
  }
  function adjust(value:number) {
    if(isWallet) return record({name:value>0?"Add money":"Withdraw",value,status:"Completed",timestamp:Date.now(),currency:config.currency});
    if(isPayments){
      setPurchases(old=>[{name:value>0?"Cedar deposit":"Bank transfer",amount:value,time:"Now",note:"Vico balance"},...old]);
      return true;
    }
    setEntries(old=>[{name:actionPage ?? "",value},...old]);
    return true;
  }
  const profile = isWallet && actionPage==="Profile" ? <SprigProfile name={config.profileName} reward={new Intl.NumberFormat("en-US",{style:"currency",currency:config.currency,minimumFractionDigits:0}).format(config.secondaryValue)}
    account={account} update={setAccount} photo={config.sprigPhoto} cashtag={config.sprigTag} saveProfile={saveChanges} onClose={()=>setActionPage(null)}
    editName={editMode ? ()=>onEditField?.("profileName") : undefined} /> : null;
  if (isWallet && active==="Pay" && (!actionPage || profile)) {
    return <><div className={profile ? "hidden" : "h-full"}><CryptoPayScreen locked={!!options.sprigLocked} toggleLock={()=>toggle("sprigLocked")} config={config} onNavigate={setActive} onProfile={()=>setActionPage("Profile")}
      onEntry={record}/></div>{profile}</>;
  }
  if (profile) return profile;
  if (isWallet && !actionPage && (active==="Dashboard" || active==="Activity")) {
    return <SprigMoney config={config} tab={active} navigate={setActive} record={record} action={setActionPage}
      saveReload={scenario?undefined:enabled=>saveChanges?.({sprigReload:enabled})??false}
      profile={()=>setActionPage("Profile")} editBalance={editMode?()=>onEditField?.("primaryValue"):undefined}/>;
  }
  if (isExchange) return <ExchangeHome config={config} editMode={editMode} skipIntro={editMode||!!scenario} onEditField={onEditField}
    render={(page,current,action,other,back)=>{
      if(other) return <ActionScreen {...playOptions} adjust={adjust} title={other} template={template} config={current} isLight onBack={back}/>;
      if(page==="PayTransfer") return <ExchangeTransfer onAction={action}/>;
      if(page==="Plan") return <ExchangePlan config={current} onAction={action}/>;
      if(page==="Benefits") return <ExchangeBenefits {...playOptions} onAction={action}/>;
      return <ExchangeMenu config={current} editMode={editMode} onEditField={onEditField} onAction={action}/>;
    }}/>;

  if(isPayments && active==="Dashboard" && !actionPage) {
    return <VicoWallet config={config} history={purchases} record={item=>setPurchases(old=>[item,...old])}
      navigate={setActive} action={setActionPage} edit={editMode?()=>onEditField?.("primaryValue"):undefined}
      feed={<PaymentsHome initials={paymentInitials(config.profileName,template.defaultConfig.profileName)} {...playOptions} onAction={setActionPage} />} />;
  }
  const vicoBalance=isPayments ? config.primaryValue.toLocaleString("en-US",{style:"currency",currency:config.currency}) : "";
  const fullCrypto=isPayments && active==="Crypto" && detail;
  const isProfile = isPayments && active === "Me" && !actionPage;
  return <div className={`relative h-full overflow-hidden font-sans ${isLight ? "text-[#202124]" : "text-white"}`} style={{ background: appBackground, colorScheme: isLight ? "light" : "dark", "--sim-color":config.accentColor } as React.CSSProperties}>
    <div className="sticky top-0 z-20 flex h-11 items-center justify-between px-6 pt-1 text-[11px] font-semibold backdrop-blur-xl" style={{ background: `${appBackground}ee` }}><span className="min-w-14 text-center">{isPayments?"8:40":"9:41"}</span>{isPayments&&<span className="absolute left-1/2 top-2 h-8 w-[42%] max-w-40 -translate-x-1/2 rounded-full bg-black"><span className="absolute left-2.5 top-2.5 size-3 rounded-full bg-red-500"/></span>}<span className="flex min-w-16 items-center justify-end gap-1"><Signal className="size-3.5" strokeWidth={2.5} /><Wifi className="size-3.5" strokeWidth={2.5} /><BatteryMedium className="size-4" strokeWidth={2.5} /></span></div>
    <div key={actionPage ?? active} className={`sim-screen h-[calc(100%-2.75rem)] min-h-0 overflow-x-hidden overflow-y-auto overscroll-contain scrollbar-none ${actionPage ? "pb-10" : fullCrypto ? "relative !overflow-hidden" : isPayments ? "pb-[106px]" : "pb-24"}`} style={isProfile ? { backgroundColor: "white" } : undefined}>
      {actionPage ? <ActionScreen {...playOptions} adjust={adjust} title={actionPage} template={template} config={config} isLight={isLight} onBack={() => setActionPage(null)} /> : <>
      {isWallet ? <>
        {active === "Dashboard" && <CryptoWalletHome config={config} editMode={editMode} onEditField={onEditField} onAction={setActionPage} />}
        {active === "Activity" && <CryptoActivityScreen entries={config.sprigHistory ?? []} config={config} onAction={setActionPage} />}
      </> : isBanking ? <>
        {active === "Dashboard" && <BankingHome config={config} editMode={editMode} onEditField={onEditField} onAction={setActionPage} onMore={() => setActive("More")} onActivity={() => setActive("Activity")} />}
        {active === "Wallet" && <BankingWallet config={config} onAction={setActionPage} />}
        {active === "Activity" && <BankingActivity entries={sessionRows} config={config} onAction={setActionPage} />}
        {active === "More" && <BankingMore config={config} editMode={editMode} onEditField={onEditField} onAction={setActionPage} />}
      </> : isPayments ? <>

        {active === "Cards" && <PaymentsCards {...playOptions} balance={vicoBalance} edit={editMode?()=>onEditField?.("primaryValue"):undefined} onAction={setActionPage} />}
        {active === "Crypto" && <PaymentsCrypto {...playOptions} config={config} orders={orders} trade={o=>setOrders(old=>[o,...old])} detail={detail} show={showDetail} />}
        {active === "Me" && <PaymentsProfile template={template} config={config} balance={vicoBalance} editMode={editMode} onEditField={onEditField} onAction={setActionPage} />}
      </> : <>
        {active === "Dashboard" && <AnalyticsHome template={template} config={config} editMode={editMode} onEditField={onEditField} onAction={setActionPage} onProfile={() => setActive("Profile")} />}
        {active === "Activity" && <ActivityScreen template={template} config={config} isLight={isLight} onBack={() => setActive("Dashboard")} onAction={setActionPage} />}
        {active === "Profile" && <ProfileScreen template={template} config={config} isLight={isLight} editMode={editMode} onEditField={onEditField} onBack={() => setActive("Dashboard")} onSettings={() => setActive("Settings")} onAction={setActionPage} />}
        {active === "Settings" && <SettingsScreen config={config} isLight={isLight} editMode={editMode} onEditField={onEditField} onBack={() => setActive("Profile")} onAction={setActionPage} />}
      </>}</>}
    </div>
    {!actionPage && !fullCrypto && (isWallet ? <nav className="absolute bottom-5 left-1/2 z-20 grid w-64 -translate-x-1/2 grid-cols-3 rounded-full bg-[#1c1c1f] p-1.5 shadow-xl" aria-label="Wallet navigation">{walletNavigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActive(id)} aria-label={label} className={`grid min-h-11 place-items-center rounded-full transition ${active === id ? "bg-black text-white" : "text-white/45"}`}><Icon className="size-5" /></button>)}</nav> : isBanking ? <nav className="absolute inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-black/5 bg-white/95 px-1 pb-5 pt-2 backdrop-blur-xl" aria-label="App navigation">{bankingNavigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => id === "Scan" ? setActionPage("Scan & pay") : setActive(id)} className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl text-[8px] font-medium transition ${id === "Scan" ? "-mt-6" : active === id ? "text-[#0878e8]" : "text-[#65707b]"}`}><span className={id === "Scan" ? "grid size-14 place-items-center rounded-full bg-[#0878e8] text-white shadow-[0_8px_22px_#0878e855]" : ""}><Icon className={id === "Scan" ? "size-6" : "size-[18px]"} /></span><span>{label}</span></button>)}</nav> : isPayments ? (
      <PaymentsNavigation active={active} initials={paymentInitials(config.profileName, template.defaultConfig.profileName)}
        onSelect={(id) => id === "PayRequest" ? setActionPage("Pay or request") : setActive(id)} />
    ) : <nav className={`absolute inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t px-2 pb-5 pt-2 backdrop-blur-xl ${isLight ? "border-black/5 bg-white/95" : "border-white/10 bg-[#101118]/95"}`} aria-label="App navigation">{navigation.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActive(id)} className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-medium transition ${active === id ? "opacity-100" : "opacity-35"}`} style={active === id ? { color: config.accentColor } : {}}><Icon className="size-[19px]" /><span>{label}</span></button>)}</nav>)}
    {editMode && !isProfile && <div className="sr-only">Tap any outlined item to edit it</div>}
  </div>;
}

function WalletTopBar({ onAction }: { onAction: (value: string) => void }) {
  return <header className="flex items-center justify-between pb-5 pt-3"><button onClick={() => onAction("Wallet account")} className="grid size-10 place-items-center rounded-full bg-[#1c1c1f]"><WalletCards className="size-4" /></button><div className="flex items-center gap-2"><button onClick={() => onAction("Search")} className="grid size-10 place-items-center rounded-full bg-[#1c1c1f]"><Search className="size-5" /></button><button onClick={() => onAction("Profile")} aria-label="Profile" className="relative grid size-10 place-items-center rounded-full bg-[var(--sim-color)]"><UserRound className="size-5 fill-white" /><span className="absolute -right-0.5 -top-0.5 grid size-4 place-items-center rounded-full border border-black bg-red-600 text-[8px] font-bold">1</span></button></div></header>;
}

function CryptoWalletHome({ config, editMode, onEditField, onAction }: { config: DashboardConfig; editMode: boolean; onEditField?: (field: EditableKey) => void; onAction: (value: string) => void }) {
  const [hidden,setHidden] = useState(false);
  return <div className="px-5 pb-28 text-white"><WalletTopBar onAction={onAction} /><section><div className="flex items-center gap-2"><p className="text-[17px] font-semibold">Cash balance</p><ChevronRight className="size-4" /><button className="ml-auto p-2" aria-label="Hide balance" aria-pressed={hidden} onClick={()=>setHidden(!hidden)}><EyeOff className="size-4 text-white/45" /></button></div><button onClick={() => editMode ? onEditField?.("primaryValue") : onAction("Cash balance")} className={`mt-1 rounded-lg text-left ${editMode ? "outline outline-2 outline-violet-500" : ""}`}><span className="text-[45px] font-bold leading-none tracking-[-.055em]">{hidden && !editMode?"••••":formatDashboardValue(config.primaryValue, config.currency)}</span></button><div className="mt-7 grid grid-cols-2 gap-3"><button onClick={() => onAction("Add cash")} className="rounded-full bg-[#1c1c1f] py-3 text-[13px] font-semibold">Add money</button><button onClick={() => onAction("Cash out")} className="rounded-full bg-[#1c1c1f] py-3 text-[13px] font-semibold">Withdraw</button></div></section><button onClick={() => onAction("Earn status")} className="mt-4 flex w-full items-center gap-3 rounded-2xl bg-[#171719] p-4 text-left"><span className="h-8 w-5 rounded border-2 border-[#00e676]" /><span className="flex-1 text-[12px] font-semibold">SprigPay</span><span className="text-[11px] font-semibold">Earn status</span></button><h2 className="mt-8 text-[23px] font-bold tracking-tight">More for you</h2><button onClick={() => onAction("Mobile plan offer")} className="mt-3 w-full overflow-hidden rounded-[1.5rem] bg-[#171719] text-left"><div className="p-5"><p className="text-[11px] font-semibold">SprigPay Mobile</p><p className="mt-1 max-w-52 text-[24px] font-bold leading-[1.05]">Unlimited data for $40/month</p></div><div className="grid h-36 place-items-center bg-[#202023]"><div className="relative"><Smartphone className="size-16 text-[#7566a6]" /><span className="absolute -right-5 top-1 grid size-8 place-items-center rounded-full bg-yellow-300 text-lg"><Smile className="size-5 text-black"/></span></div></div></button></div>;
}

function CryptoActivityScreen({ config, onAction,entries }: {entries:SprigEntry[]; config: DashboardConfig; onAction: (value: string) => void }) {
  const rows = [...entries.map(({name,value,currency,status,timestamp,note},i)=>({
    month:i===0?"Recent activity":"",name,
    detail:["Simulated",status,new Date(timestamp).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}),note].filter(Boolean).join(" · "),
    value:formatDashboardValue(value,currency),color:config.accentColor
  })),{ month: "August 2024", name: "Riley Foster", detail: "Payment · Aug 1, 2024 · Refunded", value: "+ $30", color: "#387e87" }, { month: "July 2024", name: "Riley Foster", detail: "Video game crate · Jul 25, 2024", value: "$60", color: "#387e87" }, { month: "", name: "Add money", detail: "Cedar Bank · Jul 25, 2024", value: "+ $60", color: "#00d94f" }];
  return <div className="px-5 pb-28 text-white"><WalletTopBar onAction={onAction} /><div className="mt-1">{rows.map((row, index) => <div key={`${row.name}-${index}`}>{row.month && <h2 className="mb-4 mt-5 text-[23px] font-bold">{row.month}</h2>}<button onClick={() => onAction(`${row.name} · ${row.value} activity`)} className="flex w-full items-center gap-3 py-2 text-left"><span className="grid size-12 shrink-0 place-items-center rounded-full text-sm font-bold" style={{ background: row.color }}>{row.name === "Add money" ? "$" : row.detail.startsWith("Simulated") ? "S" : "RF"}</span><span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><span className="block text-[14px] font-semibold">{row.name}</span><span className="block text-[11px] leading-snug text-white/45">{row.detail}</span></span><span className={`text-[14px] font-semibold ${row.detail.includes("Refunded") ? "text-white/30 line-through" : ""}`}>{row.value}</span></button></div>)}<button onClick={() => onAction("Invite friends")} className="mt-5 flex w-full items-center gap-3 border-t border-white/15 py-5 text-left"><span className="grid size-12 place-items-center rounded-full border border-white/25"><Plus className="size-5" /></span><span className="flex-1"><span className="block text-[14px] font-semibold">Invite friends</span><span className="text-[11px] text-white/45">Get {formatDashboardValue(config.secondaryValue, config.currency)}</span></span><ChevronRight className="size-5 text-white/45" /></button></div></div>;
}

const bankingActivity = [
  { name: "Streambox", initials: "S", note: "Subscription · Jul 18", value: -15.99, color: "#e50922" },
  { name: "Emma Carter", initials: "EC", note: "Received · Jul 17", value: 50, color: "#6754d8" },
  { name: "City Ride", initials: "C", note: "Payment · Jul 16", value: -23.40, color: "#090909" },
  { name: "Amber Market", initials: "A", note: "Payment · Jul 15", value: -61.27, color: "#ff9700" },
  { name: "James Lee", initials: "JL", note: "Received · Jul 14", value: 120, color: "#079213" },
  { name: "Soundwave", initials: "S", note: "Subscription · Jul 12", value: -10.99, color: "#1dbb65" },
  { name: "Sofia Garcia", initials: "SG", note: "Received · Jul 11", value: 34.75, color: "#0878e8" },
];

function BankActivityRows({ config, limit, onAction, rows=bankingActivity }: {rows?:typeof bankingActivity; config: DashboardConfig; limit?: number; onAction: (value: string) => void }) {
  return <div className="overflow-hidden rounded-[1.25rem] bg-white shadow-[0_10px_26px_-24px_#001a3d]">{rows.slice(0, limit).map((item,i) => <button key={i} onClick={() => onAction(item.initials==="S" && item.note.startsWith("Simulated") ? "Account balance" : `${item.name} activity`)} className="flex w-full items-center gap-3 border-t border-black/[.07] px-4 py-3 text-left first:border-0"><span className="grid size-11 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: item.color }}>{item.initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{item.name}</span><span className="mt-0.5 block text-[10px] text-[#7b838d]">{item.note}</span></span><span className={`text-[13px] font-semibold ${item.value > 0 ? "text-[#078d16]" : ""}`}>{item.value > 0 ? "+" : "−"}{formatDashboardValue(Math.abs(item.value), config.currency)}</span></button>)}</div>;
}

function BankingHome({ config, editMode, onEditField, onAction, onMore, onActivity }: { config: DashboardConfig; editMode: boolean; onEditField?: (field: EditableKey) => void; onAction: (value: string) => void; onMore: () => void; onActivity: () => void }) {
  const initials = config.profileName.split(" ").map((part) => part[0]).join("").slice(0, 2);
  const firstName = config.profileName.split(" ")[0];
  const quickActions = [{ label: "Send", icon: ArrowRight, action: "Send money" }, { label: "Request", icon: ArrowLeft, action: "Request money" }, { label: "Send to bank", icon: Landmark, action: "Transfer to bank" }, { label: "Add money", icon: Plus, action: "Add cash" }];
  return <div className="px-4 pb-5 text-[#252a30]"><header className="flex items-center justify-between pb-4 pt-3"><button onClick={()=>editMode ? onEditField?.("profileName") : onMore()} className={editMode?"flex items-center gap-3 rounded-lg outline outline-violet-500":"flex items-center gap-3"}><span className="grid size-11 place-items-center rounded-full bg-[#075ab9] text-sm font-bold text-white shadow-lg">{initials}</span><span className="text-[17px] font-semibold">Hello, {firstName}</span></button><div className="flex gap-2"><button onClick={() => onAction("Notifications")} className="grid size-10 place-items-center rounded-full bg-white shadow-sm"><Bell className="size-4.5 text-[#004ca8]" /></button><button onClick={() => onAction("Cards") } className="grid size-10 place-items-center rounded-full bg-white shadow-sm"><CreditCard className="size-4.5 text-[#004ca8]" /></button></div></header>
    <section style={{backgroundImage:`linear-gradient(130deg,${config.accentColor},color-mix(in srgb,${config.accentColor},black 40%))`}} className="relative overflow-hidden rounded-[1.65rem] bg-gradient-to-br from-[#0878e8] via-[#0968ce] to-[#06479b] p-5 text-white shadow-[0_16px_28px_-18px_#0757b9]"><span className="absolute -right-12 -top-14 size-44 rounded-full bg-white/[.07]" /><span className="absolute -right-2 bottom-[-55px] size-40 rounded-full bg-white/[.05]" /><p className="relative flex items-center gap-2 text-[12px] font-semibold"><span className="grid size-5 place-items-center rounded bg-white"><TideMark /></span>Tidemint balance</p><button onClick={() => editMode ? onEditField?.("primaryValue") : onAction("Account balance")} className={`relative mt-1 block rounded-lg text-left ${editMode ? "outline outline-2 outline-white" : ""}`}><span className="text-[35px] font-bold tracking-[-.04em]">{formatDashboardValue(config.primaryValue, config.currency)}</span></button><div className="relative mt-4 flex gap-2"><button onClick={() => onAction("Add cash")} className="rounded-full bg-white/15 px-4 py-2.5 text-[12px] font-semibold backdrop-blur">＋ Add money</button><button onClick={() => onAction("Transfer money")} className="rounded-full bg-white/15 px-4 py-2.5 text-[12px] font-semibold backdrop-blur">↕ Transfer</button></div></section>
    <section className="mt-5 grid grid-cols-4 gap-2">{quickActions.map(({ label, icon: Icon, action }, index) => <button key={label} onClick={() => onAction(action)} className="text-center"><span className={`mx-auto grid size-12 place-items-center rounded-full ${index === 3 ? "bg-[#0064c9] text-white shadow-lg" : "bg-[#e1effc] text-[#0b1721]"}`}><Icon className="size-5" /></span><span className="mt-2 block text-[9px] font-medium">{label}</span></button>)}</section>
    <button onClick={() => onAction("Rewards center")} className="mt-5 flex w-full items-center gap-3 rounded-[1.2rem] bg-white p-4 text-left shadow-[0_10px_26px_-24px_#001a3d]"><span className="grid size-10 place-items-center rounded-xl bg-[#fff0bf] text-xl"><Gift className="size-5 text-amber-600"/></span><span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold">You&apos;ve earned <b className="text-[#0878e8]">$12.40</b> in rewards</span><span className="mt-1 block text-[10px] text-[#7b838d]">Cashback ready to redeem</span></span><ChevronRight className="size-4 text-[#737b84]" /></button>
    <section className="mt-5"><div className="mb-3 flex items-center justify-between px-1"><h2 className="text-[16px] font-semibold">Recent activity</h2><button onClick={onActivity} className="text-[11px] font-semibold text-[#0878e8]">See all</button></div><BankActivityRows config={config} limit={4} onAction={onAction} /></section>
  </div>;
}

function BankingWallet({ config, onAction }: { config: DashboardConfig; onAction: (value: string) => void }) {
  const accounts = [{ name: "Tidemint balance", note: "Available now", value: formatDashboardValue(config.primaryValue, config.currency), icon: WalletCards, color: "#075ab9" }, { name: "Cedar Checking", note: "Checking ·· 1234", value: "Linked", icon: Landmark, color: "#078bc8" }, { name: "Tidemint Debit", note: "Debit ·· 7788", value: "Active", icon: CreditCard, color: "#1b1d1f" }, { name: "Tidemint Savings", note: "High-yield account", value: formatDashboardValue(config.secondaryValue, config.currency), icon: PiggyBank, color: "#078d16" }];
  return <div className="px-4 pb-5 text-[#252a30]"><h1 className="pb-5 pt-3 text-[24px] font-bold">Finances</h1><p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-[#747d86]">Accounts</p><div className="space-y-2">{accounts.map(({ name, note, value, icon: Icon, color }) => <button key={name} onClick={() => onAction(name)} className="flex w-full items-center gap-3 rounded-[1.2rem] bg-white p-4 text-left shadow-[0_10px_26px_-24px_#001a3d]"><span className="grid size-11 place-items-center rounded-xl text-white" style={{ background: color }}><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{name}</span><span className="text-[10px] text-[#7b838d]">{note}</span></span><span className={`text-[12px] font-semibold ${value === "Linked" ? "text-[#0878e8]" : ""}`}>{value}</span></button>)}</div><p className="mb-2 mt-5 px-1 text-[10px] font-bold uppercase tracking-wider text-[#747d86]">Crypto</p><div className="overflow-hidden rounded-[1.2rem] bg-white">{[{ name: "Bitcoin", note: "$0.0142 BTC", value: "$918.20", color: "#ff9417" }, { name: "Ethereum", note: "0.21 ETH", value: "$742.55", color: "#637fea" }].map((asset) => <button key={asset.name} onClick={() => onAction(asset.name)} className="flex w-full items-center gap-3 border-t border-black/[.07] p-4 text-left first:border-0"><span className="grid size-11 place-items-center rounded-full text-sm font-bold text-white" style={{ background: asset.color }}>₿</span><span className="flex-1"><span className="block text-[13px] font-semibold">{asset.name}</span><span className="text-[10px] text-[#7b838d]">{asset.note}</span></span><span className="text-[13px] font-semibold">{asset.value}</span></button>)}</div></div>;
}

function BankingActivity({ config, onAction, entries }: {entries:typeof bankingActivity; config: DashboardConfig; onAction: (value: string) => void }) {
  const [filter, setFilter] = useState("All");
  const [query,setQuery]=useState("");
  const rows=[...entries,...bankingActivity].filter(t=>(filter==="All" || (filter==="Sent"?t.value<0:t.value>0)) &&
    (t.name+" "+t.note).toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="px-4 pb-5 text-[#252a30]"><h1 className="pb-5 pt-3 text-[24px] font-bold">Activity</h1><label className="flex w-full items-center gap-3 rounded-[1rem] bg-white px-4 py-3.5 text-left text-[12px] text-[#7b838d]"><Search className="size-4" /><input className="min-w-0 flex-1" type="search" aria-label="Search transactions" placeholder="Search transactions" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="my-3 flex gap-2">{["All", "Sent", "Received"].map((item) => <button key={item} onClick={() => setFilter(item)} className={`rounded-full px-5 py-2 text-[11px] font-semibold ${filter === item ? "bg-[#0878e8] text-white" : "border border-black/[.08] bg-white"}`}>{item}</button>)}</div>{rows.length?<BankActivityRows rows={rows} config={config} onAction={onAction} />:<p className="p-5 text-center">No matching activity</p>}</div>;
}

function BankingMore({ config, editMode, onEditField, onAction }: { config: DashboardConfig; editMode: boolean; onEditField?: (field: EditableKey) => void; onAction: (value: string) => void }) {
  const initials = config.profileName.split(" ").map((part) => part[0]).join("").slice(0, 2);
  const rows = [{ label: "Security", icon: ShieldCheck }, { label: "Notifications", icon: Bell }, { label: "Help & support", icon: HelpCircle }];
  return <div className="px-4 pb-5 text-[#252a30]"><h1 className="pb-5 pt-3 text-[24px] font-bold">More</h1><section className="relative flex items-center gap-4 overflow-hidden rounded-[1.55rem] bg-gradient-to-r from-[#0878e8] to-[#0951a9] p-5 text-white shadow-lg"><span className="absolute -right-10 -top-16 size-40 rounded-full bg-white/[.08]" /><button onClick={() => editMode ? onEditField?.("accentColor") : onAction("Profile")} className={`relative grid size-14 place-items-center rounded-full bg-white/20 text-lg font-bold ${editMode ? "outline outline-2 outline-white" : ""}`}>{initials}</button><EditableTap field="profileName" editMode={editMode} onEditField={onEditField} className="relative"><h2 className="text-[18px] font-semibold">{config.profileName}</h2><p className="mt-1 text-[11px]">{config.profileName.toLowerCase().replace(/\s/g, ".")}@example.com</p></EditableTap></section><p className="mb-2 mt-5 px-1 text-[10px] font-bold uppercase tracking-wider text-[#747d86]">Account</p><section className="overflow-hidden rounded-[1.25rem] bg-white">{rows.map(({ label, icon: Icon }) => <button key={label} onClick={() => onAction(label)} className="flex w-full items-center gap-3 border-t border-black/[.07] px-4 py-4 text-left first:border-0"><Icon className="size-5 text-[#0058b7]" /><span className="flex-1 text-[13px] font-medium">{label}</span><ChevronRight className="size-4 text-[#7b838d]" /></button>)}</section><button onClick={() => onAction("Sign out unavailable in simulation")} className="mt-5 flex w-full items-center gap-3 rounded-[1.2rem] bg-white p-4 text-left text-[13px] font-medium text-red-600"><LogOut className="size-5" />Log out</button></div>;
}

type PlayOptions = {options:Record<string,boolean>;toggle:(key:string)=>void};

function AsterMark({ className = "size-5" }: { className?: string }) {
  return <Landmark className={className}/>;
}

function ExchangeHeader({ title, subtitle, children, onAction }: { onAction:(value:string)=>void; title: string; subtitle: string; children?: React.ReactNode }) {
  return <header className="rounded-b-[1.6rem] bg-gradient-to-br from-[#07578d] to-[#0876c9] px-5 pb-5 pt-3 text-white"><div className="flex items-center justify-between">{children ?? <span className="flex items-center gap-2 text-[15px] font-bold tracking-wide"><AsterMark />ASTERFOLD</span>}<div className="flex gap-3"><button aria-label="Notifications" onClick={()=>onAction("Notifications")}><Bell className="size-4" /></button><button aria-label="Profile" onClick={()=>onAction("Profile")}><UserRound className="size-4" /></button></div></div><h1 className="mt-5 text-[21px] font-bold tracking-tight">{title}</h1><p className="mt-1 text-[10px] text-white/80">{subtitle}</p></header>;
}

function ExchangeTransfer({ onAction }: { onAction: (value: string) => void }) {
  const tasks = [{ label: "Send money with Quick Pay", note: "Pay friends and family fast", icon: Send }, { label: "Transfer between accounts", note: "Checking, savings & more", icon: ArrowRight }, { label: "Pay a bill", note: "Schedule and manage payees", icon: FileText }, { label: "Wire transfer", note: "Domestic and international", icon: Landmark }];
  return <div className="pb-24 text-[#30343a]"><ExchangeHeader onAction={onAction} title="Pay & transfer" subtitle="Move money, send payments, and pay bills" /><div className="px-4 pt-4"><h2 className="mb-2 text-[14px] font-semibold">What would you like to do?</h2><section className="overflow-hidden rounded-[1.15rem] bg-white shadow-sm">{tasks.map(({ label, note, icon: Icon }) => <button key={label} onClick={() => onAction(label)} className="flex w-full items-center gap-3 border-t border-black/[.08] p-4 text-left first:border-0"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8f3fc] text-[#0876c9]"><Icon className="size-4" /></span><span className="min-w-0 flex-1"><span className="block truncate text-[12px]">{label}</span><span className="text-[9px] text-black/40">{note}</span></span><ChevronRight className="size-4 text-black/25" /></button>)}</section><h2 className="mb-3 mt-4 text-[14px] font-semibold">Recent recipients</h2><div className="grid grid-cols-5 gap-2">{["JD", "SM", "MO", "TY", "CR"].map((initials, index) => <button key={initials} onClick={() => onAction(`${initials} recipient`)} className="text-center"><span className="mx-auto grid size-11 place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: ["#167cc5", "#0570bf", "#42ad69", "#d17125", "#8050b4"][index] }}>{initials}</span><span className="mt-1 block text-[8px]">{["Jordan", "Sam", "Morgan", "Taylor", "Casey"][index]}</span></button>)}</div></div></div>;
}


function ExchangePlan({ config, onAction }: { config: DashboardConfig; onAction: (value: string) => void }) {
  const bars = config.chartData.slice(0,5).map(p=>p.value);
  const max = Math.max(1,...bars);
  return <div className="pb-24 text-[#30343a]"><ExchangeHeader onAction={onAction} title="Plan & track" subtitle="Your money at a glance" /><div className="px-4 pt-1"><button onClick={() => onAction("Monthly spending")} className="mt-1 w-full rounded-[1.15rem] bg-white p-4 text-left shadow-sm"><p className="text-[10px] text-black/45">Spending this month</p><p className="mt-3 text-[20px] font-bold">{formatDashboardValue(bars.reduce((a,b)=>a+b,0),config.currency)}</p><div className="mt-4 flex h-16 items-end gap-1.5">{bars.map((height, index) => <span key={index} className="flex flex-1 items-end rounded-t-md bg-[#e5f0f8]"><span className="block w-full rounded-t-md" style={{ height: `${height/max*100}%`, background:config.accentColor }} /></span>)}</div><div className="mt-1 grid grid-cols-5 text-center text-[8px] text-black/55">{["Food", "Shop", "Bills", "Travel", "Other"].map((item) => <span key={item}>{item}</span>)}</div><div className="mt-3 space-y-1 text-[9px]">{["Food & dining","Shopping","Bills & utilities","Travel","Other"].map((name,i)=>[name,formatDashboardValue(bars[i],config.currency)]).map(([label, value]) => <div key={label} className="flex justify-between"><span>{label}</span><span>{value}</span></div>)}</div></button><button onClick={() => onAction("Credit journey")} className="mt-4 w-full rounded-[1.15rem] bg-white p-4 text-left shadow-sm"><h2 className="text-[14px] font-semibold">Credit Journey</h2><div className="mt-4 flex items-center gap-5"><div><p className="text-[30px] font-bold text-[#0876c9]">742</p><p className="text-[9px] text-black/45">Good · updated today</p></div><p className="text-[9px] leading-snug text-black/45">Your score went up 6 points since last month. Keep it up!</p></div><div className="mt-3 h-2 rounded-full bg-gradient-to-r from-red-400 via-yellow-300 to-green-500"><span className="ml-[74%] block size-3 -translate-y-0.5 rounded-full border-2 border-[#0876c9] bg-white" /></div></button></div></div>;
}


function ExchangeBenefits({ onAction,options,toggle }: PlayOptions & { onAction: (value: string) => void }) {
  const offers = [{ name: "Starlight Coffee", note: "10% cash back, up to $5", color: "#ec5d5d" }, { name: "Meadow Foods", note: "$10 back on $50+", color: "#3dab68" }, { name: "Northwind", note: "15% cash back, up to $25", color: "#d27726" }, { name: "City Ride", note: "$5 back on 3 rides", color: "#8050b4" }];
  return <div className="pb-24 text-[#30343a]"><ExchangeHeader onAction={onAction} title="Benefits & rewards" subtitle="Offers picked for you" /><div className="px-4"><button onClick={() => onAction("Rewards balance")} className="-mt-1 w-full rounded-[1.1rem] bg-gradient-to-r from-[#0876c9] to-[#1685d2] p-4 text-left text-white shadow-lg"><p className="text-[9px]">Ultimate Rewards balance</p><p className="mt-1 text-[28px] font-bold leading-none">48,250 pts</p><p className="mt-2 text-[10px] font-semibold">Worth about $603 toward travel</p></button><div className="mb-2 mt-4 flex items-center justify-between"><h2 className="text-[14px] font-semibold">Asterfold Offers</h2><button onClick={() => onAction("All offers")} className="text-[10px] text-[#0876c9]">See all</button></div><div className="space-y-2">{offers.map((offer) => <div key={offer.name} className="flex items-center gap-3 rounded-[1rem] bg-white p-3 shadow-sm"><span className="grid size-10 place-items-center rounded-xl font-bold text-white" style={{ background: offer.color }}>{offer.name[0]}</span><span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold">{offer.name}</span><span className="text-[9px] text-black/45">{offer.note}</span></span><button aria-pressed={!!options[offer.name]} onClick={()=>toggle(offer.name)} className="shrink-0 rounded-full border border-[#0876c9] px-3 py-2 text-[9px] text-[#0876c9]">{options[offer.name]?"Added ✓":"Add to card"}</button></div>)}</div></div></div>;
}

function ExchangeMenu({ config, editMode, onEditField, onAction }: { config: DashboardConfig; editMode: boolean; onEditField?: (field: EditableKey) => void; onAction: (value: string) => void }) {
  const rows = [{ label: "Profile & settings", note: `${config.profileName.toLowerCase().replace(/\s/g, ".")}@example.com`, icon: UserRound }, { label: "Security center", note: "Passwords, alerts & lock", icon: ShieldCheck }, { label: "Help & support", note: "Contact us, FAQs", icon: HelpCircle }, { label: "Find a branch or ATM", note: "Locations near you", icon: Landmark }, { label: "Sign out", note: "End your session", icon: LogOut }];
  return <div className="pb-24 text-[#30343a]"><ExchangeHeader onAction={onAction} title="Menu" subtitle="Settings & more" /><div className="px-4"><section className="overflow-hidden rounded-[1.15rem] bg-white shadow-sm">{rows.map(({ label, note, icon: Icon }, index) => <button key={label} onClick={() => index === 0 && editMode ? onEditField?.("profileName") : onAction(label)} className={`flex w-full items-center gap-3 border-t border-black/[.08] p-4 text-left first:border-0 ${index === 0 && editMode ? "outline outline-2 outline-violet-500" : ""}`}><span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8f3fc] text-[#0876c9]"><Icon className="size-4" /></span><span className="min-w-0 flex-1"><span className="block text-[12px]">{label}</span><span className="block truncate text-[9px] text-black/40">{note}</span></span><ChevronRight className="size-4 text-black/25" /></button>)}</section></div></div>;
}

function AnalyticsHome({ template, config, editMode, onEditField, onAction, onProfile }: { template: DashboardTemplate; config: DashboardConfig; editMode: boolean; onEditField?: (field: EditableKey) => void; onAction: (value: string) => void; onProfile: () => void }) {
  const isLight = config.theme === "light"; const surface = isLight ? "#ffffff" : "#ffffff0a";
  const metrics = useMemo(() => template.metrics.map((metric) => ({ ...metric, value: config.primaryValue * metric.factor })), [config.primaryValue, template.metrics]);
  const primary = template.category === "Social media" || template.category === "Creator analytics" ? new Intl.NumberFormat("en-US", { notation: "compact" }).format(config.primaryValue) : formatDashboardValue(config.primaryValue, config.currency);
  return <div className="px-4 pb-4"><header className="flex items-center justify-between pb-5 pt-5"><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] opacity-40">{template.appName}</p><EditableTap field="dashboardTitle" editMode={editMode} onEditField={onEditField} className="mt-1"><h1 className="text-[26px] font-semibold tracking-[-.04em]">{config.dashboardTitle}</h1></EditableTap></div><button onClick={onProfile} className="grid size-11 place-items-center rounded-full text-xs font-bold text-white" style={{ background: config.accentColor }}>{config.profileName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</button></header>
    <section className="overflow-hidden rounded-[1.7rem] border border-current/10 p-5" style={{ background: surface }}><div className="flex items-start justify-between"><div><p className="text-xs opacity-45">{template.primaryLabel}</p><EditableTap field="primaryValue" editMode={editMode} onEditField={onEditField} className="mt-2"><p className="text-[34px] font-semibold leading-none tracking-[-.055em]">{primary}</p></EditableTap><EditableTap field="growth" editMode={editMode} onEditField={onEditField} className="mt-3 inline-block w-auto"><p className={config.growth >= 0 ? "text-xs font-semibold text-emerald-400" : "text-xs font-semibold text-rose-400"}>{config.growth >= 0 ? "+" : ""}{config.growth.toFixed(1)}% this period</p></EditableTap></div><button onClick={() => onAction("Notifications")} className="grid size-9 place-items-center rounded-full bg-current/5"><Bell className="size-4" /></button></div><EditableTap field="chartStyle" editMode={editMode} onEditField={onEditField} className="mt-5"><div className="h-40"><DashboardChart config={config} /></div></EditableTap></section>
    <section className="mt-3 grid grid-cols-3 gap-2">{metrics.map((metric, index) => <motion.button key={metric.label} onClick={() => onAction(metric.label)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .04 }} className="rounded-2xl border border-current/10 p-3 text-left" style={{ background: surface }}><span className="block text-[9px] leading-tight opacity-45">{metric.label}</span><span className="mt-2 block truncate text-[13px] font-semibold">{formatMetric(metric, metric.value, config.currency)}</span></motion.button>)}</section>
    <section className="mt-3 rounded-[1.7rem] border border-current/10 p-4" style={{ background: surface }}><div className="mb-2 flex items-center justify-between"><div><p className="text-sm font-semibold">Highlights</p><p className="text-[10px] opacity-40">Fictional demonstration data</p></div><button onClick={() => onAction("Add item")} className="grid size-8 place-items-center rounded-full text-white" style={{ background: config.accentColor }}><Plus className="size-4" /></button></div>{template.items.map((item) => <button key={item.name} onClick={() => onAction(item.name)} className="flex w-full items-center gap-3 border-t border-current/10 py-3 text-left first:border-0"><span className="grid size-9 place-items-center rounded-xl text-[9px] font-bold text-white" style={{ background: item.color }}>{item.symbol.slice(0, 3)}</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{item.name}</span><span className="text-[9px] opacity-40">{item.symbol}</span></span><span className="text-right"><span className="block text-xs font-semibold">{item.value > 1000 ? new Intl.NumberFormat("en-US", { notation: "compact" }).format(item.value) : item.value.toLocaleString()}</span><span className={item.change >= 0 ? "text-[9px] text-emerald-400" : "text-[9px] text-rose-400"}>{item.change >= 0 ? "+" : ""}{item.change}%</span></span></button>)}</section></div>;
}

function ScreenHeader({ title, onBack, isLight }: { title: string; onBack: () => void; isLight: boolean }) { return <header className="flex items-center gap-3 px-4 pb-5 pt-5"><button onClick={onBack} className={`grid size-9 place-items-center rounded-full ${isLight ? "bg-black/5" : "bg-white/5"}`}><ArrowLeft className="size-4" /></button><h1 className="text-xl font-semibold tracking-tight">{title}</h1></header>; }

function ActivityScreen({ template, config, isLight, onBack, onAction }: { template: DashboardTemplate; config: DashboardConfig; isLight: boolean; onBack: () => void; onAction: (value: string) => void }) {
  const rows = [...template.items, { name: "Balance adjustment", symbol: "SIM", value: config.secondaryValue, change: 0, color: config.accentColor }];
  return <div><ScreenHeader title="Activity" onBack={onBack} isLight={isLight} /><div className="px-4"><div className={`flex items-center gap-2 rounded-2xl px-3 py-3 ${isLight ? "bg-white" : "bg-white/5"}`}><Search className="size-4 opacity-35" /><span className="text-xs opacity-40">Search simulated activity</span></div><div className="mt-5"><p className="mb-2 text-[10px] font-semibold uppercase tracking-widest opacity-35">Recent</p>{rows.concat(rows.slice(0, 2)).map((item, index) => <button key={`${item.name}-${index}`} onClick={() => onAction(`${item.name} activity`)} className={`mb-2 flex w-full items-center gap-3 rounded-2xl p-3 text-left ${isLight ? "bg-white" : "bg-white/5"}`}><span className="grid size-10 place-items-center rounded-full text-white" style={{ background: item.color }}>{index % 2 ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.name}</span><span className="text-[10px] opacity-40">Demo · {index + 1} days ago</span></span><span className="text-sm font-semibold">{index % 2 ? "+" : "−"}{formatDashboardValue(Math.abs(item.value), config.currency)}</span></button>)}</div></div></div>;
}

function ProfileScreen({ template, config, isLight, editMode, onEditField, onBack, onSettings, onAction }: { template: DashboardTemplate; config: DashboardConfig; isLight: boolean; editMode: boolean; onEditField?: (field: EditableKey) => void; onBack: () => void; onSettings: () => void; onAction: (value: string) => void }) {
  const rowClass = "flex w-full items-center gap-3 border-t border-current/10 px-1 py-4 text-left first:border-0";
  return <div><ScreenHeader title="Profile" onBack={onBack} isLight={isLight} /><div className="px-4"><section className={`rounded-[1.7rem] p-5 text-center ${isLight ? "bg-white" : "bg-white/5"}`}><button onClick={() => editMode && onEditField?.("accentColor")} className={`mx-auto grid size-20 place-items-center rounded-full text-xl font-bold text-white ${editMode ? "outline outline-2 outline-violet-500 outline-offset-4" : ""}`} style={{ background: config.accentColor }}>{config.profileName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</button><EditableTap field="profileName" editMode={editMode} onEditField={onEditField} className="mx-auto mt-4 max-w-56 text-center"><h2 className="text-xl font-semibold">{config.profileName}</h2></EditableTap><p className="mt-1 text-xs opacity-40">@{config.profileName.toLowerCase().replace(/\s/g, ".")} · demo profile</p><button onClick={() => onAction("Share profile")} className="mt-4 rounded-full px-5 py-2 text-xs font-semibold text-white" style={{ background: config.accentColor }}>Share profile</button></section><section className={`mt-4 rounded-[1.7rem] px-4 ${isLight ? "bg-white" : "bg-white/5"}`}><button onClick={() => onAction("Personal information")} className={rowClass}><UserRound className="size-5 opacity-50" /><span className="flex-1 text-sm">Personal information</span><ChevronRight className="size-4 opacity-25" /></button><button onClick={() => onAction("Privacy & security")} className={rowClass}><ShieldCheck className="size-5 opacity-50" /><span className="flex-1 text-sm">Privacy & security</span><ChevronRight className="size-4 opacity-25" /></button><button onClick={onSettings} className={rowClass}><Settings className="size-5 opacity-50" /><span className="flex-1 text-sm">App settings</span><ChevronRight className="size-4 opacity-25" /></button></section><p className="mt-5 text-center text-[9px] font-bold tracking-[.15em] opacity-35">{template.appName.toUpperCase()} · SIMULATED PROFILE</p></div></div>;
}

function SettingsScreen({ config, isLight, editMode, onEditField, onBack, onAction }: { config: DashboardConfig; isLight: boolean; editMode: boolean; onEditField?: (field: EditableKey) => void; onBack: () => void; onAction: (value: string) => void }) {
  const [notifications, setNotifications] = useState(true); const [biometrics, setBiometrics] = useState(false); const rowClass = "flex w-full items-center gap-3 border-t border-current/10 py-4 text-left first:border-0";
  return <div><ScreenHeader title="Settings" onBack={onBack} isLight={isLight} /><div className="px-4"><section className={`rounded-[1.7rem] px-4 ${isLight ? "bg-white" : "bg-white/5"}`}><button onClick={() => setNotifications((value) => !value)} className={rowClass}><Bell className="size-5 opacity-50" /><span className="flex-1"><span className="block text-sm">Notifications</span><span className="text-[10px] opacity-40">Demo alerts and summaries</span></span><Toggle value={notifications} accent={config.accentColor} /></button><button onClick={() => setBiometrics((value) => !value)} className={rowClass}><LockKeyhole className="size-5 opacity-50" /><span className="flex-1"><span className="block text-sm">Biometric lock</span><span className="text-[10px] opacity-40">Interface demonstration</span></span><Toggle value={biometrics} accent={config.accentColor} /></button></section><p className="mb-2 mt-5 px-2 text-[10px] font-semibold uppercase tracking-widest opacity-35">Appearance & display</p><section className={`rounded-[1.7rem] px-4 ${isLight ? "bg-white" : "bg-white/5"}`}><button onClick={() => editMode ? onEditField?.("theme") : onAction("Theme")} className={`${rowClass} ${editMode ? "outline outline-2 outline-violet-500" : ""}`}><Moon className="size-5 opacity-50" /><span className="flex-1 text-sm">Theme</span><span className="text-xs capitalize opacity-40">{config.theme}</span><ChevronRight className="size-4 opacity-25" /></button><button onClick={() => editMode ? onEditField?.("currency") : onAction("Currency")} className={`${rowClass} ${editMode ? "outline outline-2 outline-violet-500" : ""}`}><CircleDollarSign className="size-5 opacity-50" /><span className="flex-1 text-sm">Display currency</span><span className="text-xs opacity-40">{config.currency}</span><ChevronRight className="size-4 opacity-25" /></button><button onClick={() => editMode ? onEditField?.("accentColor") : onAction("Accent color")} className={`${rowClass} ${editMode ? "outline outline-2 outline-violet-500" : ""}`}><SlidersHorizontal className="size-5 opacity-50" /><span className="flex-1 text-sm">Accent color</span><span className="size-5 rounded-full border border-current/10" style={{ background: config.accentColor }} /><ChevronRight className="size-4 opacity-25" /></button></section><button onClick={() => onAction("Sign out unavailable in simulation")} className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-400/15 py-3 text-sm text-rose-400"><LogOut className="size-4" />Sign out demo</button></div></div>;
}

function Toggle({ value, accent }: { value: boolean; accent: string }) { return <span className={`flex h-7 w-12 items-center rounded-full p-1 transition ${value ? "" : "bg-current/10"}`} style={value ? { background: accent } : {}}><span className={`size-5 rounded-full bg-white shadow transition ${value ? "translate-x-5" : ""}`} /></span>; }
function ActionScreen({ title, template, config, isLight, onBack, options, toggle, adjust }: { options: Record<string,boolean>; toggle:(key:string)=>void; adjust:(amount:number)=>boolean; title: string; template: DashboardTemplate; config: DashboardConfig; isLight: boolean; onBack: () => void }) {
  const [amount, setAmount] = useState(/^Pay [0-9]/.test(title)?title.slice(4):"100");
  const [selected, setSelected] = useState("Standard");
  const [saveError,setSaveError]=useState(false);
  const [complete, setComplete] = useState(false);
  const [copied, setCopied] = useState(false);
  const [source,setSource] = useState(false);
  const [query,setQuery] = useState("");
  const normalized = title.toLowerCase();
  const isAddCash = normalized.includes("add cash");
  const isCashOut = normalized.includes("cash out") || /^(pay [0-9]|send money|transfer money|transfer to bank|pay a bill|quick pay|wire transfer)/.test(normalized);
  const isAccount = normalized.includes("account & routing");
  const surface = isLight ? "bg-white" : "bg-white/[.06]";

  if (/security|notification|settings|^profile$|wallet account|theme|appearance/i.test(title)) {
    return <div><ScreenHeader title={title} isLight={isLight} onBack={onBack}/>
      <div className="mx-4 space-y-2">
        <p className="p-3 text-sm font-semibold">{config.profileName} · {config.currency}</p>
        {["Payment alerts","Weekly summary","App lock","Private profile"].map(key=>
          <button key={key} role="switch" aria-checked={!!options[key]} onClick={()=>toggle(key)}
            className={`flex w-full items-center justify-between rounded-2xl p-4 text-sm ${surface}`}>
            {key}<Toggle value={!!options[key]} accent={config.accentColor}/></button>)}
        <p className="p-3 text-xs opacity-60">These preferences last for this simulation session.</p>
      </div></div>;
  }
  if (normalized.startsWith("search")) {
    const matches = [...new Set([...bankingActivity.map(t=>t.name),...paymentFeed.flatMap(p=>[p.left,p.right]),config.profileName])]
      .filter(name=>name.toLowerCase().includes(query.toLowerCase()));
    return <div><ScreenHeader title={title} isLight={isLight} onBack={onBack}/>
      <div className="px-5"><input aria-label="Search" className={`w-full rounded-xl p-4 ${surface}`} value={query} placeholder="Find a person or merchant" onChange={e=>setQuery(e.target.value)}/>
      {matches.map(name=><button key={name} className="block w-full border-b border-current/10 p-4 text-left" onClick={()=>setQuery(name)}>{name}</button>)}
      {!matches.length && <p className="p-4">No results</p>}</div></div>;
  }
  if (complete) return <div className="grid min-h-full place-items-center px-6 py-10 text-center"><motion.div initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }}><span className="mx-auto grid size-20 place-items-center rounded-full text-white" style={{ background: config.accentColor }}><CheckCircle2 className="size-9" /></span><h2 className="mt-6 text-2xl font-semibold">Demo complete</h2><p className="mx-auto mt-2 max-w-64 text-sm leading-relaxed opacity-50">The {title.toLowerCase()} walkthrough was completed using simulated data. No real transaction occurred.</p><button onClick={onBack} className="mt-7 w-full rounded-2xl px-8 py-3 text-sm font-semibold text-white" style={{ background: config.accentColor }}>Return to app</button></motion.div></div>;

  if (isAccount) return <div><ScreenHeader title="Account details" onBack={onBack} isLight={isLight} /><div className="px-4"><section className="overflow-hidden rounded-[1.8rem] bg-gradient-to-br from-[#17191f] to-[#323641] p-5 text-white shadow-xl"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-white/10"><Building2 className="size-5" /></span><span className="text-[9px] font-semibold tracking-[.14em] text-white/40">DEMO ACCOUNT</span></div><p className="mt-8 text-xs text-white/45">Available balance</p><p className="mt-1 text-3xl font-semibold">{formatDashboardValue(config.primaryValue, config.currency)}</p><p className="mt-8 text-xs tracking-[.18em] text-white/60">•••• 2084</p></section><section className={`mt-4 rounded-[1.7rem] px-4 ${surface}`}><DetailRow label="Routing number" value="DEMO-0001" onClick={() => setCopied(true)} /><DetailRow label="Account number" value="•••• 2084" onClick={() => setCopied(true)} /><DetailRow label="Account type" value="Checking" /></section>{copied && <p className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-500"><Check className="size-3.5" />Copied demo value</p>}<div className={`mt-4 rounded-2xl p-4 text-xs leading-relaxed opacity-60 ${surface}`}>Use these fictional details to explore the interface. They cannot receive funds and do not identify a real financial account.</div></div></div>;

  if (isAddCash || isCashOut) return <div><ScreenHeader title={isAddCash ? "Add cash" : normalized.startsWith("pay ")?"Payment":title} onBack={onBack} isLight={isLight} /><div className="px-4"><section className="text-center"><span className="mx-auto grid size-14 place-items-center rounded-full text-white" style={{ background: config.accentColor }}>{isAddCash ? <Plus className="size-6" /> : <Send className="size-6" />}</span><p className="mt-4 text-xs opacity-45">{isAddCash ? "How much would you like to add?" : "How much would you like to transfer?"}</p><div className="mt-2 flex items-center justify-center text-[44px] font-semibold tracking-[-.05em]"><span className="opacity-35">{new Intl.NumberFormat("en-US", { style: "currency", currency: config.currency }).formatToParts(0).find((part) => part.type === "currency")?.value}</span><input aria-label="Amount" inputMode="decimal" value={amount} onChange={(event) => /^\d{0,7}(\.\d{0,2})?$/.test(event.target.value) && setAmount(event.target.value)} className="w-32 bg-transparent text-center outline-none" /></div><div className="mt-3 flex justify-center gap-2">{["25", "100", "250"].map((value) => <button key={value} onClick={() => setAmount(value)} className={`rounded-full px-4 py-2 text-xs ${amount === value ? "text-white" : isLight ? "bg-black/5" : "bg-white/5"}`} style={amount === value ? { background: config.accentColor } : {}}>{formatDashboardValue(Number(value), config.currency)}</button>)}</div></section><p className="mb-2 mt-8 px-1 text-[10px] font-semibold uppercase tracking-widest opacity-35">{isAddCash ? "From" : "To"}</p><button onClick={()=>setSource(!source)} className={`flex w-full items-center gap-3 rounded-2xl p-4 text-left ${surface}`}><span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white"><CreditCard className="size-5" /></span><span className="flex-1"><span className="block text-sm font-medium">{source?"Cedar checking · 1024":"Demo debit · 4242"}</span><span className="text-[10px] opacity-40">Verified demo payment method</span></span><Check className="size-4 text-emerald-500" /></button>{isCashOut && <><p className="mb-2 mt-5 px-1 text-[10px] font-semibold uppercase tracking-widest opacity-35">Deposit speed</p><div className={`overflow-hidden rounded-2xl px-4 ${surface}`}>{["Standard", "Instant"].map((option) => <button key={option} onClick={() => setSelected(option)} className="flex w-full items-center gap-3 border-t border-current/10 py-4 text-left first:border-0"><span className="grid size-9 place-items-center rounded-full bg-current/5">{option === "Instant" ? <Zap className="size-4" /> : <Clock3 className="size-4" />}</span><span className="flex-1"><span className="block text-sm font-medium">{option}</span><span className="text-[10px] opacity-40">{option === "Instant" ? "Arrives in minutes · demo fee" : "Arrives in 1–3 business days"}</span></span><span className={`grid size-5 place-items-center rounded-full border ${selected === option ? "border-transparent text-white" : "border-current/20"}`} style={selected === option ? { background: config.accentColor } : {}}>{selected === option && <Check className="size-3" />}</span></button>)}</div></>}{saveError && <p role="alert">Could not save. Check device storage and balance limits.</p>}<button onClick={() => {if(adjust((isAddCash?1:-1)*Number(amount)))setComplete(true);else setSaveError(true);}} disabled={!/^\d+(\.\d{1,2})?$/.test(amount) || !(Number(amount)>0 && Number(amount)<= (isCashOut?config.primaryValue:1000000))} className="mt-6 w-full rounded-2xl py-4 text-sm font-semibold text-white disabled:opacity-30" style={{ background: config.accentColor }}>Simulate {isAddCash ? "deposit" : "withdrawal"}</button></div></div>;

  if(title.includes(" · ") && title.endsWith(" activity")) {
    const [name,value]=title.slice(0,-9).split(" · ");
    return <div><ScreenHeader title="Activity" isLight={isLight} onBack={onBack}/><div className={`m-4 rounded-3xl p-5 ${surface}`}><h2>{name}</h2><p className="my-4 text-3xl font-bold">{value}</p><p>Simulated activity</p></div></div>;
  }
  const transaction=bankingActivity.find(item=>title===item.name+" activity");
  if (transaction) return <div><ScreenHeader title={transaction.name} isLight={isLight} onBack={onBack}/>
    <div className={`mx-4 rounded-3xl p-6 ${surface}`}><p>{transaction.note}</p>
      <h2 className="my-4 text-3xl font-bold">{formatDashboardValue(transaction.value,config.currency)}</h2>
      <p className="text-sm opacity-65">Example transaction · {template.appName}</p>
    </div></div>;
  const meta = actionMeta(title, template, config);
  const Icon = meta.icon;
  return <div><ScreenHeader title={meta.title} onBack={onBack} isLight={isLight} /><div className="px-4"><section className={`relative overflow-hidden rounded-[1.9rem] p-5 ${surface}`}><div className="absolute -right-10 -top-10 size-36 rounded-full opacity-15 blur-2xl" style={{ background: meta.color }} /><span className="relative grid size-14 place-items-center rounded-full text-white" style={{ background: meta.color }}><Icon className="size-6" /></span><p className="relative mt-5 text-[10px] font-semibold uppercase tracking-[.16em] opacity-40">{meta.eyebrow}</p><h2 className="relative mt-1 text-2xl font-semibold tracking-tight">{meta.title}</h2><p className="relative mt-2 text-sm leading-relaxed opacity-50">{meta.description}</p><p className="relative mt-6 text-3xl font-semibold tracking-tight">{meta.value}</p></section><section className={`mt-4 rounded-[1.7rem] px-4 ${surface}`}><DetailRow label={meta.rows[0][0]} value={meta.rows[0][1]} /><DetailRow label={meta.rows[1][0]} value={meta.rows[1][1]} /><DetailRow label={meta.rows[2][0]} value={meta.rows[2][1]} /></section><div className="mt-4 grid grid-cols-2 gap-3"><button onClick={() => setComplete(true)} className="rounded-2xl py-3 text-sm font-semibold text-white" style={{ background: meta.color }}>{meta.primaryAction}</button><button onClick={() => setComplete(true)} className={`rounded-2xl py-3 text-sm font-semibold ${surface}`}>View demo</button></div><div className={`mt-4 flex items-start gap-3 rounded-2xl p-4 ${surface}`}><ShieldCheck className="mt-0.5 size-4 shrink-0 opacity-40" /><p className="text-[10px] leading-relaxed opacity-45">This page uses fictional information for interface demonstration. It cannot create accounts, investments, loans, tax filings or payments.</p></div></div></div>;
}

function DetailRow({ label, value, onClick }: { label: string; value: string; onClick?: () => void }) { return <button onClick={onClick} disabled={!onClick} className="flex w-full items-center justify-between border-t border-current/10 py-4 text-left first:border-0"><span className="text-xs opacity-45">{label}</span><span className="flex items-center gap-2 text-xs font-semibold">{value}{onClick && <Copy className="size-3.5 opacity-35" />}</span></button>; }

function actionMeta(title: string, template: DashboardTemplate, config: DashboardConfig): { title: string; eyebrow: string; description: string; value: string; color: string; icon: React.ComponentType<{ className?: string }>; rows: [[string, string], [string, string], [string, string]]; primaryAction: string } {
  const name = title.replace(/ activity$/i, "");
  const key = name.toLowerCase();
  if (key.includes("transfer")) return { title: "Transfer money", eyebrow: "Tidemint balance", description: "Choose a fictional recipient and preview a secure money transfer.", value: formatDashboardValue(config.primaryValue, config.currency), color: "#0878cc", icon: Send, rows: [["Transfer limit", formatDashboardValue(2500, config.currency)], ["Delivery", "Usually instant"], ["Fee", formatDashboardValue(0, config.currency)]], primaryAction: "Choose recipient" };
  if (key.includes("credit") || key.includes("pay credit")) return { title: "Tidemint Credit", eyebrow: "Credit account", description: "Review the demo balance, payment schedule and account details in one place.", value: formatDashboardValue(config.secondaryValue, config.currency), color: "#173f9f", icon: CreditCard, rows: [["Minimum due", formatDashboardValue(Math.max(config.secondaryValue * .58, 25), config.currency)], ["Due date", "Feb 15"], ["Account", "Demo •• 2048"]], primaryAction: "Make demo payment" };
  if (key.includes("reward")) return { title: "Rewards center", eyebrow: "Tidemint rewards", description: "Track fictional cashback and explore the rewards available in this template.", value: formatDashboardValue(46.25, config.currency), color: "#173f9f", icon: Trophy, rows: [["This month", formatDashboardValue(12.40, config.currency)], ["Points", "3,240"], ["Next reward", "1,760 points"]], primaryAction: "Explore rewards" };
  if (key.includes("scan")) return { title: "Scan & pay", eyebrow: "Demo QR payment", description: "Preview a camera-first payment flow without scanning or sending real funds.", value: "Ready to scan", color: "#0878cc", icon: QrCode, rows: [["Camera", "Demo preview"], ["Payment source", "Tidemint balance"], ["Daily limit", formatDashboardValue(1000, config.currency)]], primaryAction: "Open demo scanner" };
  if (key.includes("saving")) return { title: "Savings", eyebrow: "Goal account", description: "Build a fictional savings goal and explore automatic contributions.", value: formatDashboardValue(config.secondaryValue, config.currency), color: "#22c55e", icon: PiggyBank, rows: [["Demo interest", "4.5% APY"], ["Next contribution", "Friday"], ["Goal", formatDashboardValue(5000, config.currency)]], primaryAction: "Add a goal" };
  if (key.includes("borrow")) return { title: "Borrow", eyebrow: "Eligibility preview", description: "See how a transparent borrowing experience could explain limits and repayment.", value: formatDashboardValue(config.secondaryValue * 2, config.currency), color: "#60a5fa", icon: BadgeDollarSign, rows: [["Available", "Demo only"], ["Repayment", "Flexible"], ["Credit check", "Not performed"]], primaryAction: "Check options" };
  if (key.includes("tax")) return { title: "Taxes", eyebrow: "Filing workspace", description: "Organize fictional documents and explore a guided filing checklist.", value: "0% complete", color: "#7c3aed", icon: FileText, rows: [["Documents", "0 uploaded"], ["Estimated refund", "Not calculated"], ["Filing year", "2026 demo"]], primaryAction: "Start checklist" };
  if (key.includes("paycheck")) return { title: "Paychecks", eyebrow: "Direct deposit", description: "Preview how earnings and deposit schedules could be presented.", value: "2 days early", color: "#00c853", icon: Banknote, rows: [["Employer", "Demo Studio"], ["Frequency", "Biweekly"], ["Next deposit", "Friday"]], primaryAction: "Set up demo" };
  if (key.includes("bitcoin") || key.includes("aster") || key.includes("nova") || key.includes("lumen")) return { title: name, eyebrow: "Digital asset simulation", description: "Explore price movement, allocation and educational asset information without trading real funds.", value: formatDashboardValue(config.primaryValue * .18, config.currency), color: "#22d3ee", icon: Bitcoin, rows: [["Demo return", `+${config.growth.toFixed(1)}%`], ["Allocation", "18%"], ["Risk", "High"]], primaryAction: "Explore asset" };
  if (key.includes("stock") ) return { title: name, eyebrow: "Paper portfolio", description: "Review a fictional position and learn how portfolio details are organized.", value: formatDashboardValue(config.primaryValue * .31, config.currency), color: "#8b5cf6", icon: TrendingUp, rows: [["Paper return", `+${config.growth.toFixed(1)}%`], ["Position", "31%"], ["Market", "Demo open"]], primaryAction: "View position" };
  if (key.includes("personal") || key.includes("profile")) return { title: name, eyebrow: "Profile details", description: "Review the fictional identity and preferences used in this simulation.", value: config.profileName, color: config.accentColor, icon: UserRound, rows: [["Account", "Simulation"], ["Verification", "Demo complete"], ["Visibility", "Private"]], primaryAction: "Review profile" };
  if (key.includes("privacy") || key.includes("security")) return { title: "Privacy & security", eyebrow: "Protection center", description: "Explore security controls without connecting a real identity or account.", value: "Protected", color: "#10b981", icon: ShieldCheck, rows: [["Passcode", "Enabled"], ["Devices", "1 demo device"], ["Sessions", "Current only"]], primaryAction: "Run checkup" };
  if (key.includes("notification")) return { title: "Notifications", eyebrow: "Inbox", description: "Review fictional alerts, summaries and product updates.", value: "All caught up", color: config.accentColor, icon: Bell, rows: [["Unread", "0"], ["Weekly summary", "Enabled"], ["Security alerts", "Enabled"]], primaryAction: "Manage alerts" };
  return { title: name, eyebrow: template.appName, description: `Explore the ${name.toLowerCase()} experience with contextual fictional data and interactive controls.`, value: formatDashboardValue(config.primaryValue, config.currency), color: config.accentColor, icon: WalletCards, rows: [["Status", "Active demo"], ["Updated", "Just now"], ["Environment", "Simulation"]], primaryAction: "Continue demo" };
}

export function DashboardThumbnail({ template }: { template: DashboardTemplate }) {
  const config = template.defaultConfig;
  if (template.id === "ecommerce") return <WalletThumbnail template={template} />;
  if (template.id === "business-revenue") return <RevenueThumbnail template={template} />;
  if (template.id === "stock-portfolio") return <StockThumbnail template={template} />;
  if (template.id === "crypto-wallet") return <div className="h-full bg-black p-4 text-white"><div className="flex items-center justify-between"><span className="grid size-8 place-items-center rounded-full bg-[#1c1c1f]"><WalletCards className="size-3.5" /></span><div className="flex gap-2"><span className="grid size-8 place-items-center rounded-full bg-[#1c1c1f]"><Search className="size-3.5" /></span><span className="grid size-8 place-items-center rounded-full bg-[var(--sim-color)]"><UserRound className="size-3.5" /></span></div></div><p className="mt-5 text-[10px] font-semibold">Cash balance</p><p className="mt-1 text-[32px] font-bold leading-none tracking-tight">{formatDashboardValue(config.primaryValue, config.currency)}</p><div className="mt-5 grid grid-cols-2 gap-2"><span className="rounded-full bg-[#1c1c1f] py-2 text-center text-[8px] font-semibold">Add money</span><span className="rounded-full bg-[#1c1c1f] py-2 text-center text-[8px] font-semibold">Withdraw</span></div><div className="mt-3 flex items-center gap-2 rounded-xl bg-[#171719] p-3"><span className="h-6 w-4 rounded border border-[#00e676]" /><span className="text-[8px] font-semibold">Orbit Green</span><span className="ml-auto text-[7px]">Earn status</span></div><p className="mt-4 text-[13px] font-bold">More for you</p><div className="mt-2 rounded-xl bg-[#171719] p-3"><p className="text-[7px]">Orbit Mobile</p><p className="mt-1 max-w-36 text-[15px] font-bold leading-tight">Unlimited data for $40/month</p><div className="mt-3 grid h-14 place-items-center rounded-lg bg-[#202023]"><Smartphone className="size-8 text-[#7566a6]" /></div></div></div>;
  if (template.id === "digital-banking") return <div className="h-full bg-[#f3f6fa] p-4 text-[#252a30]"><div className="flex items-center justify-between"><div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-full bg-white shadow-sm"><TideMark /></span><span className="text-[10px] font-semibold">Hello, Alex</span></div><div className="flex gap-1"><span className="size-7 rounded-full bg-white" /><span className="size-7 rounded-full bg-white" /></div></div><div className="relative mt-3 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0878e8] to-[#06479b] p-4 text-white"><span className="absolute -right-8 -top-10 size-24 rounded-full bg-white/10" /><p className="text-[8px] font-semibold">Tidemint balance</p><p className="mt-1 text-xl font-bold">{formatDashboardValue(config.primaryValue, config.currency)}</p><div className="mt-3 flex gap-2"><span className="rounded-full bg-white/15 px-3 py-1.5 text-[7px]">＋ Add money</span><span className="rounded-full bg-white/15 px-3 py-1.5 text-[7px]">↕ Transfer</span></div></div><div className="mt-3 grid grid-cols-4 gap-2">{["Send", "Request", "Bank", "Add"].map((label) => <div key={label} className="text-center"><span className="mx-auto block size-7 rounded-full bg-[#e1effc]" /><span className="mt-1 block text-[6px]">{label}</span></div>)}</div><div className="mt-3 rounded-xl bg-white p-3"><p className="text-[9px] font-semibold">Recent activity</p>{["Streambox", "Emma Carter", "City Ride"].map((name, index) => <div key={name} className="mt-2 flex items-center gap-2"><span className="size-6 rounded-full" style={{ background: ["#e50922", "#6754d8", "#090909"][index] }} /><span className="text-[7px] font-medium">{name}</span><span className="ml-auto text-[7px] font-semibold">{index === 1 ? "+$50.00" : index === 0 ? "−$15.99" : "−$23.40"}</span></div>)}</div></div>;
  if (template.id === "digital-payments") return <div className="h-full bg-[#f5f5f7] p-4 text-[#303137]"><div className="flex items-center gap-2"><span className="flex-1 rounded-full bg-[#e5e6ea] px-3 py-2 text-[7px] text-black/40">⌕ Find people & businesses</span><span className="grid size-8 place-items-center rounded-full bg-white"><QrCode className="size-3.5" /></span></div><div className="mt-3 flex items-center gap-2 rounded-xl bg-white p-3"><span className="grid size-8 place-items-center rounded-lg bg-[#0d95ed] text-[12px] font-black italic text-white">t</span><span><span className="block text-[8px] font-semibold">Get event tickets</span><span className="text-[6px] text-black/40">Powered by TicketNest®</span></span></div><div className="mt-3 space-y-2">{paymentFeed.slice(0, 3).map((post, index) => <div key={post.left} className="rounded-xl bg-white p-3"><div className="flex justify-between text-[6px] text-black/35"><span>{post.time}</span><span>•••</span></div><div className="mt-2 flex items-center gap-2"><span className="flex -space-x-1">{[post.color,"#087466"].map((color) => <span key={color} className="size-5 rounded-full border border-white" style={{ background: color }} />)}</span><span className="text-[8px]"><b>{post.left}</b> paid <b>{post.right}</b></span></div><p className="mt-2 text-[7px] text-black/55"><post.icon className="mr-1 inline size-3.5"/>{post.note}</p><div className="mt-2 flex gap-1">{[index, index + 2, "☺"].map((value, valueIndex) => <span key={valueIndex} className="rounded-full bg-[#f0f1f4] px-2 py-1 text-[6px]">{value}</span>)}</div></div>)}</div></div>;
  if (template.id === "crypto-exchange") return <div className="h-full bg-[#f6f6f8] p-3 text-[#202124]">
    <div className="flex justify-between"><WalletCards size={12}/><UserRound size={12}/></div>
    <h3 className="mt-3 text-sm font-semibold">Buenos días</h3>
    <p className="text-[8px]">junio 27, 2022</p>
    <div className="my-2 flex gap-2 text-[7px] text-[#005da9]">{["+","Envía dinero","Deposita cheques"].map(t=><span className="rounded-full bg-white px-2 py-1" key={t}>{t}</span>)}</div>
    <div className="flex items-center gap-2 rounded-md bg-white p-2 text-[9px]"><WalletCards size={15} color="#0060b9"/>Resumen de hoy</div>
    <h4 className="my-2 text-xs font-medium">Cuentas</h4>
    <div className="overflow-hidden rounded border border-[#0060b9] bg-white text-[8px]">
      <div className="bg-[#0060b9] p-2 text-white">Cuentas bancarias (2)</div>
      {[config.primaryValue,config.secondaryValue].map((value,i)=><div key={i} className="border-t p-2">
        {i?"ASTERFOLD SECURE BANKING (...6350)":"TOTAL CHECKING (...5051)"}
        <p className="text-right text-sm font-light">{formatDashboardValue(value,config.currency)}</p>
        <p className="text-right text-gray-600">Saldo disponible</p>
      </div>)}
    </div>
  </div>;
  return <div className="relative h-full overflow-hidden p-4 text-white" style={{ background: config.backgroundColor }}><div className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(circle at 70% 0%, ${config.accentColor}66, transparent 45%)` }} /><div className="relative flex items-center justify-between"><div className="flex items-center gap-2 text-[10px] font-semibold"><span className="size-5 rounded-md" style={{ background: config.accentColor }} />{template.appName}</div><span className="rounded-full border border-white/10 px-2 py-1 text-[7px] tracking-wider text-white/50">MOBILE</span></div><div className="relative mt-5 rounded-2xl border border-white/10 bg-white/[.05] p-3"><p className="text-[8px] text-white/45">{template.primaryLabel}</p><p className="mt-1 text-lg font-semibold">{formatDashboardValue(config.primaryValue, config.currency)}</p><div className="mt-4 flex h-14 items-end gap-1">{config.chartData.map((point) => <span key={point.label} className="flex-1 rounded-sm" style={{ height: `${20 + point.value}%`, maxHeight: "100%", background: `${config.accentColor}aa` }} />)}</div></div><div className="relative mt-2 grid grid-cols-3 gap-2">{template.metrics.slice(0, 3).map((metric) => <div key={metric.label} className="rounded-xl border border-white/10 bg-white/[.04] p-2"><p className="text-[6px] text-white/35">{metric.label}</p><p className="mt-1 text-[9px] font-semibold">+{config.growth}%</p></div>)}</div></div>;
}
