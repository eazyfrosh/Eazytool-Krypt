import type { DashboardConfig } from "@/templates/dashboard-studio/types";
import type { portfolioItems } from "@/templates/dashboard-studio/portfolio";

export type OrderMode = "Buy" | "Sell" | "Receive";
export type Asset = ReturnType<typeof portfolioItems>[number];

export function quoteOrder(config:DashboardConfig, asset:Asset, mode:OrderMode, amount:number) {
  const cents=Math.round(amount*100);
  const held=Math.round(asset.units*asset.value*100);
  const delta=mode==="Sell"?-cents:cents;
  const remaining=held+delta;
  const primaryValue=Math.max(0,Math.round(config.primaryValue*100)+delta)/100;
  const quantity=mode==="Sell" && remaining===0 ? asset.units : cents/100/asset.value;
  const issue=!Number.isSafeInteger(cents)||cents<=0 ? "Enter an amount above zero."
    :remaining<0 ? "Insufficient "+asset.symbol+" holdings."
    :primaryValue>100000000 ? "This exceeds the simulator balance limit." : "";
  return {issue,quantity,primaryValue,held:held/100,remaining:remaining/100};
}

export function orderPatch(config:DashboardConfig, asset:Asset, mode:OrderMode, amount:number, recipient:string, note:string) {
  const quote=quoteOrder(config,asset,mode,amount);
  if(quote.issue||!recipient.trim())return null;
  const {symbol,value:price,change,delta}=asset;
  const token={units:mode==="Sell"&&quote.remaining===0?0:asset.units+(mode==="Sell"?-quote.quantity:quote.quantity),price,change,delta};
  const total=amount.toLocaleString("en-US",{style:"currency",currency:config.currency});
  const entry={mode,symbol,recipient:recipient.trim(),note:note.trim(),quantity:quote.quantity,total,time:Date.now()};
  return {primaryValue:quote.primaryValue,tokens:{...config.tokens,[symbol]:token},prismTransfers:[entry,...(config.prismTransfers??[])]};
}
