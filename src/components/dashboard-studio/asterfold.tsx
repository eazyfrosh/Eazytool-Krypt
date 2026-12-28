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
  ["Dashboard","Cuentas",Wallet],["PayTransfer","Paga y transfiere",CircleDollarSign],
  ["Plan","Planifica y monitorea",NotebookPen],["Investments","Investments",ChartNoAxesCombined]
] as const;
const products=[
  ["Tarjetas de crédito",CreditCard,"Consulta tu tarjeta y tus recompensas."],
  ["Cuenta de cheques",WalletCards,"Administra pagos y depósitos desde tu cuenta."],
  ["Cuentas de ahorro y CD",PiggyBank,"Planifica tus ahorros y revisa tus metas."],
  ["Negocio",BriefcaseBusiness,"Explora las herramientas para negocios de Asterfold."]
] as const;
const names=["TOTAL CHECKING (...5051)","ASTERFOLD SECURE BANKING (...6350)"];
const payees=["Visa 5816","Jordan","Sam","Morgan","Taylor","Casey"];
const samples=[
  [["PAGO A LUNA · PRACTICE 6017",45],["PAGO A LUNA · PRACTICE 7958",60],["PAGO A TÍO PACO · PRACTICE 3341",30],["CAFÉ NORTE · PRACTICE 2031",4]],
  [["PAGO A MAR · PRACTICE 5440",12],["LIBRERÍA · PRACTICE 4320",8]]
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
      payee: deposit ? "Depósito" : "Retiro",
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
      reference:"PRACTICE-"+String(now.getTime()).slice(-10)};
    complete(item);
  }
  const balance=(i:number)=><button className={s.amount} data-editable={editMode} onClick={()=>editMode?onEditField?.(i?"secondaryValue":"primaryValue"):openAccount(i)}>
    {money(balances[i])}<small>Saldo disponible</small></button>;
  const row=(label:string,click:()=>void)=><button className={s.row} onClick={click}>{label}<ChevronRight size={16}/></button>;
  const profile=<button aria-label="Perfil" className={s.profile} onClick={()=>go("Menu")}><CircleUserRound/></button>;
  const history=payments.filter(p=>p.source===index||p.destination===index);
  const showIntro=!!intro&&!skipIntro;
  const success=screen==="success"&&receipt;
  const account=screen==="account";
  const home=screen==="home"&&tab==="Dashboard"&&!other;
  const tabs=screen==="home"&&!other;
  const back=()=>{if(other)setOther("");else if(screen==="payment"&&selected!==null)setScreen("account");else go("Dashboard")};
  const header=<div className={s.toolbar}>
    {home?<><button aria-label="Mensajes" onClick={()=>show("Mensajes")}><MessagesSquare/></button><button aria-label="Agregar producto" onClick={()=>show("Productos")}><WalletCards/><Plus size={12}/></button></>:
      <button aria-label="Volver" onClick={back}><ChevronLeft/></button>}
    {profile}
  </div>;
  return <div className={s.app} lang="es" style={{"--blue":config.accentColor,"--paper":config.backgroundColor} as CSSProperties}>
    {!success&&screen!=="review"&&<div style={screen==="sale"?{background:"#0059a5",color:"white"}:undefined} className={s.status} data-intro={showIntro}><b>6:12</b><Signal size={18} strokeWidth={3}/> LTE <BatteryLow size={23}/></div>}
    {showIntro?<div className={s.intro} data-login={intro===2}>
      <button aria-label="Entrar a Asterfold" onClick={()=>stage(0)}>ASTERFOLD <Landmark/></button>
      {intro===2&&<>
        <section><small>Usuario de práctica</small><p>{config.profileName}</p><small>Acceso de muestra</small><p>•••••••• <ScanFace/></p>
          <div>Recuérdame <Check size={15}/> <span>Usar identificador</span></div>
          <button onClick={()=>stage(0)}>Ingresar</button>
          <small>Simulación · Sin credenciales reales</small>
        </section>
        <aside><ScanFace size={40}/>Acceso de práctica</aside>
      </>}
    </div>:<>
      <div className={s.content} inert={!!sheet}>
        {(home||account||screen==="payment"||tab==="Investments"&&!other&&!success)&&header}
        <div key={screen+tab+other} className={s.scroll}>
          {success?<Confirmation payment={receipt} amount={money(receipt.amount)} from={receipt.sale?"Practice card 5816":"ASTERFOLD BANK "+(receipt.source?"6350":"5051")} done={()=>{setTab("Dashboard");openAccount(selected??receipt.source)}}/>:
          screen==="sale"?<NewSale money={money} exit={()=>go("Dashboard")} finish={(value,description)=>complete({
            sale:true,source:0,amount:value,memo:description,payee:"Asterfold Business 5051",
            date:new Date().toLocaleDateString("en-US",{month:"2-digit",day:"2-digit",year:"numeric"}),
            reference:"PRACTICE-"+String(Date.now()).slice(-10)
          })}/>:
          screen==="review"?<Review recipient={target==="internal"?names[1-source]:target}
            sender={config.profileName} amount={money(amount)} from={names[source]} memo={memo} date={date}
            back={()=>setScreen("payment")} cancel={()=>go("Dashboard")} send={pay} valid={valid}/>:
          screen==="payment"?<form className={s.form} onSubmit={e=>{e.preventDefault();if(valid){setDate(new Date());setScreen("review")}}}>
            <h1>{target==="internal"?"Transferir":"Pagar"}</h1>
            <label>Desde<select value={source} onChange={e=>setSource(Number(e.target.value))}>{names.map((n,i)=><option value={i} key={n}>{n}</option>)}</select></label>
            <p>Saldo disponible · {money(balances[source])}</p>
            <label>Para<select value={target} onChange={e=>setTarget(e.target.value)}>{payees.map(n=><option key={n}>{n}</option>)}<option value="internal">{names[1-source]}</option></select></label>
            <label>Monto ({config.currency})<input required placeholder="0.00" inputMode="decimal" value={input} onChange={e=>setInput(e.target.value.replace(",","."))}/></label>
            {input&&!valid&&<p role="alert">{amount>balances[source]?"Saldo insuficiente":"Ingresa un monto válido"}</p>}
            <label>Memo<input maxLength={80} value={memo} placeholder="Opcional" onChange={e=>setMemo(e.target.value)}/></label>
            <button disabled={!valid}>Review</button>
          </form>:other?render(tab,currentConfig,action,other,back,adjust):account?<div className={s.detail}>
            <h1>{names[index]}</h1>
            <section><strong>{names[index]}</strong>{balance(index)}
              <div><button onClick={()=>action("Pay a bill")}>Pagar</button><button onClick={()=>action("Transfer between accounts")}>Transferir</button><button aria-label="Más" onClick={()=>show("Opciones")}><Ellipsis size={18}/></button></div>
            </section>
            <article><h2>Detalles de cuenta</h2>
              {["Saldo disponible","Saldo presente"].map(label=><button key={label} className={s.info} onClick={()=>show(label)}>{label}<Info size={14}/><b>{money(balances[index])}</b></button>)}
              {expanded&&<p>Titular · {config.profileName}<br/>Cuenta · {index?"6350":"5051"}<br/>Moneda · {config.currency}</p>}
              <button className={s.more} aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?"Ocultar":"Mostrar"} detalles <ChevronDown size={17}/></button>
            </article>
            <article><h2>Transacciones recientes</h2>
              <button className={s.row} onClick={()=>show("Recibos digitales")}><Receipt size={18}/>Recibos digitales<ChevronRight size={16}/></button>
              {history.map(p=><button key={p.reference} className={s.transaction} onClick={()=>{setReceipt(p);setScreen("success")}}>
                {p.sale?"Venta con tarjeta":p.source===index?p.payee:"Transferencia recibida"}<small>{p.date} · Datos ficticios</small><b data-credit={!!p.sale||!!p.deposit||p.source!==index}>{money(!p.sale&&!p.deposit&&p.source===index?-p.amount:p.amount)}</b>
              </button>)}
              {samples[index].slice(0,all?undefined:3).map(([title,n])=><button key={title} className={s.transaction} onClick={()=>show(title)}>
                {title}<small>Pendientes</small>--<b>{money(-n)}</b></button>)}
              <button className={s.more} onClick={()=>setAll(!all)}>{all?"Ver menos":"Ver todas las transacciones"}</button>
            </article>
          </div>:home?<div className={s.home}>
            <h1>Buenos días</h1><p>junio 27, 2022</p>
            <div className={s.quick}><button aria-label="Más acciones" onClick={()=>show("Opciones")}><Plus size={20}/></button>
              <button onClick={()=>action("Send money")}>Envía dinero</button><button onClick={()=>setOther("Add cash")}>Deposita cheques</button><button onClick={()=>action("Pay a bill")}>Paga facturas</button>
            </div>
            <button className={s.summary} onClick={()=>go("Plan")}><WalletCards size={28}/><span>Resumen de hoy <em>Lectura de 30 s</em><small>Dinero en este mes: {money(1612).replace(/\.00$/,"")}</small></span><ChevronRight size={19}/></button>
            <div className={s.heading}>Cuentas<button aria-label="Opciones de cuenta" onClick={()=>show("Opciones")}><CircleEllipsis size={20}/></button></div>
            <section className={s.accounts}>
              <h2>Cuentas bancarias (2)</h2>
              {names.map((n,i)=><div key={n}><button onClick={()=>openAccount(i)}>{n}<ChevronRight size={13}/></button>{balance(i)}</div>)}
            </section>
            <section className={s.products}><h2>Abre una cuenta</h2>
              <div>{products.map(([title,Icon])=><button key={title} onClick={()=>title==="Negocio"?sale():show(title)}><i><Icon size={24}/></i>{title}</button>)}</div>
              <button onClick={()=>show("Productos")}>Explorar todos los productos</button>
            </section>
          </div>:tab==="Investments"?<div className={s.form}><h1>Investments</h1>
            <p>Mercados de muestras</p>{config.chartData.map((v,i)=><div key={i} className={s.info}>{v.label}<b>{money(v.value)}</b></div>)}
            {row("Beneficios y recompensas",()=>go("Benefits"))}
          </div>:render(tab,currentConfig,action,"",back,adjust)}
        </div>
        {tabs&&<nav className={s.nav} aria-label="Secciones">{exchangeNavigation.map(([id,label,Icon])=><button key={id} aria-pressed={tab===id} onClick={()=>go(id)}><Icon size={21}/>{label}</button>)}</nav>}
      </div>
      {sheet&&<div className={s.shade} onClick={()=>show("")}><section role="dialog" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <h2>{sheet}<button aria-label="Cerrar" onClick={()=>show("")}><X/></button></h2>
        {sheet==="Opciones"?<>{row("New Sale",sale)}{row("Pagar",()=>action("Pay a bill"))}{row("Transferir",()=>action("Transfer between accounts"))}{row("Beneficios",()=>go("Benefits"))}{row("Perfil",()=>go("Menu"))}</>:
        sheet==="Productos"?products.map(([label])=><div key={label}>{row(label,()=>label==="Negocio"?sale():show(label))}</div>):
        sheet==="Recibos digitales"?(history.length?history.map(p=><div key={p.reference}>{row(p.reference,()=>{show("");setReceipt(p);setScreen("success")})}</div>):<p>No hay recibos de simulación todavía.</p>):
        sheet==="Mensajes"?<p>Bienvenido a Asterfold. Tus cuentas de práctica están listas.</p>:
        sheet.startsWith("Saldo")?<p>{sheet==="Saldo disponible"?"Dinero que puedes usar en la simulación.":"Saldo de las operaciones registradas."}</p>:
        products.some(([t])=>t===sheet)?<><p>{products.find(([t])=>t===sheet)?.[2]}</p>{row("Explorar",()=>go(sheet==="Tarjetas de crédito"?"Benefits":"Plan"))}</>:<p>Pendiente · Operación de ejemplo</p>}
      </section></div>}
    </>}
  </div>;
}
