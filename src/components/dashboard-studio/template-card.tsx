"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, Play, Leaf, Waves, Orbit, Landmark, Sparkles, Triangle, Flame } from "lucide-react";
import type { CSSProperties } from "react";
import { DashboardRenderer } from "./dashboard-renderer";
import { useDashboardPreferences } from "@/stores/dashboard-preferences-store";
import type { DashboardTemplate } from "@/templates/dashboard-studio/types";
import { brands } from "./library";
import s from "./library.module.css";

export function AppIcon({id}:{id:string}) {
  const [asset,,color]=brands[id];
  const Mark = ({leaf:Leaf,wave:Waves,orbit:Orbit,landmark:Landmark,spark:Sparkles,prism:Triangle,flame:Flame})[asset] ?? Orbit;
  return <span className={s.tile} style={{color, background:color+"1f",border:"1px solid "+color+"36"}}><Mark size={23}/></span>;
}

export function TemplateCard({ template }: { template: DashboardTemplate }) {
  const {favorites,toggleFavorite}=useDashboardPreferences();
  const favorite=favorites.includes(template.id);
  const [,group,tone]=brands[template.id];
  return <article className={s.card} style={{"--tone":tone} as CSSProperties}>
    <span className={s.demo}>Simulation</span><div className={s.scene} aria-hidden="true" inert>
      <div className={s.phone}><DashboardRenderer template={template} config={template.defaultConfig}/></div>
    </div>
    <button className={s.heart} aria-label={favorite?"Remove from favorites":"Add to favorites"} aria-pressed={favorite}
      onClick={()=>toggleFavorite(template.id)}><Heart/></button>
    <div className={s.identity}><AppIcon id={template.id}/><div><h2>{template.name}</h2><p>{group}</p></div></div>
    <Link href={"/studio/"+template.id} className={s.launch} aria-label={"Launch Simulator · "+template.name}><Play/>Launch Simulator<ArrowUpRight/></Link>
  </article>;
}
