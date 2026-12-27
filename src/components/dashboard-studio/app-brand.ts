import { createLucideIcon, Leaf, Waves, Orbit, Landmark, Sparkles, Triangle, Flame } from "lucide-react";

export const vicoPath="M1 3 H7.7 L9.8 15 L16.5 3 H23 L12.4 21 H5.1 Z";
const Vico = createLucideIcon("Vico", [
  ["path", {d:vicoPath,fill:"#27c3ff",stroke:"none",key:"v"}],
]);

export const brands: Record<string, [string,string,string]> = {
  "crypto-wallet": ["leaf","Payments","#22dd85"],
  "digital-banking": ["wave","Payments","#0070E0"],
  "digital-payments": ["vico","Payments","#27c3ff"],
  "crypto-exchange": ["landmark","Banking","#4585ff"],
  "stock-portfolio": ["spark","Crypto","#b18aff"],
  "business-revenue": ["prism","Crypto","#5469ff"],
  ecommerce: ["flame","Banking","#eba478"],
};


export function appMark(id:string) {
  const [asset,,color] = brands[id];
  const Mark = ({leaf:Leaf,wave:Waves,vico:Vico,landmark:Landmark,spark:Sparkles,prism:Triangle,flame:Flame})[asset] ?? Orbit;
  return {Mark,color};
}
