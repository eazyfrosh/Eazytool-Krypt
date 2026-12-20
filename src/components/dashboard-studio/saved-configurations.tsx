"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, FolderOpen, Grid3X3, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import { useDashboardStudioStore } from "@/stores/dashboard-studio-store";
import { getDashboardTemplate } from "@/templates/dashboard-studio/registry";
import type { SavedConfiguration } from "@/templates/dashboard-studio/types";

export function SavedConfigurations() {
  const [items, setItems] = useState<SavedConfiguration[]>([]);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  useEffect(() => {
    document.body.classList.add("dashboard-studio-active");
    setItems(localStudioStorage.listSaved());
    setReady(true);
    return () => document.body.classList.remove("dashboard-studio-active");
  }, []);

  function duplicate(item: SavedConfiguration) {
    const now = new Date().toISOString();
    const copy = { ...item, id: crypto.randomUUID(), name: `${item.name} copy`, createdAt: now, updatedAt: now };
    localStudioStorage.saveNamed(copy);
    setItems(localStudioStorage.listSaved());
    toast.success("Configuration duplicated");
  }

  function remove(id: string) {
    localStudioStorage.removeSaved(id);
    setItems(localStudioStorage.listSaved());
    toast.success("Configuration removed");
  }

  function open(item: SavedConfiguration) {
    localStudioStorage.saveDraft(item.templateId, item.config);
    useDashboardStudioStore.setState({ templateId: null, config: null, past: [], future: [], hydrated: false });
    router.push(`/studio/${item.templateId}`);
  }

  return <div className="min-h-screen bg-[#07080c] text-white"><div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16"><Link href="/collection" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white"><ArrowLeft className="size-4" />Dashboard collection</Link><div className="mt-10 flex items-end justify-between gap-5"><div><p className="text-xs font-semibold uppercase tracking-[.2em] text-violet-300">Local workspace</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.04em]">Saved configurations</h1><p className="mt-3 text-white/45">Named dashboard versions stored privately in this browser.</p></div><Link href="/collection" className="hidden items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black sm:flex"><Grid3X3 className="size-4" />Browse templates</Link></div>
    <div className="mt-10">{!ready ? <div className="h-48 animate-pulse rounded-3xl bg-white/[.04]" /> : items.length === 0 ? <div className="grid min-h-72 place-items-center rounded-3xl border border-dashed border-white/15 text-center"><div><FolderOpen className="mx-auto size-7 text-white/25" /><h2 className="mt-4 font-semibold">Nothing saved yet</h2><p className="mt-2 text-sm text-white/40">Open a dashboard, make it yours, then save a named version.</p><Link href="/collection" className="mt-5 inline-block rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black">Explore dashboards</Link></div></div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => { const template = getDashboardTemplate(item.templateId); return <article key={item.id} className="rounded-3xl border border-white/10 bg-[#11131a] p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-medium text-violet-300">{template?.name ?? item.templateId}</p><h2 className="mt-2 text-lg font-semibold">{item.name}</h2><p className="mt-1 text-xs text-white/35">Updated {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(item.updatedAt))}</p></div><span className="size-8 rounded-xl" style={{ background: item.config.accentColor }} /></div><div className="mt-5 rounded-2xl border border-white/10 p-3 text-sm" style={{ background: item.config.backgroundColor }}><p className="text-[10px] uppercase tracking-wider text-white/40">{template?.primaryLabel}</p><p className="mt-1 font-semibold">{new Intl.NumberFormat("en-US", { style: "currency", currency: item.config.currency, notation: "compact" }).format(item.config.primaryValue)}</p></div><div className="mt-5 flex gap-2"><button onClick={() => open(item)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-medium text-black"><FolderOpen className="size-4" />Open</button><button onClick={() => duplicate(item)} aria-label="Duplicate configuration" className="grid size-10 place-items-center rounded-xl border border-white/10 text-white/50 hover:text-white"><Copy className="size-4" /></button><button onClick={() => remove(item.id)} aria-label="Delete configuration" className="grid size-10 place-items-center rounded-xl border border-white/10 text-white/50 hover:text-rose-400"><Trash2 className="size-4" /></button></div></article>; })}</div>}</div></div></div>;
}
