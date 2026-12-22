"use client";

import { Check, RotateCcw, X } from "lucide-react";
import type { DashboardConfig, DashboardTemplate, EditableField, EditTarget } from "@/templates/dashboard-studio/types";

type EditorPanelProps = {
  template: DashboardTemplate;
  config: DashboardConfig;
  selectedField: EditableField["key"] | null;
  onSelectField: (field: EditTarget | null) => void;
  onChange: (patch: Partial<DashboardConfig>) => void;
  onClose: () => void;
  onReset: () => void;
};

export function EditorPanel({ template, config, selectedField, onSelectField, onChange, onClose, onReset }: EditorPanelProps) {
  const selectedControl = selectedField ? template.editableFields.find((field) => field.key === selectedField) : null;
  return (
    <aside className="fixed inset-x-0 bottom-0 z-40 max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-white/10 bg-[#101118] text-white shadow-2xl lg:static lg:max-h-none lg:w-[22rem] lg:shrink-0 lg:rounded-none lg:border-l lg:border-t-0">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#101118]/95 px-5 py-4 backdrop-blur"><div><p className="text-sm font-semibold">Tap & edit</p><p className="text-[11px] text-white/40">Tap an outlined preview item</p></div><button onClick={onClose} aria-label="Close editor" className="grid size-8 place-items-center rounded-full bg-white/5"><X className="size-4" /></button></div>
      <div className="space-y-5 p-5">
        <div className="rounded-2xl border border-violet-400/15 bg-violet-500/[.07] p-3 text-xs leading-relaxed text-violet-100/60"><span className="font-semibold text-violet-200">{selectedControl ? `Editing ${selectedControl.label}.` : "Choose an item."}</span> Changes appear instantly. The simulation label is protected.</div>
        {selectedControl ? <><FieldControl field={selectedControl} config={config} onChange={onChange} /><button onClick={() => onSelectField(null)} className="w-full rounded-xl bg-white/5 py-2.5 text-xs text-white/55">Show all fields</button></> : <div className="grid grid-cols-2 gap-2">{template.editableFields.map((field) => <button key={field.key} onClick={() => onSelectField(field.key)} className="rounded-xl border border-white/10 bg-white/[.03] p-3 text-left text-xs text-white/65 transition hover:border-violet-400/50 hover:text-white">{field.label}</button>)}</div>}
        {!selectedControl && ["stock-portfolio", "business-revenue"].includes(template.id) && <section>
          <h3 className="mb-2 text-sm text-white/70">Token values</h3>
          <div className="grid grid-cols-3 gap-2">
            {template.items.map(({ symbol }) => <button key={symbol}
              onClick={() => onSelectField({ symbol, field: "units" })}
              className="rounded-xl border border-violet-400/25 bg-violet-400/10 py-2 text-violet-200">{symbol}</button>)}
          </div>
        </section>}
        <button onClick={onReset} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-3 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"><RotateCcw className="size-4" />Restore defaults</button>
      </div>
    </aside>
  );
}

function FieldControl({ field, config, onChange }: { field: EditableField; config: DashboardConfig; onChange: (patch: Partial<DashboardConfig>) => void }) {
  const value = config[field.key];
  const setValue = (next: string | number | boolean) => onChange({ [field.key]: next } as Partial<DashboardConfig>);
  return <div><label htmlFor={`field-${field.key}`} className="mb-2 flex items-center justify-between text-xs font-medium text-white/55"><span>{field.label}</span>{field.type === "range" && <span className="text-white">{Number(value).toFixed(1)}%</span>}</label>
    {field.type === "select" ? <select id={`field-${field.key}`} value={String(value)} onChange={(event) => setValue(event.target.value)} className="h-11 w-full rounded-xl border border-white/10 bg-white/[.04] px-3 text-sm outline-none focus:border-violet-400">{field.options?.map((option) => <option key={option.value} value={option.value} className="bg-[#101118]">{option.label}</option>)}</select>
    : field.type === "color" ? <div className="flex h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[.04] px-2"><input id={`field-${field.key}`} type="color" value={String(value)} onChange={(event) => setValue(event.target.value)} className="size-8 cursor-pointer rounded-lg border-0 bg-transparent" /><span className="font-mono text-xs text-white/50">{String(value).toUpperCase()}</span></div>
    : field.type === "toggle" ? <button id={`field-${field.key}`} role="switch" aria-checked={Boolean(value)} onClick={() => setValue(!value)} className={`flex h-8 w-14 items-center rounded-full p-1 transition ${value ? "bg-violet-500" : "bg-white/10"}`}><span className={`grid size-6 place-items-center rounded-full bg-white text-black transition ${value ? "translate-x-6" : ""}`}>{value && <Check className="size-3" />}</span></button>
    : field.type === "range" ? <input id={`field-${field.key}`} type="range" min={field.min} max={field.max} step={field.step} value={Number(value)} onChange={(event) => setValue(Number(event.target.value))} className="w-full accent-violet-500" />
    : <input id={`field-${field.key}`} type={field.type} min={field.min} max={field.max} value={String(value)} onChange={(event) => setValue(field.type === "number" ? Number(event.target.value) : event.target.value)} className="h-11 w-full rounded-xl border border-white/10 bg-white/[.04] px-3 text-sm outline-none transition focus:border-violet-400" />}
  </div>;
}
