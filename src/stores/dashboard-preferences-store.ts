"use client";

import { create } from "zustand";
import { localStudioStorage } from "@/services/dashboard-studio/storage";

type PreferencesState = {
  favorites: string[];
  hydrated: boolean;
  hydrate: () => void;
  toggleFavorite: (id: string) => void;
};

export const useDashboardPreferences = create<PreferencesState>((set, get) => ({
  favorites: [],
  hydrated: false,
  hydrate() {
    if (!get().hydrated) set({ favorites: localStudioStorage.getFavorites(), hydrated: true });
  },
  toggleFavorite(id) {
    const current = get().favorites;
    const favorites = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
    localStudioStorage.setFavorites(favorites);
    set({ favorites });
  },
}));
