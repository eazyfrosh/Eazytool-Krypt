import type { SprigEntry } from "@/schemas/dashboard-studio";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";

export function recordSprigEntry(config: DashboardConfig, entry: SprigEntry) {
  const cents = Math.round(config.primaryValue * 100);
  const delta = entry.status === "Completed" ? Math.round(entry.value * 100) : 0;
  return {
    primaryValue: delta ? (cents + delta) / 100 : config.primaryValue,
    sprigHistory: [entry, ...(config.sprigHistory ?? [])],
  };
}
