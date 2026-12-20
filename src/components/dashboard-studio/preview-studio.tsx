"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, Laptop, Moon, Redo2, RotateCcw, Save, Smartphone, Sun, Undo2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { DashboardRenderer } from "./dashboard-renderer";
import { EditorPanel } from "./editor-panel";
import { useDashboardStudioStore } from "@/stores/dashboard-studio-store";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import type { DashboardTemplate, DeviceType, SavedConfiguration } from "@/templates/dashboard-studio/types";

export function PreviewStudio({ template }: { template: DashboardTemplate }) {
  const config = useDashboardStudioStore((state) => state.config);
  const hydrated = useDashboardStudioStore((state) => state.hydrated);
  const initialize = useDashboardStudioStore((state) => state.initialize);
  const update = useDashboardStudioStore((state) => state.update);
  const undo = useDashboardStudioStore((state) => state.undo);
  const redo = useDashboardStudioStore((state) => state.redo);
  const reset = useDashboardStudioStore((state) => state.reset);
  const canUndo = useDashboardStudioStore((state) => state.past.length > 0);
  const canRedo = useDashboardStudioStore((state) => state.future.length > 0);
  const [device, setDevice] = useState<DeviceType>(template.devices.includes("desktop") ? "desktop" : "mobile");
  const [editing, setEditing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState(`${template.name} concept`);

  useEffect(() => initialize(template.id, template.defaultConfig), [initialize, template]);
  useEffect(() => {
    if (!config || !hydrated) return;
    const timer = window.setTimeout(() => localStudioStorage.saveDraft(template.id, config), 450);
    return () => window.clearTimeout(timer);
  }, [config, hydrated, template.id]);

  if (!config || !hydrated) return <PreviewSkeleton />;

  function saveConfiguration() {
    if (!config || !saveName.trim()) return;
    const now = new Date().toISOString();
    const saved: SavedConfiguration = { id: crypto.randomUUID(), name: saveName.trim(), templateId: template.id, templateVersion: template.version, config, createdAt: now, updatedAt: now };
    localStudioStorage.saveNamed(saved);
    setSaveOpen(false);
    toast.success("Configuration saved", { description: `“${saved.name}” is available in Saved.` });
  }

  const deviceWidth = device === "mobile" ? "max-w-[390px]" : "max-w-[1180px]";
  return (
    <div className="dashboard-studio-root min-h-screen bg-[#07080c] text-white">
      <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center gap-2 border-b border-white/10 bg-[#090a0f]/90 px-3 py-2 backdrop-blur-xl sm:px-5">
        <Link href="/collection" className="flex items-center gap-2 rounded-xl px-2 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"><ArrowLeft className="size-4" /><span className="hidden sm:inline">Collection</span></Link>
        <div className="mx-1 hidden h-6 w-px bg-white/10 sm:block" /><div className="mr-auto"><p className="text-sm font-medium">{template.name}</p><p className="hidden text-[10px] uppercase tracking-wider text-white/35 sm:block">{template.appName} · Simulation</p></div>
        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/[.03] p-1">{template.devices.includes("mobile") && <button onClick={() => setDevice("mobile")} aria-label="Mobile preview" className={`grid size-8 place-items-center rounded-lg ${device === "mobile" ? "bg-white text-black" : "text-white/40"}`}><Smartphone className="size-4" /></button>}{template.devices.includes("desktop") && <button onClick={() => setDevice("desktop")} aria-label="Desktop preview" className={`grid size-8 place-items-center rounded-lg ${device === "desktop" ? "bg-white text-black" : "text-white/40"}`}><Laptop className="size-4" /></button>}</div>
        <button onClick={undo} disabled={!canUndo} aria-label="Undo" className="grid size-9 place-items-center rounded-xl text-white/50 enabled:hover:bg-white/5 enabled:hover:text-white disabled:opacity-25"><Undo2 className="size-4" /></button><button onClick={redo} disabled={!canRedo} aria-label="Redo" className="grid size-9 place-items-center rounded-xl text-white/50 enabled:hover:bg-white/5 enabled:hover:text-white disabled:opacity-25"><Redo2 className="size-4" /></button>
        <button onClick={() => setConfirmReset(true)} aria-label="Reset configuration" className="grid size-9 place-items-center rounded-xl text-white/50 hover:bg-white/5 hover:text-white"><RotateCcw className="size-4" /></button>
        {template.supportedThemes.length > 1 && <button onClick={() => update({ theme: config.theme === "dark" ? "light" : "dark", backgroundColor: config.theme === "dark" ? "#f4f6f8" : template.defaultConfig.backgroundColor })} aria-label="Switch theme" className="grid size-9 place-items-center rounded-xl text-white/50 hover:bg-white/5 hover:text-white">{config.theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>}
        <button onClick={() => setEditing((value) => !value)} className={`flex h-9 items-center gap-2 rounded-xl px-3 text-sm ${editing ? "bg-violet-500 text-white" : "bg-white/[.06] text-white/70"}`}><Edit3 className="size-4" /><span className="hidden sm:inline">Edit</span></button>
        <button onClick={() => setSaveOpen(true)} className="flex h-9 items-center gap-2 rounded-xl bg-white px-3 text-sm font-medium text-black"><Save className="size-4" /><span className="hidden sm:inline">Save</span></button>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        <main className="min-w-0 flex-1 overflow-x-hidden p-3 sm:p-6 lg:p-8">
          <div className={`mx-auto transition-all duration-300 ${deviceWidth}`}>
            {device === "mobile" ? <div className="mx-auto rounded-[2.8rem] border-[7px] border-[#1b1d25] bg-[#1b1d25] p-1 shadow-[0_40px_120px_-40px_#7c3aed66]"><div className="relative overflow-hidden rounded-[2.25rem]"><div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-black" /><div className="h-[760px] overflow-y-auto scrollbar-none"><DashboardRenderer template={template} config={config} /></div></div></div> : <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#11131a] shadow-[0_40px_120px_-50px_#7c3aed55]"><div className="flex h-10 items-center gap-2 border-b border-white/10 px-4"><span className="size-2.5 rounded-full bg-rose-400/70" /><span className="size-2.5 rounded-full bg-amber-300/70" /><span className="size-2.5 rounded-full bg-emerald-400/70" /><div className="mx-auto flex w-2/5 items-center justify-center rounded-md bg-white/5 py-1 text-[9px] tracking-wide text-white/30">preview.eazytool.app/{template.id}</div></div><div className="h-[720px] overflow-y-auto scrollbar-none"><DashboardRenderer template={template} config={config} /></div></div>}
          </div>
        </main>
        <AnimatePresence>{editing && <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 30, opacity: 0 }}><EditorPanel template={template} config={config} onChange={(patch) => { if (!update(patch)) toast.error("That value is not valid"); }} onClose={() => setEditing(false)} onReset={() => setConfirmReset(true)} /></motion.div>}</AnimatePresence>
      </div>

      {confirmReset && <Modal title="Restore original dashboard?" description="Your current edits will be replaced. You can undo this change afterward." onClose={() => setConfirmReset(false)}><button onClick={() => setConfirmReset(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={() => { reset(template.defaultConfig); setConfirmReset(false); toast.success("Dashboard reset"); }} className="rounded-xl bg-rose-500 py-2.5 text-sm font-medium">Reset dashboard</button></Modal>}
      {saveOpen && <Modal title="Save configuration" description="Create a named local version you can return to later." onClose={() => setSaveOpen(false)}><div className="col-span-2"><label htmlFor="configuration-name" className="mb-2 block text-xs text-white/45">Configuration name</label><input id="configuration-name" autoFocus value={saveName} maxLength={60} onChange={(event) => setSaveName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveConfiguration()} className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none focus:border-violet-400" /></div><button onClick={() => setSaveOpen(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={saveConfiguration} disabled={!saveName.trim()} className="rounded-xl bg-violet-500 py-2.5 text-sm font-medium disabled:opacity-40">Save version</button></Modal>}
    </div>
  );
}

function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true"><motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#11131a] p-6 shadow-2xl"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-white/45">{description}</p></div><button onClick={onClose} aria-label="Close"><X className="size-5 text-white/45" /></button></div><div className="mt-6 grid grid-cols-2 gap-2">{children}</div></motion.div></div>;
}

function PreviewSkeleton() {
  return <div className="dashboard-studio-root min-h-screen animate-pulse bg-[#07080c] p-8"><div className="h-12 rounded-xl bg-white/5" /><div className="mx-auto mt-8 h-[700px] max-w-5xl rounded-3xl bg-white/[.04]" /></div>;
}
