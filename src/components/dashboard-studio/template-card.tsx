"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Heart, Play, Download, SlidersHorizontal } from "lucide-react";
import type { CSSProperties } from "react";
import { useDashboardPreferences } from "@/stores/dashboard-preferences-store";
import type { DashboardTemplate } from "@/templates/dashboard-studio/types";
import { brands, brandIconSrc, appMark } from "./app-brand";
import s from "./library.module.css";

export function AppIcon({id}:{id:string}) {
  const {Mark,color}=appMark(id);
  const src=brandIconSrc[id];
  return <span className={s.tile} style={{color, background:color+"1f",border:"1px solid "+color+"36"}}>{src ? <Image src={src} alt="" width={23} height={23} style={{objectFit:"contain"}} /> : <Mark size={23}/>}</span>;
}

export function TemplateCard({ template, priority = false }: { template: DashboardTemplate; priority?: boolean }) {
  const {favorites,toggleFavorite}=useDashboardPreferences();
  const favorite=favorites.includes(template.id);
  const [,group,tone]=brands[template.id];
  return <article className={s.card} style={{"--tone":tone} as CSSProperties}>
    <span className={s.badge}>Data</span><div className={s.scene} aria-hidden="true" inert>
      <div className={s.phone} data-simulator={template.id}>
        <Image unoptimized priority={priority} src={`/assets/previews/${template.id}.webp`} alt="" width={374} height={450} />
      </div>
    </div>
    <button className={s.heart} aria-label={favorite?"Remove from favorites":"Add to favorites"} aria-pressed={favorite}
      onClick={()=>toggleFavorite(template.id)}><Heart/></button>
    <div className={s.identity}><AppIcon id={template.id}/><div><h2>{template.name}</h2><p>{group}</p></div></div>
    {/* A document navigation lets the browser discover the selected app's own manifest. */}
    <a href={"/apps/"+template.id} className={s.install} aria-label={"Install "+template.name}><Download/>Install app</a>
    <Link prefetch={false} href={"/studio/"+template.id} className={s.launch} aria-label={"Launch Simulator · "+template.name}><Play/><span>Launch Simulator</span><ArrowUpRight/><SlidersHorizontal/><b>Studio</b></Link>
  </article>;
}
