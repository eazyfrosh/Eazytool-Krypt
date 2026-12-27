import type { SprigEntry } from "@/schemas/dashboard-studio";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";

export function recordSprigEntry(config: DashboardConfig, entry: SprigEntry) {
  const cents = Math.round(config.primaryValue * 100);
  const delta = entry.status === "Completed" ? Math.round(entry.value * 100) : 0;
  const after = cents + delta;
  const reload = config.sprigReload && delta < 0 && cents >= 5000 && after < 5000;
  const automatic: SprigEntry[] = reload ? [{
    name:"Automatic top-up", value:100, currency:entry.currency, timestamp:entry.timestamp,
    status:"Completed", note:"Demo debit •• 9564"
  }] : [];
  return {
    primaryValue: delta ? (after + (reload ? 10000 : 0)) / 100 : config.primaryValue,
    sprigHistory: [...automatic, entry, ...(config.sprigHistory ?? [])],
  };
}
