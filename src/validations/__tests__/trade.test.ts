import { describe, it, expect } from "vitest";
import { createTradeSchema } from "@/validations/trade";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Minimal valid input for a closed long trade with exit */
function longTrade(overrides: Record<string, unknown> = {}) {
  return {
    symbol: "AAPL",
    side: "long" as const,
    entryPrice: "150",
    exitPrice: "155",
    quantity: "100",
    entryDate: "2024-03-15T09:30:00Z",
    exitDate: "2024-03-15T10:30:00Z",
    fees: "1",
    stopLoss: "145",
    ...overrides,
  };
}

/** Minimal valid input for a closed short trade with exit */
function shortTrade(overrides: Record<string, unknown> = {}) {
  return {
    symbol: "TSLA",
    side: "short" as const,
    entryPrice: "200",
    exitPrice: "195",
    quantity: "50",
    entryDate: "2024-03-15T09:30:00Z",
    exitDate: "2024-03-15T10:30:00Z",
    fees: "1",
    stopLoss: "205",
    ...overrides,
  };
}

// ===========================================================================
// P&L Calculation
// ===========================================================================

describe("P&L Calculation", () => {
  it("computes pnl and netPnl for a long winning trade", () => {
    const result = createTradeSchema.parse(longTrade());
    // (155-150)*100 = 500, 500-1 = 499
    expect(result.pnl).toBe("500.00");
    expect(result.netPnl).toBe("499.00");
  });

  it("computes pnl and netPnl for a long losing trade", () => {
    const result = createTradeSchema.parse(longTrade({ exitPrice: "145" }));
    // (145-150)*100 = -500, -500-1 = -501
    expect(result.pnl).toBe("-500.00");
    expect(result.netPnl).toBe("-501.00");
  });

  it("computes pnl and netPnl for a short winning trade", () => {
    const result = createTradeSchema.parse(shortTrade());
    // (200-195)*50 = 250, 250-1 = 249
    expect(result.pnl).toBe("250.00");
    expect(result.netPnl).toBe("249.00");
  });

  it("computes pnl and netPnl for a short losing trade", () => {
    const result = createTradeSchema.parse(shortTrade({ exitPrice: "205" }));
    // (200-205)*50 = -250, -250-1 = -251
    expect(result.pnl).toBe("-250.00");
    expect(result.netPnl).toBe("-251.00");
  });

  it("returns null pnl/netPnl/pnlPercent when there is no exit price", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitPrice: undefined, exitDate: undefined }),
    );
    expect(result.pnl).toBeNull();
    expect(result.netPnl).toBeNull();
    expect(result.pnlPercent).toBeNull();
  });

  it("netPnl equals pnl when fees are zero", () => {
    const result = createTradeSchema.parse(longTrade({ fees: "0" }));
    expect(result.pnl).toBe("500.00");
    expect(result.netPnl).toBe("500.00");
  });

  it("computes pnlPercent correctly for a long trade", () => {
    const result = createTradeSchema.parse(longTrade());
    // (155-150)/150*100 = 3.3333...
    expect(result.pnlPercent).toBe("3.3333");
  });

  it("computes negative pnlPercent for a losing long trade", () => {
    const result = createTradeSchema.parse(longTrade({ exitPrice: "145" }));
    // (145-150)/150*100 = -3.3333...
    expect(result.pnlPercent).toBe("-3.3333");
  });

  it("computes pnlPercent correctly for a short trade", () => {
    const result = createTradeSchema.parse(shortTrade());
    // (200-195)/200*100 = 2.5000
    expect(result.pnlPercent).toBe("2.5000");
  });

  it("handles large numbers without floating point drift", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryPrice: "50000",
        exitPrice: "51000",
        quantity: "0.5",
        fees: "0",
        stopLoss: undefined,
      }),
    );
    // (51000-50000)*0.5 = 500.00
    expect(result.pnl).toBe("500.00");
    expect(result.netPnl).toBe("500.00");
  });

  it("handles fractional quantities", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryPrice: "40000",
        exitPrice: "41000",
        quantity: "0.001",
        fees: "0",
        stopLoss: undefined,
      }),
    );
    // (41000-40000)*0.001 = 1.00
    expect(result.pnl).toBe("1.00");
  });

  it("handles very small price differences", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryPrice: "100.01",
        exitPrice: "100.02",
        quantity: "1000",
        fees: "0",
        stopLoss: undefined,
      }),
    );
    // (100.02-100.01)*1000 = 10.00
    expect(result.pnl).toBe("10.00");
  });

  it("handles breakeven trade (exit equals entry)", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitPrice: "150", fees: "0", stopLoss: undefined }),
    );
    expect(result.pnl).toBe("0.00");
    expect(result.netPnl).toBe("0.00");
    expect(result.pnlPercent).toBe("0.0000");
  });

  it("fees reduce netPnl for a losing trade (making it worse)", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitPrice: "149", fees: "10" }),
    );
    // pnl = (149-150)*100 = -100, netPnl = -100-10 = -110
    expect(result.pnl).toBe("-100.00");
    expect(result.netPnl).toBe("-110.00");
  });

  it("defaults fees to '0' when omitted", () => {
    const result = createTradeSchema.parse(
      longTrade({ fees: undefined }),
    );
    // fees defaults to "0", so netPnl = pnl
    expect(result.pnl).toBe("500.00");
    expect(result.netPnl).toBe("500.00");
  });
});

// ===========================================================================
// R-Multiple
// ===========================================================================

describe("R-Multiple", () => {
  it("computes rMultiple for a long winning trade", () => {
    const result = createTradeSchema.parse(longTrade());
    // risk = (150-145)*100 = 500, rMultiple = 499/500 = 0.9980
    expect(result.rMultiple).toBe("0.9980");
  });

  it("computes rMultiple for a short winning trade", () => {
    const result = createTradeSchema.parse(shortTrade());
    // risk = (205-200)*50 = 250, rMultiple = 249/250 = 0.9960
    expect(result.rMultiple).toBe("0.9960");
  });

  it("returns null rMultiple when stopLoss is not provided", () => {
    const result = createTradeSchema.parse(longTrade({ stopLoss: undefined }));
    expect(result.rMultiple).toBeNull();
  });

  it("returns null rMultiple when stopLoss equals entry (zero risk)", () => {
    const result = createTradeSchema.parse(longTrade({ stopLoss: "150" }));
    expect(result.rMultiple).toBeNull();
  });

  it("computes negative rMultiple for a losing trade", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitPrice: "145", stopLoss: "145" }),
    );
    // pnl = -500, netPnl = -501, risk = (150-145)*100 = 500
    // rMultiple = -501/500 = -1.0020
    expect(result.rMultiple).toBe("-1.0020");
  });

  it("computes large R for small risk and big win", () => {
    const result = createTradeSchema.parse(
      longTrade({ stopLoss: "149.90", fees: "0" }),
    );
    // risk = (150-149.90)*100 = 10, pnl = 500, netPnl = 500
    // rMultiple = 500/10 = 50.0000
    expect(result.rMultiple).toBe("50.0000");
  });

  it("profitTarget is accepted but does not affect rMultiple", () => {
    const withTarget = createTradeSchema.parse(
      longTrade({ profitTarget: "160" }),
    );
    const withoutTarget = createTradeSchema.parse(longTrade());
    expect(withTarget.rMultiple).toBe(withoutTarget.rMultiple);
  });

  it("returns null rMultiple when there is no exit price", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitPrice: undefined, exitDate: undefined }),
    );
    expect(result.rMultiple).toBeNull();
  });
});

// ===========================================================================
// Duration
// ===========================================================================

describe("Duration", () => {
  it("calculates duration in seconds between entry and exit", () => {
    const result = createTradeSchema.parse(longTrade());
    // 09:30 to 10:30 = 3600 seconds
    expect(result.duration).toBe(3600);
  });

  it("returns null duration when exitDate is missing", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitDate: undefined, exitPrice: undefined }),
    );
    expect(result.duration).toBeNull();
  });

  it("returns 0 duration when entry and exit are the same time", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryDate: "2024-03-15T09:30:00Z",
        exitDate: "2024-03-15T09:30:00Z",
      }),
    );
    expect(result.duration).toBe(0);
  });

  it("handles multi-day duration", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryDate: "2024-03-15T09:30:00Z",
        exitDate: "2024-03-16T09:30:00Z",
      }),
    );
    // 24 hours = 86400 seconds
    expect(result.duration).toBe(86400);
  });

  it("handles sub-minute duration", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryDate: "2024-03-15T09:30:00Z",
        exitDate: "2024-03-15T09:30:45Z",
      }),
    );
    expect(result.duration).toBe(45);
  });
});

// ===========================================================================
// tradeDate
// ===========================================================================

describe("tradeDate", () => {
  it("uses exitDate's date portion when exitDate is present", () => {
    const result = createTradeSchema.parse(longTrade());
    expect(result.tradeDate).toBe("2024-03-15");
  });

  it("uses entryDate's date portion when exitDate is absent", () => {
    const result = createTradeSchema.parse(
      longTrade({ exitDate: undefined, exitPrice: undefined }),
    );
    expect(result.tradeDate).toBe("2024-03-15");
  });

  it("returns exit day when exit is on a different day than entry", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryDate: "2024-03-15T23:00:00Z",
        exitDate: "2024-03-16T01:00:00Z",
      }),
    );
    expect(result.tradeDate).toBe("2024-03-16");
  });

  it("formats tradeDate as YYYY-MM-DD", () => {
    const result = createTradeSchema.parse(longTrade());
    expect(result.tradeDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("handles year boundary correctly", () => {
    const result = createTradeSchema.parse(
      longTrade({
        entryDate: "2024-12-31T23:00:00Z",
        exitDate: "2025-01-01T01:00:00Z",
      }),
    );
    expect(result.tradeDate).toBe("2025-01-01");
  });
});

// ===========================================================================
// Validation
// ===========================================================================

describe("Validation", () => {
  it("rejects empty symbol", () => {
    const result = createTradeSchema.safeParse(longTrade({ symbol: "" }));
    expect(result.success).toBe(false);
  });

  it("auto-uppercases symbol", () => {
    const result = createTradeSchema.parse(longTrade({ symbol: "aapl" }));
    expect(result.symbol).toBe("AAPL");
  });

  it("rejects invalid side value", () => {
    const result = createTradeSchema.safeParse(longTrade({ side: "buy" }));
    expect(result.success).toBe(false);
  });

  it("defaults assetType to 'stock'", () => {
    const result = createTradeSchema.parse(longTrade());
    expect(result.assetType).toBe("stock");
  });

  it("accepts all 5 assetType values", () => {
    const types = ["stock", "option", "future", "forex", "crypto"] as const;
    for (const assetType of types) {
      const result = createTradeSchema.parse(longTrade({ assetType }));
      expect(result.assetType).toBe(assetType);
    }
  });

  it("defaults status to 'closed'", () => {
    const result = createTradeSchema.parse(longTrade());
    expect(result.status).toBe("closed");
  });

  it("accepts all status values", () => {
    const statuses = ["open", "closed", "partial"] as const;
    for (const status of statuses) {
      const result = createTradeSchema.parse(longTrade({ status }));
      expect(result.status).toBe(status);
    }
  });

  it("requires entryPrice", () => {
    const result = createTradeSchema.safeParse(
      longTrade({ entryPrice: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("requires quantity", () => {
    const result = createTradeSchema.safeParse(
      longTrade({ quantity: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("requires entryDate", () => {
    const result = createTradeSchema.safeParse(
      longTrade({ entryDate: "" }),
    );
    expect(result.success).toBe(false);
  });

  it("accepts valid UUID for accountId", () => {
    const result = createTradeSchema.parse(
      longTrade({ accountId: "550e8400-e29b-41d4-a716-446655440000" }),
    );
    expect(result.accountId).toBe("550e8400-e29b-41d4-a716-446655440000");
  });

  it("allows accountId to be omitted", () => {
    const result = createTradeSchema.parse(longTrade());
    expect(result.accountId).toBeUndefined();
  });

  it("rejects non-UUID accountId", () => {
    const result = createTradeSchema.safeParse(
      longTrade({ accountId: "not-a-uuid" }),
    );
    expect(result.success).toBe(false);
  });

  it("defaults fees to '0' when not provided", () => {
    const { fees } = createTradeSchema.parse(longTrade({ fees: undefined }));
    expect(fees).toBe("0");
  });
});
