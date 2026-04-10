"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface FilterState {
  dateRange: { from: string | null; to: string | null };
  accountId: string | null;
  symbol: string | null;
  assetType: string | null;
  side: string | null;
  status: string | null;
  tagIds: string[];
  playbookId: string | null;
  result: "win" | "loss" | null;
}

interface FilterStore extends FilterState {
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
  hasActiveFilters: () => boolean;
}

const defaultFilters: FilterState = {
  dateRange: { from: null, to: null },
  accountId: null,
  symbol: null,
  assetType: null,
  side: null,
  status: null,
  tagIds: [],
  playbookId: null,
  result: null,
};

export const useFilterStore = create<FilterStore>()(
  persist(
    (set, get) => ({
      ...defaultFilters,
      setFilter: (key, value) => set({ [key]: value }),
      resetFilters: () => set(defaultFilters),
      hasActiveFilters: () => {
        const state = get();
        return (
          state.dateRange.from !== null ||
          state.accountId !== null ||
          state.symbol !== null ||
          state.assetType !== null ||
          state.side !== null ||
          state.status !== null ||
          state.tagIds.length > 0 ||
          state.playbookId !== null ||
          state.result !== null
        );
      },
    }),
    { name: "robinhood-filters" }
  )
);
