"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppIcon } from "./template-card";
import { ScenarioPanel } from "./scenario-panel";
import { simulate, scenariosFor } from "@/templates/dashboard-studio/scenarios";
import { tokenValues } from "@/templates/dashboard-studio/portfolio";
import s from "./studio.module.css";
import { ArrowLeft, Edit3, Maximize2, Minimize2, Play, Activity, Redo2, RotateCcw, Save,  Undo2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { DashboardRenderer } from "./dashboard-renderer";
import { EditorPanel } from "./editor-panel";
import { useDashboardStudioStore } from "@/stores/dashboard-studio-store";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import { TokenEditor } from "./token-editor";
import type { DashboardTemplate, EditTarget, SavedConfiguration } from "@/templates/dashboard-studio/types";

const modes = [["Play",Play],["Edit",Edit3],["Scenario",Activity],["Present",Maximize2]] as const;
type Mode = typeof modes[number][0];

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
  const [mode,setMode] = useState<Mode>("Play");
  const editing = mode==="Edit";
  const expanded = mode==="Present";
  const [exercise,setExercise] = useState(scenariosFor(template.id)[0]);
  const [step,setStep] = useState(0);
  const [target,setTarget] = useState(1200);
  const [running,setRunning] = useState(false);
  const [session,setSession] = useState(0);
  const templateId=useDashboardStudioStore(state=>state.templateId);
  const [selectedField, setSelectedField] = useState<EditTarget | "all" | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState(`${template.name} session`);

  useEffect(() => initialize(template.id, template.defaultConfig), [initialize, template]);
  useEffect(() => {
    if (!config || !hydrated || templateId!==template.id) return;
    const timer = window.setTimeout(() => localStudioStorage.saveDraft(template.id, config), 450);
    return () => {
      window.clearTimeout(timer);
      if(useDashboardStudioStore.getState().config===config) localStudioStorage.saveDraft(template.id,config);
    };
  }, [config, hydrated, template.id,templateId]);


  function switchMode(next:Mode) {
    setSelectedField(null);
    setRunning(false);
    if(next==="Scenario" && mode!=="Scenario") setStep(0);
    setMode(next);
  }

  useEffect(()=>{
    if(!running || step>=12) return;
    const timer=window.setTimeout(()=>{setStep(step+1);if(step===11)setRunning(false);},950);
    return ()=>window.clearTimeout(timer);
  },[running,step]);

  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{
      if(event.key === "Escape") {
        if(saveOpen || confirmReset) {setSaveOpen(false);setConfirmReset(false);}
        else if(expanded) setMode("Play");
        else setSelectedField(null);
      }
    };
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[expanded,saveOpen,confirmReset]);

  if (!config || !hydrated || templateId!==template.id) return <PreviewSkeleton />;
  const portfolio = ["stock-portfolio","business-revenue"].includes(template.id);
  const base = portfolio ? {...config,tokens:Object.fromEntries(template.items.map(asset=>[asset.symbol,tokenValues(asset,config)]))} : config;
  const frame=mode==="Scenario" ? simulate(template.id,base,exercise,step,target) : null;
  const display=frame?.config ?? config;
  function saveConfiguration() {
    if (!config || !saveName.trim()) return;
    const now = new Date().toISOString();
    const saved: SavedConfiguration = { id: crypto.randomUUID(), name: saveName.trim(), templateId: template.id, templateVersion: template.version, config, createdAt: now, updatedAt: now };
    if(!localStudioStorage.saveNamed(saved)) return toast.error("Unable to save. Check browser storage or remove an older version.");
    setSaveOpen(false);
    toast.success("Simulation saved", { description: `“${saved.name}” is in My Simulations.` });
  }

  function chooseField(field: EditTarget) {
    setSelectedField(field);
    setMode('Edit');
  }

  const token = selectedField && typeof selectedField === "object" ? selectedField : null;
  const item = token && template.items.find(entry => entry.symbol === token.symbol);
  const dismissToken = () => setSelectedField(null);

  return <div className={s.studio} data-present={expanded}>
    {!expanded && <header className={s.toolbar}>
      <Link href="/collection" aria-label="Simulator Collection" title="Simulator Collection"><ArrowLeft/></Link>
      <div className={s.name}><AppIcon id={template.id}/><div>{template.name}<small>Simulator Studio</small></div></div>
      <nav aria-label="Simulation modes">
        {modes.map(([name,Icon])=><button key={name} aria-pressed={mode===name} onClick={()=>switchMode(name)}><Icon/>{name}</button>)}
      </nav>
      <div className={s.tools}>
        <button onClick={undo} disabled={!canUndo || !!frame} aria-label="Undo" title="Undo"><Undo2/></button>
        <button onClick={redo} disabled={!canRedo || !!frame} aria-label="Redo" title="Redo"><Redo2/></button>
        <button onClick={()=>setConfirmReset(true)} aria-label="Reset simulation" title="Reset simulation"><RotateCcw/></button>
        <button disabled={!!frame} onClick={()=>setSaveOpen(true)} className={s.save} aria-label="Save" title={frame?"Apply the scenario before saving":"Save simulation"}><Save/><span>Save</span></button>
      </div>
    </header>}
    <div className={s.status}>
      <strong>Simulation · Fictional data</strong>
      {expanded && <button onClick={()=>switchMode("Play")} aria-label="Exit presentation"><Minimize2/> Exit</button>}
      {editing && <button onClick={()=>setSelectedField("all")}>All fields</button>}
    </div>
    <div className={s.workspace}>
      <section data-session={template.id} aria-label={template.name} className={s.stage}>
        <IPhoneFrame editing={editing} light={display.theme==="light"}>
          <DashboardRenderer key={session+"-"+(frame?"exercise":"session")} template={template} config={display} scenario={!!frame} editMode={editing} onEditField={chooseField}
            saveChanges={patch=>localStudioStorage.saveDraft(template.id,{...config,...patch}) && update(patch)}/>
        </IPhoneFrame>
      </section>
      {frame && <ScenarioPanel id={template.id} base={base} exercise={exercise} step={step} target={target} running={running}
        onChoose={kind=>{setExercise(kind);setStep(0);setRunning(false);}}
        onTarget={setTarget} onStep={value=>{setStep(value);setRunning(false);}}
        onRun={()=>{if(step===12)setStep(0);setRunning(!running);}}
        apply={()=>{if(update(frame.config)){switchMode("Play");toast.success("Scenario applied. Undo to restore the previous values.");}
        else toast.error("These values exceed the simulation limits.");}}/>}
      <AnimatePresence>{editing && <motion.div
        className={`max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 ${!selectedField ? "max-lg:hidden" : ""}`}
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
            onClose={selectedField ? dismissToken : ()=>switchMode("Play")} onReset={() => setConfirmReset(true)} />
        )}
      </motion.div>}</AnimatePresence>
    </div>

    {confirmReset && <Modal title="Reset simulation?" description="Your current edits will be replaced. You can undo this change afterward." onClose={() => setConfirmReset(false)}><button onClick={() => setConfirmReset(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={() => { reset(template.defaultConfig); setSession(n=>n+1);switchMode("Play"); setConfirmReset(false); toast.success("Simulation reset"); }} className="rounded-xl bg-rose-500 py-2.5 text-sm font-medium">Reset simulation</button></Modal>}
    {saveOpen && <Modal title="Save simulation" description="Create a named local version you can return to later." onClose={() => setSaveOpen(false)}><div className="col-span-2"><label htmlFor="configuration-name" className="mb-2 block text-xs text-white/45">Simulation name</label><input id="configuration-name" autoFocus value={saveName} maxLength={60} onChange={(event) => setSaveName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveConfiguration()} className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm outline-none focus:border-violet-400" /></div><button onClick={() => setSaveOpen(false)} className="rounded-xl bg-white/5 py-2.5 text-sm">Cancel</button><button onClick={saveConfiguration} disabled={!saveName.trim()} className="rounded-xl bg-violet-500 py-2.5 text-sm font-medium disabled:opacity-40">Save simulation</button></Modal>}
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
