import { Check, Download } from "lucide-react";
import s from "./asterfold.module.css";

export type Payment = {
  sale?:boolean;
  deposit?:boolean;
  memo:string;
  source:number;
  destination?:number;
  payee:string;
  amount:number;
  date:string;
  reference:string;
};

export function Confirmation({payment,amount,from,done}:{
  payment:Payment;amount:string;from:string;done:()=>void;
}){
  const details=[
    ["Pay To",payment.payee],["Pay From",from],["Payment Date",payment.date],
    ["Payment Amount",amount],["Reference Number",payment.reference]
  ];
  function download(){
    const canvas=document.createElement("canvas");
    canvas.width=800;
    canvas.height=1460;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.scale(2,2);
    ctx.fillStyle="#f5f6fa";
    ctx.fillRect(0,0,400,730);
    ctx.textAlign="center";
    ctx.fillStyle="#181226";
    ctx.fillRect(0,0,400,40);
    ctx.fillStyle="white";
    ctx.font="bold 13px sans-serif";
    ctx.fillText("CHASE BANK •  • NO MONEY MOVED",200,25);
    ctx.fillStyle="#202124";
    ctx.font="bold 19px sans-serif";
    ctx.fillText("Standard Payment Confirmation",200,84);
    ctx.fillStyle="#007951";
    ctx.beginPath();
    ctx.arc(200,155,39,0,Math.PI*2);
    ctx.fill();
    ctx.strokeStyle="white";
    ctx.lineWidth=4;
    ctx.lineCap="round";
    ctx.beginPath();
    ctx.moveTo(185,156);ctx.lineTo(195,166);ctx.lineTo(215,144);ctx.stroke();
    ctx.fillStyle="#202124";
    ctx.fillText("Thank You!",200,231);
    ctx.fillStyle="white";
    ctx.beginPath();ctx.roundRect(20,258,360,405,12);ctx.fill();
    ctx.textAlign="left";
    ctx.fillStyle="#3f4042";
    details.forEach(([label,value],i)=>{
      ctx.font="16px sans-serif";
      ctx.fillText(label+":",40,295+i*78);
      ctx.font="bold 18px sans-serif";
      ctx.fillText(value,40,327+i*78,320);
    });
    ctx.textAlign="center";
    ctx.font="bold 14px sans-serif";
    ctx.fillText("Account activity • Not proof of payment",200,700);
    const link=document.createElement("a");
    link.href=canvas.toDataURL("image/png");
    link.download="Chase Bank-"+payment.reference+".png";
    link.click();
  }
  return <section lang="en" className={s.success}>
    <h1>Standard Payment Confirmation</h1>
    <div className={s.check}><Check size={46} strokeWidth={1.8}/></div>
    <h2>Thank You!</h2>
    <div className={s.receipt}>
      <dl>{details.map(([label,value])=><div key={label}><dt>{label}:</dt><dd>{value}</dd></div>)}</dl>
      <button onClick={download}><Download size={28}/>Save Payment Confirmation</button>
    </div>
    <p>Account activity · No money moved</p>
    <button onClick={done}>Done</button>
  </section>;
}
