"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Grid3X3, Heart, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { TemplateCard } from "./template-card";
import { dashboardCategories, dashboardTemplates } from "@/templates/dashboard-studio/registry";
import { useDashboardPreferences } from "@/stores/dashboard-preferences-store";
import type { DashboardCategory, DeviceType } from "@/templates/dashboard-studio/types";

type CollectionClientProps = { favoritesOnly?: boolean };

export function CollectionClient({ favoritesOnly = false }: CollectionClientProps) {
  const [query, setQuery] = useState("");
  const [device, setDevice] = useState<"all" | DeviceType>("all");
  const [category, setCategory] = useState<"all" | DashboardCategory>("all");
  const [tutorial, setTutorial] = useState(false);
  const hydrate = useDashboardPreferences((state) => state.hydrate);
  const favorites = useDashboardPreferences((state) => state.favorites);
  const hydrated = useDashboardPreferences((state) => state.hydrated);

  useEffect(() => hydrate(), [hydrate]);

  const templates = useMemo(() => dashboardTemplates.filter((template) => {
    const haystack = `${template.name} ${template.description} ${template.category} ${template.appName}`.toLowerCase();
    return (!favoritesOnly || favorites.includes(template.id)) &&
      (device === "all" || template.devices.includes(device)) &&
      (category === "all" || template.category === category) &&
      (!query.trim() || haystack.includes(query.toLowerCase().trim()));
  }), [category, device, favorites, favoritesOnly, query]);

  return (
    <div className="dashboard-studio-root min-h-screen bg-[#07080c] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_12%_0%,rgba(124,58,237,.16),transparent_32%),radial-gradient(circle_at_90%_12%,rgba(14,165,233,.1),transparent_28%)]" />
      <div className="relative mx-auto max-w-[90rem] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <header className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/collection" className="flex items-center gap-2 text-sm font-semibold"><span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/20"><Grid3X3 className="size-4" /></span>EazyTool <span className="font-normal text-white/45">Dashboard Studio</span></Link><div className="flex items-center gap-2"><Link href="/saved" className="rounded-full border border-white/10 px-4 py-2 text-sm text-white/65 transition hover:bg-white/5 hover:text-white">Saved</Link><Link href="/favorites" className="grid size-10 place-items-center rounded-full border border-white/10 text-white/65 transition hover:bg-white/5 hover:text-white" aria-label="Favorites"><Heart className="size-4" /></Link><button onClick={() => setTutorial(true)} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-black"><BookOpen className="size-4" />Tutorial</button></div></div>
          <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-end"><div><p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.22em] text-violet-300"><Sparkles className="size-3.5" /> {dashboardTemplates.length} interactive templates</p><h1 className="max-w-4xl text-4xl font-semibold tracking-[-.045em] sm:text-5xl lg:text-6xl">{favoritesOnly ? "Your favorite dashboards" : "Explore interactive dashboards"}</h1><p className="mt-5 max-w-2xl text-base leading-relaxed text-white/50 sm:text-lg">Customize, experiment and discover how modern digital interfaces work—with fictional data in a safe simulation studio.</p></div><label className="flex h-12 items-center gap-3 rounded-2xl border border-white/10 bg-white/[.04] px-4 focus-within:border-violet-400/60"><Search className="size-4 text-white/35" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search dashboards" aria-label="Search dashboards" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/30" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X className="size-4 text-white/40" /></button>}</label></div>
        </header>

        <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[.06] p-4 text-sm text-amber-100/75"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-amber-300" /><p><strong className="font-semibold text-amber-200">SIMULATION ONLY</strong> — For entertainment, education and UI demonstrations. No real accounts, funds or transactions.</p></div>

        <div className="mb-8 space-y-4 border-y border-white/10 py-5">
          <div className="flex flex-wrap gap-2">{(["all", "mobile", "desktop"] as const).map((item) => <button key={item} onClick={() => setDevice(item)} className={`rounded-full px-4 py-2 text-sm transition ${device === item ? "bg-white text-black" : "bg-white/[.04] text-white/50 hover:text-white"}`}>{item === "all" ? "All dashboards" : `${item[0].toUpperCase()}${item.slice(1)} dashboards`}</button>)}</div>
          <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1"><button onClick={() => setCategory("all")} className={`shrink-0 rounded-full border px-3.5 py-2 text-xs transition ${category === "all" ? "border-violet-400/60 bg-violet-500/15 text-violet-200" : "border-white/10 text-white/45"}`}>All categories</button>{dashboardCategories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border px-3.5 py-2 text-xs transition ${category === item ? "border-violet-400/60 bg-violet-500/15 text-violet-200" : "border-white/10 text-white/45"}`}>{item}</button>)}</div>
        </div>

        {favoritesOnly && hydrated && favorites.length === 0 ? <EmptyState title="No favorites yet" text="Heart a dashboard in the collection and it will appear here." /> : templates.length === 0 ? <EmptyState title="No dashboards found" text="Try a different search term or clear a filter." /> : <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{templates.map((template) => <TemplateCard key={template.id} template={template} />)}</motion.div>}
      </div>

      <AnimatePresence>{tutorial && <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true"><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 }} className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#11131a] p-6 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-violet-300">Quick start</p><h2 className="mt-2 text-2xl font-semibold">Make a dashboard yours</h2></div><button onClick={() => setTutorial(false)} aria-label="Close tutorial"><X className="size-5 text-white/50" /></button></div><ol className="mt-6 space-y-4">{["Choose any template from the collection.", "Switch device sizes, explore tabs and try its demo actions.", "Open Edit to change metrics, colors, currency and chart style.", "Save named versions locally, then find them on the Saved page."].map((step, index) => <li key={step} className="flex gap-3 text-sm text-white/60"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-violet-500/15 text-xs font-semibold text-violet-300">{index + 1}</span><span className="pt-1">{step}</span></li>)}</ol><button onClick={() => setTutorial(false)} className="mt-7 w-full rounded-xl bg-white py-3 text-sm font-medium text-black">Start exploring</button></motion.div></div>}</AnimatePresence>
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="grid min-h-72 place-items-center rounded-3xl border border-dashed border-white/15 bg-white/[.02] text-center"><div><Search className="mx-auto size-6 text-white/25" /><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-2 text-sm text-white/40">{text}</p><Link href="/collection" className="mt-5 inline-block rounded-full bg-white px-4 py-2 text-sm font-medium text-black">View collection</Link></div></div>;
}
