"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Heart, LayoutGrid, Layers3, X, Play, Pencil, Maximize2, Search } from "lucide-react";
import s from "./library.module.css";

const links = [
  ["/collection", "Collection", LayoutGrid],
  ["/favorites", "Favorites", Heart],
  ["/saved", "Saved Apps", Layers3],
] as const;
export { brands } from "./app-brand";

export function Library({active,children}:{active:string;children:ReactNode}) {
  const guide = useRef<HTMLDialogElement>(null);
  return <div className={s.library}>
    <header className={s.top}><div className={s.inner}>
      <Link prefetch={false} href="/collection"><Image priority src="/assets/eazytool.svg" width={72} height={51} alt="EazyTool"/></Link>
      <nav aria-label="Workspace">{links.map(([href,title,Icon])=>
        <Link prefetch={false} key={href} href={href} aria-current={href===active?"page":undefined}><Icon/>{title}</Link>)}</nav>
      <button className={s.guide} onClick={()=>guide.current?.showModal()}><BookOpen/>Quick guide</button>
    </div></header>
    <div className={s.content}>{children}</div>
    <dialog ref={guide} aria-label="Quick guide" className={s.dialog}>
      <form method="dialog"><button aria-label="Close guide"><X/></button></form>
      <h2>Simulator Studio</h2>
      <p>Explore  apps with  data. No money moves.</p>
      <h3><Play/>Play</h3><p>On mobile, tap a simulator to install it or play in your browser. Choose Studio for editing and scenarios.</p>
      <h3><Pencil/>Edit</h3><p>Tap outlined values or open the field list. Save a copy to Saved Apps on this browser.</p>
      <h3><Layers3/>Scenario</h3><p>Choose an exercise and move the timeline. Apply a result to keep it or leave to discard it.</p>
      <h3><Maximize2/>Present</h3><p>Hide studio tools and keep interacting. Press Escape or use the exit control to return.</p>
    </dialog>
  </div>;
}

export function LibraryTitle({title,query,setQuery}:{title:string;query:string;setQuery:(value:string)=>void}) {
  const input = useRef<HTMLInputElement>(null);
  const previousQuery = useRef<string | undefined>(undefined);

  useEffect(() => {
    const field = input.current;
    if (!field || previousQuery.current === query) return;
    const firstRender = previousQuery.current === undefined;
    previousQuery.current = query;
    if (field.value === query) return;
    if (firstRender) {
      // The browser can accept input before the collection finishes hydrating.
      setQuery(field.value);
    } else {
      field.value = query;
    }
  }, [query, setQuery]);

  return <div className={s.heading}>
    <h1>{title}</h1>
    <label><Search/><input ref={input} type="search" defaultValue={query} onChange={e=>setQuery(e.target.value)} placeholder="Search simulators" aria-label="Search simulators"/>
      {query && <button aria-label="Clear search" onClick={()=>{setQuery("");input.current?.focus();}}><X/></button>}
    </label>
  </div>;
}

export function EmptyState({title,clear}:{title:string;clear?:()=>void}) {
  return <div className={s.empty}><Layers3/><h2>{title}</h2>
    {clear?<button onClick={clear}>Clear filters</button>:<Link href="/collection">Browse application simulators</Link>}
  </div>;
}
