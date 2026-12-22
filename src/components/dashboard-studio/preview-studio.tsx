"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Edit3, Maximize2, Minimize2, Moon, Redo2, RotateCcw, Save, Sun, Undo2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { DashboardRenderer } from "./dashboard-renderer";
import { EditorPanel } from "./editor-panel";
import { useDashboardStudioStore } from "@/stores/dashboard-studio-store";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import { TokenEditor } from "./token-editor";
import type { DashboardTemplate, EditTarget, SavedConfiguration } from "@/templates/dashboard-studio/types";

const previewBrandLogos: Record<string, string> = {
  "crypto-wallet": "/assets/brands/cashapp.svg",
  "digital-banking": "/assets/brands/paypal.svg",
  "digital-payments": "/assets/brands/venmo.svg",
  "crypto-exchange": "/assets/brands/chase.svg",
  "stock-portfolio": "/assets/brands/phantom.svg",
  "business-revenue": "/assets/brands/coinbase.svg",
  ecommerce: "/assets/brands/applepay.svg",
};

function PreviewBrandLogo({ templateId }: { templateId: string }) {
  const src = previewBrandLogos[templateId];
  if (!src) return null;
  return <Image src={src} alt="" width={22} height={22} className="size-5 object-contain" aria-hidden="true" />;
}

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
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [selectedField, setSelectedField] = useState<EditTarget | "all" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState(`${template.name} concept`);

  useEffect(() => initialize(template.id, template.defaultConfig), [initialize, template]);
  useEffect(() => {
    if (!config || !hydrated) return;
    const timer = window.setTimeout(() => localStudioStorage.saveDraft(template.id, config), 450);
    return () => window.clearTimeout(timer);
  }, [config, hydrated, template.id]);

  useEffect(() => {
    if (!expanded) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && window.matchMedia("(width < 64rem)").matches) setExpanded(false);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [expanded]);

  if (!config || !hydrated) return <PreviewSkeleton />;

  function saveConfiguration() {
    if (!config || !saveName.trim()) return;
    const now = new Date().toISOString();
    const saved: SavedConfiguration = { id: crypto.randomUUID(), name: saveName.trim(), templateId: template.id, templateVersion: template.version, config, createdAt: now, updatedAt: now };
    localStudioStorage.saveNamed(saved);
    setSaveOpen(false);
    toast.success("Configuration saved", { description: `“${saved.name}” is available in Saved.` });
  }

  function chooseField(field: EditTarget) {
    setSelectedField(field);
    setEditing(true);
  }

  const portfolio = ["stock-portfolio", "business-revenue", "ecommerce"].includes(template.id);
  const token = selectedField && typeof selectedField === "object" ? selectedField : null;
  const item = token && template.items.find(entry => entry.symbol === token.symbol);
  const closeEditor = () => { setEditing(false); setSelectedField(null); };
  const dismissToken = () => setSelectedField(null);

  return <div className="flex h-dvh flex-col overflow-hidden bg-[#07080c] text-white lg:block lg:h-auto lg:min-h-screen lg:overflow-visible">
    <header className={`sticky top-0 z-30 flex shrink-0 items-center justify-evenly gap-0.5 border-b border-white/10 bg-[#090a0f]/90 px-1 py-1.5 backdrop-blur-xl max-lg:[&>button]:flex-1 max-lg:[&>button]:justify-center max-lg:[&>button]:px-0 lg:min-h-16 lg:justify-start lg:gap-2 lg:px-5 lg:py-2 ${expanded ? "max-lg:hidden" : ""}`}>
      <Link href="/collection" aria-label="Collection" className="flex items-center justify-center max-lg:flex-1 gap-2 rounded-xl px-2 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"><ArrowLeft className="size-4" /><span className="hidden lg:inline">Collection</span></Link>
      <div className="mx-1 hidden h-6 w-px bg-white/10 lg:block" /><div className="mr-auto flex min-w-0 items-center"><p className="flex min-w-0 items-center gap-2 text-sm font-medium"><span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/90"><PreviewBrandLogo templateId={template.id} /></span><span className="truncate">{template.name}</span></p><p className="ml-2 hidden text-[10px] uppercase tracking-wider text-white/35 sm:block">Interactive preview</p></div>
      <button onClick={undo} disabled={!canUndo} aria-label="Undo" className="grid size-9 place-items-center rounded-xl text-white/50 enabled:hover:bg-white/5 enabled:hover:text-white disabled:opacity-25"><Undo2 className="size-4" /></button><button onClick={redo} disabled={!canRedo} aria-label="Redo" className="grid size-9 place-items-center rounded-xl text-white/50 enabled:hover:bg-white/5 enabled:hover:text-white disabled:opacity-25"><Redo2 className="size-4" /></button>
      <button onClick={() => setConfirmReset(true)} aria-label="Reset configuration" className="grid size-9 place-items-center rounded-xl text-white/50 hover:bg-white/5 hover:text-white"><RotateCcw className="size-4" /></button>
      {template.supportedThemes.length > 1 && template.id !== "crypto-wallet" && <button onClick={() => update({ theme: config.theme === "dark" ? "light" : "dark", backgroundColor: config.theme === "dark" ? "#f4f6f8" : template.defaultConfig.backgroundColor })} aria-label="Switch theme" className="grid size-9 place-items-center rounded-xl text-white/50 hover:bg-white/5 hover:text-white">{config.theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}</button>}
      <button aria-label={editing ? "Close editing tools" : "Edit"} onClick={() => { setEditing((value) => !value); setSelectedField(null); }} className={`flex h-9 items-center gap-2 rounded-xl px-3 text-sm ${editing ? "bg-violet-500 text-white" : "bg-white/[.06] text-white/70"}`}><Edit3 className="size-4" /><span className="hidden lg:inline">{editing ? "Tap to edit" : "Edit"}</span></button>
      <button aria-label="Save" onClick={() => setSaveOpen(true)} className="flex h-9 items-center gap-2 rounded-xl bg-white px-3 text-sm font-medium text-black"><Save className="size-4" /><span className="hidden lg:inline">Save</span></button>
      <button type="button" aria-label="Full screen" title="Full screen"
        onClick={() => { closeEditor(); setExpanded(true); }}
        className="grid size-9 place-items-center rounded-xl bg-white/[.08] lg:hidden">
        <Maximize2 className="size-4" />
      </button>
    </header>
    {portfolio && editing && !selectedField && (
      <button className="flex shrink-0 items-center justify-between bg-violet-500/15 px-4 py-2 lg:hidden" onClick={() => setSelectedField("all")}>
        <span className="text-xs text-violet-100">Tap an outlined value</span><span className="text-xs font-semibold text-violet-300">All fields</span>
      </button>
    )}

    <div className="flex min-h-0 flex-1 lg:min-h-[calc(100vh-4rem)]">
      <section aria-label={template.name} className="relative min-w-0 flex-1 overflow-hidden lg:p-8">
        <IPhoneFrame editing={editing} light={template.id !== "crypto-wallet" && config.theme === "light"}><DashboardRenderer template={template} config={config} editMode={editing} onEditField={chooseField} /></IPhoneFrame>
        {expanded && (
          <button type="button" onClick={() => setExpanded(false)} aria-label="Exit full screen" title="Exit full screen"
            className="absolute left-1/2 top-0 z-30 grid h-11 w-14 -translate-x-1/2 place-items-center lg:hidden">
            <span className="grid h-7 w-12 place-items-center rounded-full bg-black text-white ring-1 ring-white/25">
              <Minimize2 className="size-4" />
            </span>
          </button>
        )}
      </section>
      <AnimatePresence>{editing && <motion.div
        className={`max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 ${portfolio && !selectedField ? "max-lg:hidden" : ""}`}
        initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 30, opacity: 0 }}>
        {token && item ? (
          <TokenEditor key={token.symbol + token.field} target={token} item={item} config={config}
            onSelect={chooseField} onClose={dismissToken} onApply={tokens => {
              if (update({ tokens })) dismissToken();
              else toast.error("That value is not valid");
            }} />
        ) : (
          <EditorPanel template={template} config={config}
            selectedField={typeof selectedField === "string" && selectedField !== "all" ? selectedField : null}
            onSelectField={key => setSelectedField(key ?? "all")}
            onChange={patch => { if (!update(patch)) toast.error("That value is not valid"); }}
            onClose={portfolio && selectedField ? dismissToken : closeEditor} onReset={() => setConfirmReset(true)} />
        )}
      </motion.div>}</AnimatePresence>
    </div>

    {confirmReset && <Modal title="Restore original dashboard?" description="Your current edits will be replaced. You can undo this change afterward." onClose={() => setConfirmReset(false)}><button onClick={() => setConfirmReset(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={() => { reset(template.defaultConfig); setConfirmReset(false); toast.success("Dashboard reset"); }} className="rounded-xl bg-rose-500 py-2.5 text-sm font-medium">Reset dashboard</button></Modal>}
    {saveOpen && <Modal title="Save configuration" description="Create a named local version you can return to later." onClose={() => setSaveOpen(false)}><div className="col-span-2"><label htmlFor="configuration-name" className="mb-2 block text-xs text-white/45">Configuration name</label><input id="configuration-name" autoFocus value={saveName} maxLength={60} onChange={(event) => setSaveName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveConfiguration()} className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none focus:border-violet-400" /></div><button onClick={() => setSaveOpen(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={saveConfiguration} disabled={!saveName.trim()} className="rounded-xl bg-violet-500 py-2.5 text-sm font-medium disabled:opacity-40">Save version</button></Modal>}
  </div>;
}

function Modal({ title, description, onClose, children }: { title: string; description: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true"><motion.div initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md rounded-3xl border border-white/10 bg-[#11131a] p-6 shadow-2xl"><div className="flex items-start justify-between"><div><h2 className="text-lg font-semibold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-white/45">{description}</p></div><button onClick={onClose} aria-label="Close"><X className="size-5 text-white/45" /></button></div><div className="mt-6 grid grid-cols-2 gap-2">{children}</div></motion.div></div>; }
function IPhoneFrame({ editing, light, children }: { editing: boolean; light: boolean; children: React.ReactNode }) {
  return <div className="relative mx-auto h-full w-full lg:aspect-[390/806] lg:h-auto lg:max-w-[390px]" aria-label="iPhone preview">
    <span className="absolute max-lg:hidden -left-[5px] top-28 h-7 w-1.5 rounded-l-md bg-[#31343c] shadow-inner" />
    <span className="absolute max-lg:hidden -left-[5px] top-40 h-14 w-1.5 rounded-l-md bg-[#31343c] shadow-inner" />
    <span className="absolute max-lg:hidden -left-[5px] top-56 h-14 w-1.5 rounded-l-md bg-[#31343c] shadow-inner" />
    <span className="absolute max-lg:hidden -right-[5px] top-44 h-24 w-1.5 rounded-r-md bg-[#31343c] shadow-inner" />
    <div className={`relative h-full max-lg:contents rounded-[clamp(2.5rem,14vw,3.55rem)] border-[clamp(6px,2.3vw,9px)] bg-[#050506] p-[3px] shadow-[0_45px_140px_-45px_#7c3aed88,0_0_0_1px_#ffffff18] transition ${editing ? "border-violet-500" : "border-[#17191f]"}`}>
      <div className="pointer-events-none absolute max-lg:hidden left-1/2 top-[13px] z-50 flex h-[31px] w-[112px] -translate-x-1/2 items-center justify-end rounded-full bg-black px-3 shadow-[inset_0_0_0_1px_#222]"><span className="size-2 rounded-full bg-[#111827] ring-1 ring-[#1e3a5f]" /></div>
      <div className="relative h-full overflow-hidden lg:rounded-[clamp(2rem,11vw,2.85rem)] bg-black"><div className="h-full min-h-0">{children}</div><div className={`pointer-events-none absolute max-lg:hidden bottom-2 left-1/2 z-50 h-[5px] w-1/3 max-w-32 -translate-x-1/2 rounded-full ${light ? "bg-black" : "bg-white/85"}`} /></div>
      <span className="pointer-events-none absolute max-lg:hidden inset-[3px] rounded-[3rem] ring-1 ring-inset ring-white/10" />
    </div>
  </div>;
}
function PreviewSkeleton() {
  return (
    <div className="flex h-dvh flex-col animate-pulse bg-[#07080c] lg:h-auto lg:min-h-screen lg:p-8">
      <div className="hidden h-12 rounded-xl bg-white/5 lg:block" />
      <div className="w-full flex-1 bg-white/[.04] lg:mx-auto lg:mt-8 lg:h-[760px] lg:max-w-[390px] lg:flex-none lg:rounded-[3rem]" />
    </div>
  );
}
