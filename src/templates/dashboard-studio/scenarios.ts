import type { DashboardConfig } from "./types";

export const exercises = {
  growth: ["Portfolio growth", "Compare the effect of steady gains across your holdings."],
  decline: ["Portfolio decline", "Watch a drawdown reduce the value of each holding."],
  market: ["Market fluctuations", "Follow a volatile market and compare individual tokens."],
  recovery: ["Market recovery", "Track a selloff followed by a gradual rebound."],
  budget: ["Monthly budget", "Follow four weeks of expenses and compare them with your spending limit."],
  spending: ["Spending analysis", "Explore how uneven spending changes the balance over a month."],
  savings: ["Savings goal", "Follow weekly contributions towards your savings target."],
} as const;
export type Scenario = keyof typeof exercises;
export function scenariosFor(id:string):Scenario[] {
  if (id==="stock-portfolio" || id==="business-revenue") return ["growth","decline","market","recovery"];
  return id==="ecommerce" ? ["budget","spending"] : ["budget","spending","savings"];
}

const clamp = (n:number)=>Math.min(1e8,Math.max(0,Math.round(n*100)/100));
export function simulate(id:string, base:DashboardConfig, kind:Scenario, step:number, target:number) {
  const t=Math.max(0,Math.min(12,step))/12;
  const goal=clamp(target);
  const card=id==="ecommerce";
  const initial=kind==="savings" && ["crypto-exchange","digital-banking"].includes(id)?base.secondaryValue:base.primaryValue;
  const config={...base};
  let value=initial;
  let label="Portfolio";
  if (kind==="budget" || kind==="spending") {
    const proportion=kind==="budget"?t*.92:t*1.12+Math.sin(t*4*Math.PI)*.055;
    const spent=clamp(goal*proportion);
    label="Spent";
    value=spent;
    config.primaryValue=clamp(base.primaryValue+(card?spent:-spent));
    if (card) {
      config.secondaryValue=spent;
      config.dailyCash=clamp(spent*.025);
    }
    if (card || id==="crypto-exchange") {
      const weights=card?[.19,.33,.24,.24]:[.37,.24,.17,.14,.08];
      config.chartData=weights.map((w,i)=>({label:String(i+1),value:Math.round(spent*w*100)/100}));
    }
  } else if (kind==="savings") {
    label="Saved";
    value=clamp(initial+goal*t);
    if (["crypto-exchange","digital-banking"].includes(id)) config.secondaryValue=value;
    else config.primaryValue=value;
  } else {
    const rateAt=(x:number)=>{
      if(kind==="growth") return .24*x;
      if(kind==="decline") return -.28*x;
      if(kind==="market") return .095*Math.sin(15*x)+.045*Math.sin(32*x);
      return x < 1/3 ? -x*.84 : -.28+(x-1/3)*.51;
    };
    const rate=rateAt(t);
    if(id==="business-revenue") {
      config.chartData=Array.from({length:13},(_,i)=>({
        label:"Step "+i, value:clamp(initial*(1+rateAt(t*i/12))),
      }));
    }
    config.tokens=Object.fromEntries(Object.entries(base.tokens??{}).map(([key,token],i)=>{
      const shift=kind==="market"?rate*(.84+(i%4)*.11):rate;
      const price=Math.min(1e12,Math.max(1e-12,token.price*(1+shift)));
      return [key,{...token,price,change:Number((shift*100).toFixed(2)),
        delta:Math.min(1e12,Math.max(-1e12,(price-token.price)*token.units))}];
    }));
    value=config.primaryValue=clamp(initial*(1+rate));
    config.growth=Number((rate*100).toFixed(2));
    if(id==="business-revenue") config.secondaryValue=clamp(Math.abs(value-initial));
  }
  return {config,value,label};
}
