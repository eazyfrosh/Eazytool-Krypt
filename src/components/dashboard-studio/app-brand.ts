import { Leaf, Waves, Orbit, Landmark, Sparkles, Triangle, Flame } from "lucide-react";

export const brands: Record<string, [string,string,string]> = {
  "crypto-wallet": ["leaf","Payments","#22dd85"],
  "digital-banking": ["wave","Payments","#479aff"],
  "digital-payments": ["orbit","Payments","#27c3ff"],
  "crypto-exchange": ["landmark","Banking","#4585ff"],
  "stock-portfolio": ["spark","Crypto","#b18aff"],
  "business-revenue": ["prism","Crypto","#5469ff"],
  ecommerce: ["flame","Banking","#eba478"],
};


export function appMark(id:string) {
  const [asset,,color] = brands[id];
  const Mark = ({leaf:Leaf,wave:Waves,orbit:Orbit,landmark:Landmark,spark:Sparkles,prism:Triangle,flame:Flame})[asset] ?? Orbit;
  return {Mark,color};
}
