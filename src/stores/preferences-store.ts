"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ViewMode } from "@/lib/formatters";

interface PreferencesStore {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set) => ({
      viewMode: "dollars",
      setViewMode: (mode) => set({ viewMode: mode }),
    }),
    { name: "robinhood-preferences" }
  )
);
