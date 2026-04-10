"use client";

import { useMemo } from "react";
import { useFilterStore } from "@/stores/filter-store";
import { filtersToSearchParams, filtersToQueryParams } from "@/lib/filters";

export function useFilters() {
  const filters = useFilterStore();

  const searchParams = useMemo(
    () => filtersToSearchParams(filters),
    [
      filters.dateRange.from,
      filters.dateRange.to,
      filters.accountId,
      filters.symbol,
      filters.assetType,
      filters.side,
      filters.status,
      filters.tagIds,
      filters.playbookId,
      filters.result,
    ]
  );

  const queryParams = useMemo(
    () => filtersToQueryParams(filters),
    [
      filters.dateRange.from,
      filters.dateRange.to,
      filters.symbol,
      filters.side,
      filters.status,
      filters.assetType,
      filters.result,
    ]
  );

  return {
    filters,
    searchParams,
    queryParams,
    hasActiveFilters: filters.hasActiveFilters(),
  };
}
