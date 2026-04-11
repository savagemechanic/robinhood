import { describe, it, expect } from "vitest";
import {
  filtersToSearchParams,
  searchParamsToFilters,
  filtersToQueryParams,
} from "../filters";
import type { FilterState } from "@/stores/filter-store";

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

function withFilters(overrides: Partial<FilterState>): FilterState {
  return { ...defaultFilters, ...overrides };
}

describe("filtersToSearchParams", () => {
  it("default/empty filters produce empty URLSearchParams", () => {
    const params = filtersToSearchParams(defaultFilters);
    expect(params.toString()).toBe("");
  });

  it("dateRange.from adds dateFrom param", () => {
    const params = filtersToSearchParams(
      withFilters({ dateRange: { from: "2024-01-01", to: null } })
    );
    expect(params.get("dateFrom")).toBe("2024-01-01");
    expect(params.has("dateTo")).toBe(false);
  });

  it("dateRange.to adds dateTo param", () => {
    const params = filtersToSearchParams(
      withFilters({ dateRange: { from: null, to: "2024-12-31" } })
    );
    expect(params.get("dateTo")).toBe("2024-12-31");
    expect(params.has("dateFrom")).toBe(false);
  });

  it("symbol adds symbol param", () => {
    const params = filtersToSearchParams(withFilters({ symbol: "AAPL" }));
    expect(params.get("symbol")).toBe("AAPL");
  });

  it("side adds side param", () => {
    const params = filtersToSearchParams(withFilters({ side: "long" }));
    expect(params.get("side")).toBe("long");
  });

  it("tagIds array joined with commas", () => {
    const params = filtersToSearchParams(
      withFilters({ tagIds: ["tag1", "tag2", "tag3"] })
    );
    expect(params.get("tagIds")).toBe("tag1,tag2,tag3");
  });

  it("empty tagIds omitted", () => {
    const params = filtersToSearchParams(withFilters({ tagIds: [] }));
    expect(params.has("tagIds")).toBe(false);
  });

  it('result "win" adds result param', () => {
    const params = filtersToSearchParams(withFilters({ result: "win" }));
    expect(params.get("result")).toBe("win");
  });

  it("all fields set simultaneously", () => {
    const params = filtersToSearchParams({
      dateRange: { from: "2024-01-01", to: "2024-12-31" },
      accountId: "acc-1",
      symbol: "TSLA",
      assetType: "stock",
      side: "short",
      status: "closed",
      tagIds: ["a", "b"],
      playbookId: "pb-1",
      result: "loss",
    });
    expect(params.get("dateFrom")).toBe("2024-01-01");
    expect(params.get("dateTo")).toBe("2024-12-31");
    expect(params.get("accountId")).toBe("acc-1");
    expect(params.get("symbol")).toBe("TSLA");
    expect(params.get("assetType")).toBe("stock");
    expect(params.get("side")).toBe("short");
    expect(params.get("status")).toBe("closed");
    expect(params.get("tagIds")).toBe("a,b");
    expect(params.get("playbookId")).toBe("pb-1");
    expect(params.get("result")).toBe("loss");
  });

  it("null values omitted", () => {
    const params = filtersToSearchParams(
      withFilters({ symbol: null, accountId: null })
    );
    expect(params.has("symbol")).toBe(false);
    expect(params.has("accountId")).toBe(false);
  });
});

describe("searchParamsToFilters", () => {
  it("empty params returns empty partial object", () => {
    const result = searchParamsToFilters(new URLSearchParams());
    expect(result).toEqual({});
  });

  it("dateFrom parsed into dateRange.from", () => {
    const result = searchParamsToFilters(
      new URLSearchParams("dateFrom=2024-01-01")
    );
    expect(result.dateRange?.from).toBe("2024-01-01");
  });

  it("dateTo parsed into dateRange.to", () => {
    const result = searchParamsToFilters(
      new URLSearchParams("dateTo=2024-12-31")
    );
    expect(result.dateRange?.to).toBe("2024-12-31");
  });

  it("tagIds split by comma", () => {
    const result = searchParamsToFilters(
      new URLSearchParams("tagIds=a,b,c")
    );
    expect(result.tagIds).toEqual(["a", "b", "c"]);
  });

  it("empty tagIds string omitted from result", () => {
    const result = searchParamsToFilters(new URLSearchParams("tagIds="));
    expect(result.tagIds).toBeUndefined();
  });

  it('result "win" accepted', () => {
    const result = searchParamsToFilters(new URLSearchParams("result=win"));
    expect(result.result).toBe("win");
  });

  it('result "loss" accepted', () => {
    const result = searchParamsToFilters(new URLSearchParams("result=loss"));
    expect(result.result).toBe("loss");
  });

  it('result "other" ignored', () => {
    const result = searchParamsToFilters(
      new URLSearchParams("result=other")
    );
    expect(result.result).toBeUndefined();
  });

  it("all fields parsed simultaneously", () => {
    const params = new URLSearchParams({
      dateFrom: "2024-01-01",
      dateTo: "2024-12-31",
      accountId: "acc-1",
      symbol: "TSLA",
      assetType: "stock",
      side: "short",
      status: "closed",
      tagIds: "a,b",
      playbookId: "pb-1",
      result: "win",
    });
    const result = searchParamsToFilters(params);
    expect(result.dateRange).toEqual({ from: "2024-01-01", to: "2024-12-31" });
    expect(result.accountId).toBe("acc-1");
    expect(result.symbol).toBe("TSLA");
    expect(result.assetType).toBe("stock");
    expect(result.side).toBe("short");
    expect(result.status).toBe("closed");
    expect(result.tagIds).toEqual(["a", "b"]);
    expect(result.playbookId).toBe("pb-1");
    expect(result.result).toBe("win");
  });

  it("round-trip: filtersToSearchParams -> searchParamsToFilters preserves values", () => {
    const original: FilterState = {
      dateRange: { from: "2024-03-01", to: "2024-03-31" },
      accountId: "acc-42",
      symbol: "SPY",
      assetType: "option",
      side: "long",
      status: "open",
      tagIds: ["x", "y"],
      playbookId: "pb-99",
      result: "win",
    };
    const params = filtersToSearchParams(original);
    const roundTripped = searchParamsToFilters(params);

    expect(roundTripped.dateRange).toEqual(original.dateRange);
    expect(roundTripped.accountId).toBe(original.accountId);
    expect(roundTripped.symbol).toBe(original.symbol);
    expect(roundTripped.assetType).toBe(original.assetType);
    expect(roundTripped.side).toBe(original.side);
    expect(roundTripped.status).toBe(original.status);
    expect(roundTripped.tagIds).toEqual(original.tagIds);
    expect(roundTripped.playbookId).toBe(original.playbookId);
    expect(roundTripped.result).toBe(original.result);
  });
});

describe("filtersToQueryParams", () => {
  it("default filters returns empty TradeFilters", () => {
    const result = filtersToQueryParams(defaultFilters);
    expect(result).toEqual({});
  });

  it("dateRange maps to dateFrom/dateTo", () => {
    const result = filtersToQueryParams(
      withFilters({ dateRange: { from: "2024-01-01", to: "2024-12-31" } })
    );
    expect(result.dateFrom).toBe("2024-01-01");
    expect(result.dateTo).toBe("2024-12-31");
  });

  it("symbol maps through", () => {
    const result = filtersToQueryParams(withFilters({ symbol: "AAPL" }));
    expect(result.symbol).toBe("AAPL");
  });

  it('side "long" accepted', () => {
    const result = filtersToQueryParams(withFilters({ side: "long" }));
    expect(result.side).toBe("long");
  });

  it('side "short" accepted', () => {
    const result = filtersToQueryParams(withFilters({ side: "short" }));
    expect(result.side).toBe("short");
  });

  it('side "other_string" excluded', () => {
    const result = filtersToQueryParams(withFilters({ side: "butterfly" }));
    expect(result.side).toBeUndefined();
  });

  it('status "open" accepted', () => {
    const result = filtersToQueryParams(withFilters({ status: "open" }));
    expect(result.status).toBe("open");
  });

  it('status "closed" accepted', () => {
    const result = filtersToQueryParams(withFilters({ status: "closed" }));
    expect(result.status).toBe("closed");
  });

  it('status "partial" accepted', () => {
    const result = filtersToQueryParams(withFilters({ status: "partial" }));
    expect(result.status).toBe("partial");
  });

  it('status "other_string" excluded', () => {
    const result = filtersToQueryParams(
      withFilters({ status: "pending" })
    );
    expect(result.status).toBeUndefined();
  });

  it("result maps through", () => {
    const result = filtersToQueryParams(withFilters({ result: "win" }));
    expect(result.result).toBe("win");
  });

  it("assetType maps through", () => {
    const result = filtersToQueryParams(withFilters({ assetType: "futures" }));
    expect(result.assetType).toBe("futures");
  });
});
