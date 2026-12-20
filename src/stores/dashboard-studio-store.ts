"use client";

import { create } from "zustand";
import { dashboardConfigSchema } from "@/schemas/dashboard-studio";
import { localStudioStorage } from "@/services/dashboard-studio/storage";
import type { DashboardConfig } from "@/templates/dashboard-studio/types";

type StudioState = {
  templateId: string | null;
  config: DashboardConfig | null;
  past: DashboardConfig[];
  future: DashboardConfig[];
  hydrated: boolean;
  initialize: (templateId: string, fallback: DashboardConfig) => void;
  update: (patch: Partial<DashboardConfig>) => boolean;
  undo: () => void;
  redo: () => void;
  reset: (fallback: DashboardConfig) => void;
};

const clone = (config: DashboardConfig): DashboardConfig => structuredClone(config);

export const useDashboardStudioStore = create<StudioState>((set, get) => ({
  templateId: null,
  config: null,
  past: [],
  future: [],
  hydrated: false,
  initialize(templateId, fallback) {
    if (get().templateId === templateId && get().hydrated) return;
    const saved = localStudioStorage.loadDraft(templateId);
    set({ templateId, config: clone(saved ?? fallback), past: [], future: [], hydrated: true });
    localStudioStorage.addRecent(templateId);
  },
  update(patch) {
    const current = get().config;
    if (!current) return false;
    const parsed = dashboardConfigSchema.safeParse({ ...current, ...patch });
    if (!parsed.success) return false;
    set((state) => ({
      config: parsed.data,
      past: [...state.past.slice(-39), clone(current)],
      future: [],
    }));
    return true;
  },
  undo() {
    const { config, past, future } = get();
    const previous = past.at(-1);
    if (!config || !previous) return;
    set({ config: clone(previous), past: past.slice(0, -1), future: [clone(config), ...future].slice(0, 40) });
  },
  redo() {
    const { config, past, future } = get();
    const next = future[0];
    if (!config || !next) return;
    set({ config: clone(next), past: [...past, clone(config)].slice(-40), future: future.slice(1) });
  },
  reset(fallback) {
    const current = get().config;
    set((state) => ({ config: clone(fallback), past: current ? [...state.past, clone(current)].slice(-40) : state.past, future: [] }));
  },
}));
