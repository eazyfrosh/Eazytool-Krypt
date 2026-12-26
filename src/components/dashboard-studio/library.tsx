"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Heart, LayoutGrid, Layers3, X, Play, Pencil, Maximize2, Search } from "lucide-react";
import s from "./library.module.css";

const links = [
  ["/collection", "Collection", LayoutGrid],
  ["/favorites", "Favorites", Heart],
  ["/saved", "My Simulations", Layers3],
] as const;
export const brands: Record<string, [string,string,string]> = {
  "crypto-wallet": ["leaf","Payments","#22dd85"],
  "digital-banking": ["wave","Payments","#479aff"],
  "digital-payments": ["orbit","Payments","#27c3ff"],
  "crypto-exchange": ["landmark","Banking","#4585ff"],
  "stock-portfolio": ["spark","Crypto","#b18aff"],
  "business-revenue": ["prism","Crypto","#5469ff"],
  ecommerce: ["flame","Banking","#eba478"],
};

export function Library({active,children}:{active:string;children:ReactNode}) {
  const guide = useRef<HTMLDialogElement>(null);
  return <div className={s.library}>
    <header className={s.top}><div className={s.inner}>
      <Link href="/collection"><Image priority src="/assets/eazytool.svg" width={72} height={51} alt="EazyTool"/></Link>
      <nav aria-label="Workspace">{links.map(([href,title,Icon])=>
        <Link key={href} href={href} aria-current={href===active?"page":undefined}><Icon/>{title}</Link>)}</nav>
      <button className={s.guide} onClick={()=>guide.current?.showModal()}><BookOpen/>Quick guide</button>
    </div></header>
    <div className={s.content}>{children}</div>
    <dialog ref={guide} aria-label="Quick guide" className={s.dialog}>
      <form method="dialog"><button aria-label="Close guide"><X/></button></form>
      <h2>Simulator Studio</h2>
      <p>Explore fictional apps with sample data. No money moves.</p>
      <h3><Play/>Play</h3><p>Launch a simulator and explore its screens. Switch modes using the studio toolbar.</p>
      <h3><Pencil/>Edit</h3><p>Tap outlined values or open the field list. Save a copy to My Simulations on this browser.</p>
      <h3><Layers3/>Scenario</h3><p>Choose an exercise and move the timeline. Apply a result to keep it or leave to discard it.</p>
      <h3><Maximize2/>Present</h3><p>Hide studio tools and keep interacting. Press Escape or use the exit control to return.</p>
    </dialog>
  </div>;
}

export function LibraryTitle({title,query,setQuery}:{title:string;query:string;setQuery:(value:string)=>void}) {
  const input = useRef<HTMLInputElement>(null);
  return <div className={s.heading}>
    <h1>{title}</h1>
    <label><Search/><input ref={input} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search simulators" aria-label="Search simulators"/>
      {query && <button aria-label="Clear search" onClick={()=>{setQuery("");input.current?.focus();}}><X/></button>}
    </label>
  </div>;
}

export function EmptyState({title,clear}:{title:string;clear?:()=>void}) {
  return <div className={s.empty}><Layers3/><h2>{title}</h2>
    {clear?<button onClick={clear}>Clear filters</button>:<Link href="/collection">Browse application simulators</Link>}
  </div>;
}
