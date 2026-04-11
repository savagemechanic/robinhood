import { describe, it, expect } from "vitest";
import { genericMapper } from "@/lib/csv/mappers/generic";
import { ibMapper } from "@/lib/csv/mappers/interactive-brokers";
import { metatraderMapper } from "@/lib/csv/mappers/metatrader";
import { tradovateMapper } from "@/lib/csv/mappers/tradovate";
import { thinkorswimMapper } from "@/lib/csv/mappers/thinkorswim";
import type { RawCSVRow } from "@/lib/csv/types";
import {
  GENERIC_VALID, GENERIC_MISSING_FIELDS, GENERIC_HEADERS,
  IB_VALID, IB_MISSING, IB_HEADERS,
  MT_VALID, MT_BALANCE, MT_HEADERS,
  TV_VALID, TV_HEADERS,
  TOS_VALID, TOS_HEADERS,
  UNKNOWN_HEADERS,
} from "@/test/fixtures/csv-rows";

// ── genericMapper ────────────────────────────────────────────────────

describe("genericMapper", () => {
  describe("detect", () => {
    it("returns true for GENERIC_HEADERS", () => {
      expect(genericMapper.detect(GENERIC_HEADERS)).toBe(true);
    });

    it("returns false for IB_HEADERS", () => {
      expect(genericMapper.detect(IB_HEADERS)).toBe(false);
    });
  });

  describe("map", () => {
    it("maps valid row to correct MappedTrade", () => {
      const result = genericMapper.map(GENERIC_VALID[0]);
      expect(result).not.toBeNull();
      expect(result!.symbol).toBe("AAPL");
      expect(result!.side).toBe("long");
      expect(result!.entryPrice).toBe("150.00");
      expect(result!.exitPrice).toBe("155.00");
      expect(result!.quantity).toBe("100");
      expect(result!.fees).toBe("1.00");
      expect(result!.assetType).toBe("stock");
    });

    it("uppercases and trims symbol", () => {
      const row: RawCSVRow = {
        ...GENERIC_VALID[0],
        Symbol: "  msft  ",
      };
      const result = genericMapper.map(row);
      expect(result!.symbol).toBe("MSFT");
    });

    it('"sell" side maps to "short"', () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0], Side: "sell" };
      const result = genericMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('"short" side maps to "short"', () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0], Side: "short" };
      const result = genericMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('"long" side maps to "long"', () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0], Side: "long" };
      const result = genericMapper.map(row);
      expect(result!.side).toBe("long");
    });

    it('default side is "long" when missing', () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0] };
      delete row["Side"];
      const result = genericMapper.map(row);
      expect(result!.side).toBe("long");
    });

    it("strips $ and commas from prices", () => {
      const row: RawCSVRow = {
        ...GENERIC_VALID[0],
        "Entry Price": "$1,250.50",
        "Exit Price": "$1,300.00",
      };
      const result = genericMapper.map(row);
      expect(result!.entryPrice).toBe("1250.50");
      expect(result!.exitPrice).toBe("1300.00");
    });

    it("returns null for row missing symbol", () => {
      expect(genericMapper.map(GENERIC_MISSING_FIELDS[0])).toBeNull();
    });

    it("returns null for row missing entryPrice", () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0], "Entry Price": "" };
      expect(genericMapper.map(row)).toBeNull();
    });

    it("returns null for row missing quantity", () => {
      const row: RawCSVRow = { ...GENERIC_VALID[0], Quantity: "" };
      expect(genericMapper.map(row)).toBeNull();
    });

    it('externalId starts with "gen_"', () => {
      const result = genericMapper.map(GENERIC_VALID[0]);
      expect(result!.externalId).toMatch(/^gen_/);
    });

    it("externalId is deterministic (same input -> same hash)", () => {
      const a = genericMapper.map(GENERIC_VALID[0]);
      const b = genericMapper.map(GENERIC_VALID[0]);
      expect(a!.externalId).toBe(b!.externalId);
    });
  });
});

// ── ibMapper ─────────────────────────────────────────────────────────

describe("ibMapper", () => {
  describe("detect", () => {
    it("returns true for IB_HEADERS", () => {
      expect(ibMapper.detect(IB_HEADERS)).toBe(true);
    });

    it("returns false for GENERIC_HEADERS", () => {
      expect(ibMapper.detect(GENERIC_HEADERS)).toBe(false);
    });
  });

  describe("map", () => {
    it('BUY maps to "long"', () => {
      const result = ibMapper.map(IB_VALID[0]);
      expect(result!.side).toBe("long");
    });

    it('SELL maps to "short"', () => {
      const row: RawCSVRow = { ...IB_VALID[0], "Buy/Sell": "SELL" };
      const result = ibMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it("quantity takes absolute value (handles negative qty)", () => {
      // IB_VALID[0] has Quantity "100" (positive), IB_VALID[1] has "-50"
      const result = ibMapper.map(IB_VALID[1]);
      expect(result!.quantity).toBe("50");
    });

    it("commission takes absolute value", () => {
      // IB_VALID[0] has IBCommission "-1.50"
      const result = ibMapper.map(IB_VALID[0]);
      expect(result!.fees).toBe("1.5");
    });

    it("returns null for missing required fields", () => {
      expect(ibMapper.map(IB_MISSING[0])).toBeNull();
    });

    it('externalId starts with "ib_"', () => {
      const result = ibMapper.map(IB_VALID[0]);
      expect(result!.externalId).toMatch(/^ib_/);
    });

    it("externalId is deterministic", () => {
      const a = ibMapper.map(IB_VALID[0]);
      const b = ibMapper.map(IB_VALID[0]);
      expect(a!.externalId).toBe(b!.externalId);
    });
  });
});

// ── metatraderMapper ─────────────────────────────────────────────────

describe("metatraderMapper", () => {
  describe("detect", () => {
    it("returns true for MT_HEADERS", () => {
      expect(metatraderMapper.detect(MT_HEADERS)).toBe(true);
    });

    it("returns false for GENERIC_HEADERS", () => {
      expect(metatraderMapper.detect(GENERIC_HEADERS)).toBe(false);
    });
  });

  describe("map", () => {
    it('"buy" type maps to "long"', () => {
      const result = metatraderMapper.map(MT_VALID[0]);
      expect(result!.side).toBe("long");
    });

    it('"sell" type maps to "short"', () => {
      const row: RawCSVRow = { ...MT_VALID[0], Type: "sell" };
      const result = metatraderMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('"balance" type returns null', () => {
      expect(metatraderMapper.map(MT_BALANCE[0])).toBeNull();
    });

    it('"credit" type returns null', () => {
      const row: RawCSVRow = {
        ...MT_VALID[0],
        Type: "credit",
      };
      expect(metatraderMapper.map(row)).toBeNull();
    });

    it("fees = |commission| + |swap|", () => {
      // MT_VALID[0]: Commission="-3.00", Swap="-0.50" -> fees = 3 + 0.5 = 3.5
      const result = metatraderMapper.map(MT_VALID[0]);
      expect(result!.fees).toBe("3.5");
    });

    it('assetType is "forex"', () => {
      const result = metatraderMapper.map(MT_VALID[0]);
      expect(result!.assetType).toBe("forex");
    });

    it('externalId starts with "mt_"', () => {
      const result = metatraderMapper.map(MT_VALID[0]);
      expect(result!.externalId).toMatch(/^mt_/);
    });

    it("externalId is deterministic", () => {
      const a = metatraderMapper.map(MT_VALID[0]);
      const b = metatraderMapper.map(MT_VALID[0]);
      expect(a!.externalId).toBe(b!.externalId);
    });

    it("returns null when symbol is missing", () => {
      const row: RawCSVRow = { ...MT_VALID[0], Symbol: "" };
      // Also clear alternative key
      delete row["Item"];
      expect(metatraderMapper.map(row)).toBeNull();
    });
  });
});

// ── tradovateMapper ──────────────────────────────────────────────────

describe("tradovateMapper", () => {
  describe("detect", () => {
    it("returns true for TV_HEADERS", () => {
      expect(tradovateMapper.detect(TV_HEADERS)).toBe(true);
    });

    it("returns false for GENERIC_HEADERS", () => {
      expect(tradovateMapper.detect(GENERIC_HEADERS)).toBe(false);
    });
  });

  describe("map", () => {
    it('"Buy" maps to "long"', () => {
      const result = tradovateMapper.map(TV_VALID[0]);
      expect(result!.side).toBe("long");
    });

    it('"Sell" maps to "short"', () => {
      const row: RawCSVRow = { ...TV_VALID[0], "B/S": "Sell" };
      const result = tradovateMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('assetType is "future"', () => {
      const result = tradovateMapper.map(TV_VALID[0]);
      expect(result!.assetType).toBe("future");
    });

    it("absolute qty and commission", () => {
      // TV_VALID[0] has "Filled Qty": "2" (positive), Commission: "4.50" (positive)
      const result = tradovateMapper.map(TV_VALID[0]);
      expect(result!.quantity).toBe("2");
      expect(result!.fees).toBe("4.5");
    });

    it('externalId starts with "tv_"', () => {
      const result = tradovateMapper.map(TV_VALID[0]);
      expect(result!.externalId).toMatch(/^tv_/);
    });

    it("externalId is deterministic", () => {
      const a = tradovateMapper.map(TV_VALID[0]);
      const b = tradovateMapper.map(TV_VALID[0]);
      expect(a!.externalId).toBe(b!.externalId);
    });

    it("returns null for missing required fields", () => {
      const row: RawCSVRow = { ...TV_VALID[0], Contract: "" };
      delete row["ContractName"];
      delete row["Symbol"];
      expect(tradovateMapper.map(row)).toBeNull();
    });
  });
});

// ── thinkorswimMapper ────────────────────────────────────────────────

describe("thinkorswimMapper", () => {
  describe("detect", () => {
    it("returns true for TOS_HEADERS", () => {
      expect(thinkorswimMapper.detect(TOS_HEADERS)).toBe(true);
    });

    it("returns false for GENERIC_HEADERS", () => {
      expect(thinkorswimMapper.detect(GENERIC_HEADERS)).toBe(false);
    });
  });

  describe("map", () => {
    it('"SELL" maps to "short"', () => {
      const row: RawCSVRow = { ...TOS_VALID[0], Side: "SELL", "Pos Effect": "" };
      const result = thinkorswimMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('"TO CLOSE" maps to "short"', () => {
      const row: RawCSVRow = { ...TOS_VALID[0], Side: "TO CLOSE" };
      const result = thinkorswimMapper.map(row);
      expect(result!.side).toBe("short");
    });

    it('"BUY" maps to "long"', () => {
      const row: RawCSVRow = { ...TOS_VALID[0], Side: "BUY", "Pos Effect": "TO OPEN" };
      const result = thinkorswimMapper.map(row);
      expect(result!.side).toBe("long");
    });

    it("symbol splits on space (first token only)", () => {
      // TOS_VALID[0] Symbol is "AAPL 240315C150"
      const result = thinkorswimMapper.map(TOS_VALID[0]);
      expect(result!.symbol).toBe("AAPL");
    });

    it("absolute qty and commission", () => {
      // TOS_VALID[0] has Qty: "10" (positive), Commissions: "-6.50"
      const result = thinkorswimMapper.map(TOS_VALID[0]);
      expect(result!.quantity).toBe("10");
      expect(result!.fees).toBe("6.5");
    });

    it('externalId starts with "tos_"', () => {
      const result = thinkorswimMapper.map(TOS_VALID[0]);
      expect(result!.externalId).toMatch(/^tos_/);
    });

    it("externalId is deterministic", () => {
      const a = thinkorswimMapper.map(TOS_VALID[0]);
      const b = thinkorswimMapper.map(TOS_VALID[0]);
      expect(a!.externalId).toBe(b!.externalId);
    });

    it("returns null for missing required fields", () => {
      const row: RawCSVRow = { ...TOS_VALID[0], Symbol: "" };
      delete row["Underlying"];
      expect(thinkorswimMapper.map(row)).toBeNull();
    });
  });
});
