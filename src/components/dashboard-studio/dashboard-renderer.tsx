"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Bell, MoreHorizontal, Plus, Search, Sparkles, X } from "lucide-react";
import { motion } from "framer-motion";
import type { DashboardConfig, DashboardMetric, DashboardTemplate } from "@/templates/dashboard-studio/types";

export function formatDashboardValue(value: number, currency: DashboardConfig["currency"]) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: Math.abs(value) >= 1_000_000 ? "compact" : "standard",
    maximumFractionDigits: Math.abs(value) >= 10_000 ? 0 : 2,
  }).format(value);
}

function formatMetric(metric: DashboardMetric, value: number, currency: DashboardConfig["currency"]) {
  if (metric.format === "currency") return formatDashboardValue(value, currency);
  if (metric.format === "percent") return `${Math.abs(value).toFixed(1)}%`;
  return new Intl.NumberFormat("en-US", { notation: value > 100_000 ? "compact" : "standard", maximumFractionDigits: 0 }).format(Math.abs(value));
}

function DashboardChart({ config }: { config: DashboardConfig }) {
  const common = {
    data: config.chartData,
    margin: { top: 12, right: 4, bottom: 0, left: -28 },
  };
  const content = config.chartStyle === "bar" ? (
    <BarChart {...common}>
      <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .45, fontSize: 11 }} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .35, fontSize: 10 }} />
      <Tooltip contentStyle={{ background: "#11131a", border: "1px solid #ffffff1a", borderRadius: 12, fontSize: 12 }} />
      <Bar dataKey="value" fill={config.accentColor} radius={[6, 6, 0, 0]} />
    </BarChart>
  ) : config.chartStyle === "line" ? (
    <LineChart {...common}>
      <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .45, fontSize: 11 }} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .35, fontSize: 10 }} />
      <Tooltip contentStyle={{ background: "#11131a", border: "1px solid #ffffff1a", borderRadius: 12, fontSize: 12 }} />
      <Line dataKey="value" stroke={config.accentColor} strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
    </LineChart>
  ) : (
    <AreaChart {...common}>
      <defs><linearGradient id={`chart-${config.accentColor.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={config.accentColor} stopOpacity={.5} /><stop offset="1" stopColor={config.accentColor} stopOpacity={0} /></linearGradient></defs>
      <CartesianGrid stroke="currentColor" strokeOpacity={0.08} vertical={false} />
      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .45, fontSize: 11 }} />
      <YAxis axisLine={false} tickLine={false} tick={{ fill: "currentColor", opacity: .35, fontSize: 10 }} />
      <Tooltip contentStyle={{ background: "#11131a", border: "1px solid #ffffff1a", borderRadius: 12, fontSize: 12 }} />
      <Area type="monotone" dataKey="value" stroke={config.accentColor} strokeWidth={3} fill={`url(#chart-${config.accentColor.slice(1)})`} />
    </AreaChart>
  );
  return <ResponsiveContainer width="100%" height="100%">{content}</ResponsiveContainer>;
}

export function DashboardRenderer({ template, config }: { template: DashboardTemplate; config: DashboardConfig }) {
  const [active, setActive] = useState(template.navigation[0]);
  const [modal, setModal] = useState<string | null>(null);
  const isLight = config.theme === "light";
  const metrics = useMemo(() => template.metrics.map((metric) => ({ ...metric, value: config.primaryValue * metric.factor })), [config.primaryValue, template.metrics]);
  const surface = isLight ? "#ffffff" : "#11131a";
  const muted = isLight ? "#f3f4f6" : "#ffffff0a";

  return (
    <div
      className={`relative min-h-full overflow-hidden font-sans ${isLight ? "text-slate-950" : "text-white"}`}
      style={{ background: config.backgroundColor, colorScheme: isLight ? "light" : "dark" }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: `radial-gradient(circle at 80% -10%, ${config.accentColor}55, transparent 35%)` }} />
      <div className="relative flex min-h-[650px]">
        <aside className="hidden w-48 shrink-0 border-r border-current/10 p-5 md:block">
          <div className="mb-10 flex items-center gap-2 font-semibold"><span className="grid size-8 place-items-center rounded-xl" style={{ background: config.accentColor }}><Sparkles className="size-4" /></span>{template.appName}</div>
          <nav className="space-y-1">
            {template.navigation.map((item) => <button key={item} onClick={() => setActive(item)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-current/5" style={active === item ? { background: `${config.accentColor}22`, color: config.accentColor } : {}}><span className="size-1.5 rounded-full bg-current" />{item}</button>)}
          </nav>
          <div className="absolute bottom-5 left-5 rounded-lg border border-current/10 px-2.5 py-1.5 text-[9px] font-bold tracking-[.18em] opacity-60">SIMULATION ONLY</div>
        </aside>

        <main className={`min-w-0 flex-1 ${config.compact ? "p-3 md:p-4" : "p-4 md:p-7"}`}>
          <header className="mb-6 flex items-center justify-between">
            <div><p className="text-xs opacity-50">{active} / {config.dateRange}</p><h2 className="mt-1 text-xl font-semibold tracking-tight md:text-2xl">{config.dashboardTitle}</h2></div>
            <div className="flex items-center gap-2"><button aria-label="Search" onClick={() => setModal("Search demo data")} className="grid size-9 place-items-center rounded-xl bg-current/5"><Search className="size-4" /></button><button aria-label="Notifications" onClick={() => setModal("You’re all caught up") } className="grid size-9 place-items-center rounded-xl bg-current/5"><Bell className="size-4" /></button><button onClick={() => setModal("Demo profile") } className="grid size-9 place-items-center rounded-full text-xs font-bold text-white" style={{ background: config.accentColor }}>{config.profileName.split(" ").map((part) => part[0]).join("").slice(0, 2)}</button></div>
          </header>

          <section className="mb-4 overflow-hidden rounded-3xl border border-current/10 p-5 md:p-6" style={{ background: surface }}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><p className="text-xs opacity-50">{template.primaryLabel}</p><p className="mt-2 text-3xl font-semibold tracking-[-.04em] md:text-4xl">{template.category === "Social media" || template.category === "Creator analytics" ? new Intl.NumberFormat("en-US").format(config.primaryValue) : formatDashboardValue(config.primaryValue, config.currency)}</p><p className="mt-2 text-sm font-medium" style={{ color: config.growth >= 0 ? "#34d399" : "#fb7185" }}>{config.growth >= 0 ? "+" : ""}{config.growth.toFixed(2)}% <span className="font-normal opacity-60">in selected period</span></p></div>
              <button onClick={() => setModal("Quick action")} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white shadow-lg" style={{ background: config.accentColor }}><Plus className="size-4" /> Quick action</button>
            </div>
            <div className="mt-5 h-44 md:h-52"><DashboardChart config={config} /></div>
          </section>

          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {metrics.map((metric, index) => <motion.div key={metric.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .05 }} className="rounded-2xl border border-current/10 p-4" style={{ background: muted }}><p className="text-xs opacity-50">{metric.label}</p><p className="mt-2 text-lg font-semibold">{formatMetric(metric, metric.value, config.currency)}</p></motion.div>)}
          </section>

          <section className="mt-4 rounded-3xl border border-current/10 p-4 md:p-5" style={{ background: surface }}>
            <div className="mb-3 flex items-center justify-between"><div><p className="font-semibold">{active === template.navigation[0] ? "Performance details" : active}</p><p className="text-xs opacity-45">Fictional demonstration data</p></div><button onClick={() => setModal("Display options")} aria-label="More options"><MoreHorizontal className="size-5 opacity-50" /></button></div>
            <div className="divide-y divide-current/10">
              {template.items.map((item) => <button key={item.name} onClick={() => setModal(`${item.name} details`)} className="flex w-full items-center gap-3 py-3 text-left"><span className="grid size-9 place-items-center rounded-xl text-[10px] font-bold text-white" style={{ background: item.color }}>{item.symbol.slice(0, 3)}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{item.name}</span><span className="text-xs opacity-40">{item.symbol}</span></span><span className="text-right"><span className="block text-sm font-medium">{item.value > 1000 ? new Intl.NumberFormat("en-US", { notation: "compact" }).format(item.value) : item.value.toLocaleString()}</span><span className={`text-xs ${item.change >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{item.change >= 0 ? "+" : ""}{item.change}%</span></span></button>)}
            </div>
          </section>

          <nav className="sticky bottom-3 mt-4 flex items-center justify-around rounded-2xl border border-current/10 p-2 backdrop-blur-xl md:hidden" style={{ background: `${surface}ee` }}>
            {template.navigation.map((item) => <button key={item} onClick={() => setActive(item)} className="rounded-xl px-2 py-2 text-[10px] font-medium" style={active === item ? { background: `${config.accentColor}22`, color: config.accentColor } : { opacity: .55 }}>{item}</button>)}
          </nav>
          <div className="mt-5 text-center text-[9px] font-bold tracking-[.18em] opacity-50 md:hidden">SIMULATION ONLY · NO REAL FUNDS</div>
        </main>
      </div>

      {modal && <div className="absolute inset-0 z-20 grid place-items-center bg-black/60 p-5 backdrop-blur-sm" role="dialog" aria-modal="true"><motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#11131a] p-6 text-white shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-lg font-semibold">{modal}</p><p className="mt-1 text-sm text-white/50">This action is an interactive demonstration and does not affect real accounts or funds.</p></div><button onClick={() => setModal(null)} aria-label="Close modal"><X className="size-5" /></button></div><div className="mt-5 grid grid-cols-2 gap-2"><button onClick={() => setModal(null)} className="rounded-xl bg-white/5 px-4 py-2.5 text-sm">Cancel</button><button onClick={() => setModal(null)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-white" style={{ background: config.accentColor }}>Done</button></div></motion.div></div>}
    </div>
  );
}

export function DashboardThumbnail({ template }: { template: DashboardTemplate }) {
  const config = template.defaultConfig;
  return (
    <div className="relative h-full overflow-hidden p-4 text-white" style={{ background: config.backgroundColor }}>
      <div className="absolute inset-0 opacity-50" style={{ background: `radial-gradient(circle at 70% 0%, ${config.accentColor}66, transparent 45%)` }} />
      <div className="relative flex items-center justify-between"><div className="flex items-center gap-2 text-[10px] font-semibold"><span className="size-5 rounded-md" style={{ background: config.accentColor }} />{template.appName}</div><span className="rounded-full border border-white/10 px-2 py-1 text-[7px] tracking-wider text-white/50">SIMULATION</span></div>
      <div className="relative mt-5 grid grid-cols-[1.45fr_.8fr] gap-3">
        <div className="rounded-2xl border border-white/10 bg-white/[.05] p-3"><p className="text-[8px] text-white/45">{template.primaryLabel}</p><p className="mt-1 text-lg font-semibold">{formatDashboardValue(config.primaryValue, config.currency)}</p><div className="mt-4 flex h-14 items-end gap-1">{config.chartData.map((point) => <span key={point.label} className="flex-1 rounded-sm" style={{ height: `${20 + point.value}%`, maxHeight: "100%", background: `${config.accentColor}aa` }} />)}</div></div>
        <div className="space-y-2">{template.metrics.slice(0, 3).map((metric, i) => <div key={metric.label} className="rounded-xl border border-white/10 bg-white/[.04] p-2"><p className="text-[6px] text-white/35">{metric.label}</p><p className="mt-1 text-[9px] font-semibold">{i === 0 ? `+${config.growth}%` : `${Math.round(config.secondaryValue / (i + 1)).toLocaleString()}`}</p></div>)}</div>
      </div>
    </div>
  );
}
