import { dashboardConfigSchema, savedConfigurationsSchema } from "@/schemas/dashboard-studio";
import type { DashboardConfig, SavedConfiguration } from "@/templates/dashboard-studio/types";

const PREFIX = "eazytool.dashboard-studio.v7";

export interface StudioStorageAdapter {
  loadDraft(templateId: string): DashboardConfig | null;
  saveDraft(templateId: string, config: DashboardConfig): void;
  listSaved(): SavedConfiguration[];
  saveNamed(configuration: SavedConfiguration): void;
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
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${PREFIX}.${key}`, JSON.stringify(value));
  } catch {
    // Private browsing and storage quotas should never make the studio unusable.
  }
}

export const localStudioStorage: StudioStorageAdapter = {
  loadDraft(templateId) {
    const result = dashboardConfigSchema.safeParse(read(`draft.${templateId}`));
    return result.success ? result.data : null;
  },
  saveDraft(templateId, config) {
    const result = dashboardConfigSchema.safeParse(config);
    if (result.success) write(`draft.${templateId}`, result.data);
  },
  listSaved() {
    const result = savedConfigurationsSchema.safeParse(read("saved"));
    return result.success ? result.data.items : [];
  },
  saveNamed(configuration) {
    const current = this.listSaved();
    const next = [configuration, ...current.filter((item) => item.id !== configuration.id)];
    write("saved", { version: 1, items: next });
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
