import {useState} from "react";
import {Check, ChevronLeft, Delete, Landmark, Menu, Minus, Nfc, Plus, X} from "lucide-react";
import s from "./asterfold-sales.module.css";

export function Review({recipient,amount,sender,from,memo,date,back,cancel,send,valid}:{
  recipient:string;amount:string;sender:string;from:string;memo:string;date:Date;
  back:()=>void;cancel:()=>void;send:()=>void;valid:boolean;
}){
  return <div className={s.review} lang="en">
    <header><button aria-label="Back" onClick={back}><ChevronLeft/></button>Review<button onClick={cancel}>Cancel</button></header>
    <section>
      <i><Landmark size={27}/></i><strong>{recipient}</strong>
      <span>Amount</span><output>{amount}</output>
    </section>
    <dl>{[["Sending as",sender.toUpperCase()],["Pay from",from],["Send on",date.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})],["Memo",memo||"—"]].map(([label,value])=>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <footer>
      <p>Only send money to people and businesses you trust. Check the recipient and amount before you confirm. This is an Asterfold practice app. No money will move.</p>
      <button disabled={!valid} onClick={send}>{valid?"Send it now":"Insufficient balance"}</button>
    </footer>
  </div>;
}

const catalog=[["Coffee",450],["Lunch",1250],["Gift card",2500],["Consultation",5000]] as const;
type Item={label:string;cents:number};
export function NewSale({money,exit,finish}:{money:(value:number)=>string;exit:()=>void;finish:(amount:number,memo:string)=>void}){
  const [view,setView]=useState<"amount"|"items"|"review"|"reader">("amount");
  const [items,setItems]=useState<Item[]>([]);
  const [digits,setDigits]=useState("");
  const [menu,toggle]=useState(false);
  const draft=Number(digits);
  const lines=draft?[...items,{label:"Custom amount",cents:draft}]:items;
  const total=lines.reduce((sum,line)=>sum+line.cents,0);
  const count=lines.length;
  const price=money(total/100);
  const display=money(draft/100);
  const editing=view==="amount"||view==="items";
  function add(item?:Item){
    if(lines.length>=50&&item)return;
    setItems(item?[...lines,item]:lines);
    setDigits("");
  }
  function key(k:string){
    if(k==="+"){if(draft)add();return}
    if(k==="Delete"){setDigits(digits.slice(0,-1));return}
    if(digits.length<8&&items.length<50)setDigits(String(Number(digits+k)));
  }
  const summary=lines.map(({label,cents},i)=><div key={i} className={s.line}>
    {label}<span>{money(cents/100)}</span>
    {view!=="reader"&&<button aria-label={"Remove item "+(i+1)} onClick={()=>{
      if(i===items.length)setDigits("");else setItems(items.filter((_,j)=>j!==i));
      if(count===1)setView("amount");
    }}><Minus size={18}/></button>}
  </div>);
  return <div className={s.sale} lang="en">
    <header>
      {editing?<button aria-label="Sale menu" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button>:
        <button aria-label="Back" onClick={()=>setView(view==="reader"?"review":"amount")}><ChevronLeft/></button>}
      {editing?"NEW SALE":view==="review"?"REVIEW SALE":"CARD READER"}
      {editing?<button onClick={()=>setView("items")}>{count} {count===1?"ITEM":"ITEMS"}</button>:<button onClick={exit}>Cancel</button>}
    </header>
    {menu&&<section className={s.menu}>
      <button onClick={()=>{setItems([]);setDigits("");toggle(false);setView("amount")}}>Clear sale</button>
      <button onClick={exit}>Exit sale</button>
    </section>}
    {editing&&<div className={s.tabs}>
      <button aria-pressed={view==="amount"} onClick={()=>setView("amount")}>Enter amount</button>
      <button aria-pressed={view==="items"} onClick={()=>setView("items")}>Add items to sale</button>
    </div>}
    {view==="amount"?<>
      <div className={s.display}>Amount<output>{display}</output></div>
      <div className={s.keys}>{["1","2","3","4","5","6","7","8","9","+","0","Delete"].map(k=><button key={k} aria-label={k==="+"?"Add amount":k} onClick={()=>key(k)}>{k==="Delete"?<Delete size={21}/>:k}</button>)}</div>
    </>:view==="reader"?<section className={s.reader}>
      <h2>{price}</h2>
      <div className={s.card}>ASTERFOLD <Landmark/> <small>PRACTICE •••• 5816</small></div>
      <button onClick={()=>finish(total/100,count+" items")} aria-label="Tap practice card"><Nfc size={60}/><Check size={22}/></button>
      <p>Tap the reader to try a card payment.</p>
      <small>Practice only · No card data collected</small>
    </section>:<section className={s.list}>
      {view==="items"&&<><h2>Products</h2>{catalog.map(([label,cents])=>
        <button className={s.line} key={label} disabled={count>=50} onClick={()=>add({label,cents})}>{label}<span>{money(cents/100)}</span><Plus size={17}/></button>)}</>}
      <h2>Sale items ({count})</h2>{summary}
      <div className={s.line}><b>Total</b><span>{price}</span></div>
      {view==="review"&&<p>Practice card •• 5816 → Asterfold •• 5051</p>}
    </section>}
    <footer><button disabled={!total} onClick={()=>{
      toggle(false);
      if(view==="reader")finish(total/100,count+" items");
      else setView(editing?"review":"reader");
    }}>{editing?"Review sale: "+price:view==="review"?"Continue to card reader":"Confirm payment"}</button></footer>
  </div>;
}
