"use client";

import Link from "next/link";
import { ArrowUpRight, Heart, Monitor, Smartphone } from "lucide-react";
import { motion } from "framer-motion";
import { DashboardThumbnail } from "./dashboard-renderer";
import { useDashboardPreferences } from "@/stores/dashboard-preferences-store";
import type { DashboardTemplate } from "@/templates/dashboard-studio/types";

export function TemplateCard({ template }: { template: DashboardTemplate }) {
  const favorites = useDashboardPreferences((state) => state.favorites);
  const toggleFavorite = useDashboardPreferences((state) => state.toggleFavorite);
  const favorite = favorites.includes(template.id);
  return (
    <motion.article layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -4 }} className="group overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#11131a] shadow-[0_25px_80px_-45px_#7c3aed]">
      <Link href={`/studio/${template.id}`} className="block h-48 overflow-hidden border-b border-white/10"><div className="h-full transition duration-500 group-hover:scale-[1.025]"><DashboardThumbnail template={template} /></div></Link>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3"><div><div className="mb-2 flex items-center gap-2"><span className="text-[10px] font-semibold uppercase tracking-[.14em] text-violet-300">{template.category}</span>{template.isNew && <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-[9px] font-bold text-violet-300">NEW</span>}</div><h3 className="text-lg font-semibold text-white">{template.name}</h3></div><button onClick={() => toggleFavorite(template.id)} aria-label={favorite ? "Remove from favorites" : "Add to favorites"} className="grid size-9 place-items-center rounded-full border border-white/10 text-white/50 transition hover:text-white"><Heart className={`size-4 ${favorite ? "fill-rose-500 text-rose-500" : ""}`} /></button></div>
        <p className="mt-2 min-h-10 text-sm leading-relaxed text-white/45">{template.description}</p>
        <div className="mt-5 flex items-center justify-between"><div className="flex gap-1.5 text-white/35">{template.devices.includes("mobile") && <Smartphone className="size-4" />}{template.devices.includes("desktop") && <Monitor className="size-4" />}</div><Link href={`/studio/${template.id}`} className="flex items-center gap-1.5 text-sm font-medium text-white">Open dashboard <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link></div>
      </div>
    </motion.article>
  );
}
