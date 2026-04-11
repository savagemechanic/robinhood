import { describe, it, expect } from "vitest";
import { computeRobinhoodScore } from "@/lib/analytics/score";
import {
  makeTrade,
  EMPTY_TRADES,
  SINGLE_WIN,
  MIXED_TRADES,
  ALL_WINS,
  ALL_LOSSES,
  BREAK_EVEN,
} from "@/test/fixtures/trades";

describe("computeRobinhoodScore", () => {
  // ---------- Shape & structure ----------
  it("returns correct shape with score and breakdown", () => {
    const result = computeRobinhoodScore(MIXED_TRADES);
    expect(result).toHaveProperty("score");
    expect(result).toHaveProperty("breakdown");
    expect(typeof result.score).toBe("number");
    expect(typeof result.breakdown).toBe("object");
  });

  it("breakdown has all 6 keys", () => {
    const { breakdown } = computeRobinhoodScore(MIXED_TRADES);
    const keys = [
      "winRate",
      "profitFactor",
      "avgWinLossRatio",
      "maxDrawdown",
      "consistency",
      "recoveryFactor",
    ];
    for (const key of keys) {
      expect(breakdown).toHaveProperty(key);
    }
  });

  it("score is between 0 and 100", () => {
    const { score } = computeRobinhoodScore(MIXED_TRADES);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });

  it("each breakdown value is between 0 and 100", () => {
    const { breakdown } = computeRobinhoodScore(MIXED_TRADES);
    for (const [, value] of Object.entries(breakdown)) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  // ---------- Empty / edge cases ----------
  it("empty trades returns score with valid breakdown", () => {
    const { score, breakdown } = computeRobinhoodScore(EMPTY_TRADES);
    expect(typeof score).toBe("number");
    expect(Number.isNaN(score)).toBe(false);
    for (const [, value] of Object.entries(breakdown)) {
      expect(Number.isNaN(value)).toBe(false);
    }
  });

  it("single trade produces valid score", () => {
    const { score, breakdown } = computeRobinhoodScore(SINGLE_WIN);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
    expect(Number.isNaN(score)).toBe(false);
    for (const [, value] of Object.entries(breakdown)) {
      expect(Number.isNaN(value)).toBe(false);
    }
  });

  // ---------- Direction tests ----------
  it("all wins produces a high score (> 70)", () => {
    const { score } = computeRobinhoodScore(ALL_WINS);
    expect(score).toBeGreaterThan(70);
  });

  it("all losses produces a low score (< 35)", () => {
    const { score } = computeRobinhoodScore(ALL_LOSSES);
    expect(score).toBeLessThan(35);
  });

  it("mixed trades produces a moderate score", () => {
    const { score } = computeRobinhoodScore(MIXED_TRADES);
    expect(score).toBeGreaterThan(30);
    expect(score).toBeLessThan(90);
  });

  // ---------- Component scaler tests ----------
  it("winRate 60%+ maps to 100 in breakdown", () => {
    // MIXED_TRADES has 60% win rate → scaleWinRate(0.6) = clamp((0.6*100/60)*100) = 100
    const { breakdown } = computeRobinhoodScore(MIXED_TRADES);
    expect(breakdown.winRate).toBe(100);
  });

  it("winRate above 60% still maps to 100 (clamped)", () => {
    // ALL_WINS has 100% win rate
    const { breakdown } = computeRobinhoodScore(ALL_WINS);
    expect(breakdown.winRate).toBe(100);
  });

  it("profitFactor 3+ maps to 100 in breakdown", () => {
    const trades = [
      makeTrade({ netPnl: "300.00", tradeDate: "2024-06-03", entryDate: new Date("2024-06-03T10:00:00") }),
      makeTrade({ netPnl: "300.00", tradeDate: "2024-06-04", entryDate: new Date("2024-06-04T10:00:00") }),
      makeTrade({ netPnl: "-100.00", tradeDate: "2024-06-05", entryDate: new Date("2024-06-05T10:00:00") }),
    ];
    // profitFactor = 600 / 100 = 6, which is > 3 → maps to 100
    const { breakdown } = computeRobinhoodScore(trades);
    expect(breakdown.profitFactor).toBe(100);
  });

  it("Infinity profitFactor handled (no NaN in score)", () => {
    // ALL_WINS has Infinity profit factor
    const { score, breakdown } = computeRobinhoodScore(ALL_WINS);
    expect(Number.isNaN(score)).toBe(false);
    expect(Number.isNaN(breakdown.profitFactor)).toBe(false);
    expect(breakdown.profitFactor).toBe(100);
  });

  it("maxDrawdown 0% maps to 100 in breakdown", () => {
    // ALL_WINS has 0% drawdown → scaleMaxDrawdown(0) = clamp(100 - 0) = 100
    const { breakdown } = computeRobinhoodScore(ALL_WINS);
    expect(breakdown.maxDrawdown).toBe(100);
  });

  it("maxDrawdown ~38% maps to ~23.8 in breakdown", () => {
    // MIXED_TRADES has ~38.1% drawdown → scaleMaxDrawdown(38.1) = clamp(100 - 76.19) ≈ 23.81
    const { breakdown } = computeRobinhoodScore(MIXED_TRADES);
    expect(breakdown.maxDrawdown).toBeCloseTo(23.81, 0);
  });

  // ---------- Weight verification ----------
  it("score equals weighted sum of breakdown values", () => {
    const { score, breakdown } = computeRobinhoodScore(MIXED_TRADES);
    const expected =
      breakdown.winRate * 0.15 +
      breakdown.profitFactor * 0.2 +
      breakdown.avgWinLossRatio * 0.15 +
      breakdown.maxDrawdown * 0.2 +
      breakdown.consistency * 0.15 +
      breakdown.recoveryFactor * 0.15;
    // Score is rounded to 2 decimal places
    expect(score).toBeCloseTo(Math.round(expected * 100) / 100, 5);
  });

  it("weights sum to 1.0", () => {
    const weights = [0.15, 0.2, 0.15, 0.2, 0.15, 0.15];
    const sum = weights.reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1.0, 10);
  });

  // ---------- Break-even edge case ----------
  it("break-even trades: overall net zero but has one win and one loss", () => {
    const { breakdown } = computeRobinhoodScore(BREAK_EVEN);
    // BREAK_EVEN has netPnl "500" (win) and "-500" (loss), so winRate = 0.5
    // scaleWinRate(0.5) = clamp((0.5 * 100 / 60) * 100) = clamp(83.33) ≈ 83.33
    expect(breakdown.winRate).toBeCloseTo(83.33, 0);
  });
});
