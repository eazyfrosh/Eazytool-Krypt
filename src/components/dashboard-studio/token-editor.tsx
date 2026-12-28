"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { tokenValuesSchema } from "@/schemas/dashboard-studio";
import { editToken, tokenValues } from "@/templates/dashboard-studio/portfolio";
import type { DashboardConfig, DashboardItem, TokenTarget, TokenValues } from "@/templates/dashboard-studio/types";

const labels = {
  units: "Quantity", balance: "Balance", price: "Unit price", change: "Change %", delta: "Gain / loss",
};

type Props = {
  target: TokenTarget;
  item: DashboardItem;
  config: DashboardConfig;
  onSelect: (target: TokenTarget) => void;
  onApply: (tokens: Record<string, TokenValues>) => void;
  onClose: () => void;
};

export function TokenEditor({ target, item, config, onSelect, onApply, onClose }: Props) {
  const { symbol, field } = target;
  const current = tokenValues(item, config);
  const initial = field === "balance" ? current.units * current.price : current[field];
  const [raw, setRaw] = useState(() => field === "balance" ? String(Number(initial.toPrecision(15))) : String(initial));
  const signed = field === "change" || field === "delta";
  const suffix = field === "units" ? symbol : field === "change" ? "%" : config.currency;
  const normalized = raw.trim().replace(",", ".");
  const value = Number(normalized);
  const parsed = tokenValuesSchema.safeParse(editToken(current, field, value));
  const valid = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized) && parsed.success;
  const error = field === "price" ? "Enter a positive price between 0.000000000001 and 1 trillion."
    : field === "change" ? "Enter a percentage from −100 to 1,000,000,000."
    : signed ? "Enter a valid gain or loss." : "Enter a non-negative amount within range.";

  return <form aria-label={"Edit " + item.name} onSubmit={e => {
    e.preventDefault();
    if (valid && parsed.success) onApply({ ...config.tokens, [symbol]: parsed.data });
  }} className="fixed inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#101118] p-4 text-white shadow-2xl lg:sticky lg:top-16 lg:bottom-auto lg:w-[22rem] lg:rounded-none">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="font-semibold">{item.name} <span className="text-white/50">· {symbol}</span></h2>
      <button type="button" aria-label="Cancel token edit" className="grid size-9 place-items-center" onClick={onClose}><X size={18}/></button>
    </div>
    <div className="mb-4 flex flex-wrap gap-1.5">
      {(Object.keys(labels) as TokenTarget["field"][]).filter(key => item.holding === undefined || key !== "delta").map(key =>
        <button type="button" key={key} aria-pressed={field === key} onClick={() => onSelect({ symbol, field: key })}
          className="rounded-full bg-white/5 px-3 py-2 aria-pressed:bg-violet-400 aria-pressed:text-black">
          <span className="text-xs font-medium">{labels[key]}</span>
        </button>)}
    </div>
    <label className="mb-1 block text-sm text-white/75" htmlFor="token-value">{symbol} {labels[field]}</label>
    <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-black/20 px-3 focus-within:border-violet-400">
      {signed && <button type="button" aria-label="Toggle sign" className="size-9 shrink-0 rounded-lg bg-white/10"
        onClick={() => setRaw(raw.startsWith("-") ? raw.slice(1) : "-" + raw)}>±</button>}
      <input id="token-value" autoFocus inputMode="decimal" autoComplete="off" value={raw} aria-invalid={!valid}
        className="h-12 min-w-0 flex-1 bg-transparent focus-visible:outline-none!" onFocus={event => event.target.select()}
        onChange={event => setRaw(event.target.value)} />
      <span className="text-sm text-white/55">{suffix}</span>
    </div>
    {!valid ? <p role="alert" className="mt-2 text-xs text-rose-300">{error}</p> :
      <p className="mt-2 text-xs text-white/60">{field === "balance" ? "Adjusts the quantity at the current unit price."
        : field === "units" || field === "price" ? "The holding balance updates automatically."
        : "Gain / loss and market change are independent practice values."}</p>}
    <button type="submit" disabled={!valid} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-400 text-black disabled:opacity-40">
      <Check size={17}/>Apply
    </button>
  </form>;
}
