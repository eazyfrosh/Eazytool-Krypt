import { dashboardConfigSchema, savedConfigurationsSchema } from "@/schemas/dashboard-studio";
import type { DashboardConfig, SavedConfiguration } from "@/templates/dashboard-studio/types";

const PREFIX = "eazytool.dashboard-studio.v7";

export interface StudioStorageAdapter {
  loadDraft(templateId: string): DashboardConfig | null;
  saveDraft(templateId: string, config: DashboardConfig): boolean;
  listSaved(): SavedConfiguration[];
  saveNamed(configuration: SavedConfiguration): boolean;
  removeSaved(id: string): void;
  getFavorites(): string[];
  setFavorites(ids: string[]): void;
  getRecent(): string[];
  addRecent(templateId: string): void;
}

function read(key: string): unknown {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(`${PREFIX}.${key}`);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(`${PREFIX}.${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const simulatorActivityStorage = {
  read: (key: string) => read(`activity.v1.${key}`),
  write: (key: string, value: unknown) => write(`activity.v1.${key}`, value),
};

export const localStudioStorage: StudioStorageAdapter = {
  loadDraft(templateId) {
    const result = dashboardConfigSchema.safeParse(read(`draft.${templateId}`));
    if (!result.success) return null;
    const draft = result.data;
    if (templateId === "ecommerce" && draft.dailyCash === undefined) {
      if (draft.dashboardTitle === "Store performance" && draft.primaryValue === 168420 &&
        draft.secondaryValue === 71420 && draft.growth === 21.4 && draft.profileName === "Alex Morgan" &&
        draft.currency === "USD" && draft.accentColor === "#fb7185" && draft.backgroundColor === "#140a0e" &&
        draft.chartData.map(point => point.value).join() === "28,42,37,51,48,63,68,79") return null;
      return { ...draft, theme: "light", backgroundColor: "#f2f2f7", dailyCash: 48.2, creditLimit: 6000 };
    }
    if (templateId === "business-revenue" && (draft.theme === "dark" || draft.dashboardTitle === "Revenue command center")) {
      const original = draft.dashboardTitle === "Revenue command center" && draft.primaryValue === 284680 &&
        draft.secondaryValue === 14820 && draft.growth === 18.6 && draft.profileName === "Alex Morgan" &&
        !draft.tokens && draft.currency === "USD" && draft.accentColor === "#a78bfa" && ["#0c0914","#f4f6f8"].includes(draft.backgroundColor) &&
        draft.chartData.map(point => point.value).join() === "24,31,36,44,42,53,61,72";
      if (original) return null;
      if (draft.theme === "dark") return { ...draft, theme: "light", backgroundColor: "#ffffff" };
    }
    // Opening a template auto-saves it. Replace only untouched v1 portfolio previews.
    if (templateId === "stock-portfolio" && !draft.tokens && draft.dashboardTitle === "Investment overview" &&
      draft.primaryValue === 84320.18 && draft.secondaryValue === 15280.40 && draft.growth === 11.28 &&
      draft.profileName === "Alex Morgan" && draft.currency === "USD" && draft.theme === "dark" &&
      draft.accentColor === "#60a5fa" && draft.backgroundColor === "#080d17" &&
      draft.dateRange === "30D" && draft.chartStyle === "area" && !draft.compact) return null;
    return draft;
  },
  saveDraft(templateId, config) {
    const result = dashboardConfigSchema.safeParse(config);
    return result.success && write(`draft.${templateId}`, result.data);
  },
  listSaved() {
    const result = savedConfigurationsSchema.safeParse(read("saved"));
    return result.success ? result.data.items : [];
  },
  saveNamed(configuration) {
    const current = this.listSaved();
    const next = [configuration, ...current.filter((item) => item.id !== configuration.id)];
    const parsed = savedConfigurationsSchema.safeParse({version:1,items:next});
    return parsed.success && write("saved", parsed.data);
  },
  removeSaved(id) {
    write("saved", { version: 1, items: this.listSaved().filter((item) => item.id !== id) });
  },
  getFavorites() {
    const value = read("favorites");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  },
  setFavorites(ids) {
    write("favorites", ids);
  },
  getRecent() {
    const value = read("recent");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  },
  addRecent(templateId) {
    write("recent", [templateId, ...this.getRecent().filter((id) => id !== templateId)].slice(0, 8));
  },
};

// Firebase/Firestore can implement this interface during EazyTool integration.
export type CloudStudioStorageAdapter = StudioStorageAdapter;
