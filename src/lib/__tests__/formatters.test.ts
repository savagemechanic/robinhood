import { describe, it, expect } from "vitest";
import { formatPnl, pnlColor, formatCurrency, formatPercent } from "../formatters";

describe("formatPnl", () => {
  it("null returns em dash", () => {
    expect(formatPnl(null)).toBe("—");
  });

  it("undefined returns em dash", () => {
    expect(formatPnl(undefined)).toBe("—");
  });

  it("positive number in dollars mode", () => {
    expect(formatPnl(500, "dollars")).toBe("+$500.00");
  });

  it("negative number in dollars mode", () => {
    expect(formatPnl(-500, "dollars")).toBe("-$500.00");
  });

  it("zero in dollars mode", () => {
    expect(formatPnl(0, "dollars")).toBe("+$0.00");
  });

  it("large number with commas", () => {
    expect(formatPnl(1000000, "dollars")).toBe("+$1,000,000.00");
  });

  it("string input works", () => {
    expect(formatPnl("499", "dollars")).toBe("+$499.00");
  });

  it("percentage mode positive", () => {
    expect(formatPnl(3.33, "percentage")).toBe("+3.33%");
  });

  it("percentage mode negative", () => {
    expect(formatPnl(-3.33, "percentage")).toBe("-3.33%");
  });

  it("r_multiple mode positive", () => {
    expect(formatPnl(2.5, "r_multiple")).toBe("+2.50R");
  });

  it("r_multiple mode negative", () => {
    expect(formatPnl(-1.25, "r_multiple")).toBe("-1.25R");
  });

  it("ticks mode positive (no decimals)", () => {
    expect(formatPnl(100, "ticks")).toBe("+100 ticks");
  });

  it("ticks mode negative", () => {
    expect(formatPnl(-50, "ticks")).toBe("-50 ticks");
  });

  it("pips mode positive (1 decimal)", () => {
    expect(formatPnl(15.5, "pips")).toBe("+15.5 pips");
  });

  it("pips mode negative", () => {
    expect(formatPnl(-10, "pips")).toBe("-10.0 pips");
  });

  it("defaults to dollars when mode omitted", () => {
    expect(formatPnl(250)).toBe("+$250.00");
  });

  it("very small number", () => {
    expect(formatPnl(0.01, "dollars")).toBe("+$0.01");
  });
});

describe("pnlColor", () => {
  it("null returns text-muted-foreground", () => {
    expect(pnlColor(null)).toBe("text-muted-foreground");
  });

  it("undefined returns text-muted-foreground", () => {
    expect(pnlColor(undefined)).toBe("text-muted-foreground");
  });

  it("positive number returns text-emerald-500", () => {
    expect(pnlColor(100)).toBe("text-emerald-500");
  });

  it("negative number returns text-red-500", () => {
    expect(pnlColor(-50)).toBe("text-red-500");
  });

  it("zero returns text-muted-foreground", () => {
    expect(pnlColor(0)).toBe("text-muted-foreground");
  });

  it("positive string returns text-emerald-500", () => {
    expect(pnlColor("42.5")).toBe("text-emerald-500");
  });

  it("negative string returns text-red-500", () => {
    expect(pnlColor("-10")).toBe("text-red-500");
  });
});

describe("formatCurrency", () => {
  it("formats number with dollar sign and commas", () => {
    expect(formatCurrency(1234.56)).toBe("$1,234.56");
  });

  it("formats string with dollar sign and commas", () => {
    expect(formatCurrency("1234.56")).toBe("$1,234.56");
  });

  it("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("formats negative number", () => {
    expect(formatCurrency(-500)).toBe("-$500.00");
  });
});

describe("formatPercent", () => {
  it("formats number", () => {
    expect(formatPercent(50)).toBe("50.00%");
  });

  it("formats string", () => {
    expect(formatPercent("50")).toBe("50.00%");
  });

  it("formats negative", () => {
    expect(formatPercent(-25.5)).toBe("-25.50%");
  });

  it("formats zero", () => {
    expect(formatPercent(0)).toBe("0.00%");
  });
});
