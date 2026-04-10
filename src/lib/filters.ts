import type { FilterState } from "@/stores/filter-store";
import type { TradeFilters } from "@/db/queries/trades";

/**
 * Convert Zustand FilterState to URLSearchParams for URL sync.
 */
export function filtersToSearchParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.dateRange.from) params.set("dateFrom", filters.dateRange.from);
  if (filters.dateRange.to) params.set("dateTo", filters.dateRange.to);
  if (filters.accountId) params.set("accountId", filters.accountId);
  if (filters.symbol) params.set("symbol", filters.symbol);
  if (filters.assetType) params.set("assetType", filters.assetType);
  if (filters.side) params.set("side", filters.side);
  if (filters.status) params.set("status", filters.status);
  if (filters.tagIds.length > 0) params.set("tagIds", filters.tagIds.join(","));
  if (filters.playbookId) params.set("playbookId", filters.playbookId);
  if (filters.result) params.set("result", filters.result);

  return params;
}

/**
 * Parse URLSearchParams back into a partial FilterState.
 */
export function searchParamsToFilters(
  params: URLSearchParams
): Partial<FilterState> {
  const partial: Partial<FilterState> = {};

  const dateFrom = params.get("dateFrom");
  const dateTo = params.get("dateTo");
  if (dateFrom || dateTo) {
    partial.dateRange = { from: dateFrom, to: dateTo };
  }

  const accountId = params.get("accountId");
  if (accountId) partial.accountId = accountId;

  const symbol = params.get("symbol");
  if (symbol) partial.symbol = symbol;

  const assetType = params.get("assetType");
  if (assetType) partial.assetType = assetType;

  const side = params.get("side");
  if (side) partial.side = side;

  const status = params.get("status");
  if (status) partial.status = status;

  const tagIds = params.get("tagIds");
  if (tagIds) partial.tagIds = tagIds.split(",").filter(Boolean);

  const playbookId = params.get("playbookId");
  if (playbookId) partial.playbookId = playbookId;

  const result = params.get("result");
  if (result === "win" || result === "loss") partial.result = result;

  return partial;
}

/**
 * Convert Zustand FilterState to the TradeFilters shape used by DB queries.
 */
export function filtersToQueryParams(filters: FilterState): TradeFilters {
  const query: TradeFilters = {};

  if (filters.dateRange.from) query.dateFrom = filters.dateRange.from;
  if (filters.dateRange.to) query.dateTo = filters.dateRange.to;
  if (filters.symbol) query.symbol = filters.symbol;
  if (filters.side === "long" || filters.side === "short")
    query.side = filters.side;
  if (
    filters.status === "open" ||
    filters.status === "closed" ||
    filters.status === "partial"
  )
    query.status = filters.status;
  if (filters.assetType) query.assetType = filters.assetType;
  if (filters.result) query.result = filters.result;

  return query;
}
