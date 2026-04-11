import { describe, it, expect } from "vitest";
import {
  totalNetPnl,
  totalWins,
  totalLosses,
  totalTrades,
  avgWin,
  avgLoss,
  largestWin,
  largestLoss,
  winRate,
  profitFactor,
  avgRMultiple,
  maxDrawdown,
  maxDrawdownPercent,
  maxConsecutiveWins,
  maxConsecutiveLosses,
  tradingExpectancy,
  recoveryFactor,
  avgTradeDuration,
  pnlByHour,
  pnlByDayOfWeek,
  bestTradingHour,
  bestTradingDay,
  dailyPnlStdDev,
  sharpeRatio,
  consistencyScore,
  computeAllMetrics,
} from "@/lib/analytics/metrics";
import {
  makeTrade,
  EMPTY_TRADES,
  SINGLE_WIN,
  SINGLE_LOSS,
  MIXED_TRADES,
  ALL_WINS,
  ALL_LOSSES,
  BREAK_EVEN,
  STREAK_TRADES,
} from "@/test/fixtures/trades";

// ==========================================================================
// Profitability Metrics
// ==========================================================================

describe("Profitability Metrics", () => {
  // ---------- totalNetPnl ----------
  describe("totalNetPnl", () => {
    it("returns 0 for empty trades", () => {
      expect(totalNetPnl(EMPTY_TRADES)).toBe(0);
    });

    it("returns correct sum for mixed trades", () => {
      expect(totalNetPnl(MIXED_TRADES)).toBeCloseTo(1300, 2);
    });

    it("returns positive sum for all wins", () => {
      expect(totalNetPnl(ALL_WINS)).toBeCloseTo(1000, 2);
    });

    it("returns negative sum for all losses", () => {
      expect(totalNetPnl(ALL_LOSSES)).toBeCloseTo(-1000, 2);
    });

    it("excludes non-closed and null-pnl trades", () => {
      const trades = [
        makeTrade({ netPnl: "100.00" }),
        makeTrade({ status: "open", netPnl: "200.00" }),
        makeTrade({ netPnl: null }),
      ];
      expect(totalNetPnl(trades)).toBeCloseTo(100, 2);
    });
  });

  // ---------- totalWins ----------
  describe("totalWins", () => {
    it("returns 0 for empty trades", () => {
      expect(totalWins(EMPTY_TRADES)).toBe(0);
    });

    it("counts only trades with pnl > 0", () => {
      expect(totalWins(MIXED_TRADES)).toBe(6);
    });

    it("returns 0 when all trades are losses", () => {
      expect(totalWins(ALL_LOSSES)).toBe(0);
    });
  });

  // ---------- totalLosses ----------
  describe("totalLosses", () => {
    it("returns 0 for empty trades", () => {
      expect(totalLosses(EMPTY_TRADES)).toBe(0);
    });

    it("counts losses including zero-pnl trades", () => {
      // MIXED_TRADES has 3 actual losses + 1 break-even = 4
      expect(totalLosses(MIXED_TRADES)).toBe(4);
    });

    it("counts break-even as a loss", () => {
      expect(totalLosses(BREAK_EVEN)).toBe(1);
    });
  });

  // ---------- totalTrades ----------
  describe("totalTrades", () => {
    it("returns 0 for empty trades", () => {
      expect(totalTrades(EMPTY_TRADES)).toBe(0);
    });

    it("counts all closed trades with pnl", () => {
      expect(totalTrades(MIXED_TRADES)).toBe(10);
    });

    it("excludes open and null-pnl trades", () => {
      const trades = [
        makeTrade({ netPnl: "100.00" }),
        makeTrade({ status: "open", netPnl: "50.00" }),
        makeTrade({ netPnl: null }),
      ];
      expect(totalTrades(trades)).toBe(1);
    });
  });

  // ---------- avgWin ----------
  describe("avgWin", () => {
    it("returns 0 for empty trades", () => {
      expect(avgWin(EMPTY_TRADES)).toBe(0);
    });

    it("calculates average of winning trades", () => {
      // (500+200+350+150+800+100)/6 = 350
      expect(avgWin(MIXED_TRADES)).toBeCloseTo(350, 2);
    });

    it("returns 0 when there are no wins", () => {
      expect(avgWin(ALL_LOSSES)).toBe(0);
    });
  });

  // ---------- avgLoss ----------
  describe("avgLoss", () => {
    it("returns 0 for empty trades", () => {
      expect(avgLoss(EMPTY_TRADES)).toBe(0);
    });

    it("calculates average of losing trades (including break-even)", () => {
      // (-250 + -400 + -150 + 0) / 4 = -200
      expect(avgLoss(MIXED_TRADES)).toBeCloseTo(-200, 2);
    });

    it("returns 0 when there are no losses", () => {
      expect(avgLoss(ALL_WINS)).toBe(0);
    });
  });

  // ---------- largestWin ----------
  describe("largestWin", () => {
    it("returns 0 for empty trades", () => {
      expect(largestWin(EMPTY_TRADES)).toBe(0);
    });

    it("returns the largest winning trade", () => {
      expect(largestWin(MIXED_TRADES)).toBeCloseTo(800, 2);
    });

    it("returns 0 when there are no wins", () => {
      expect(largestWin(ALL_LOSSES)).toBe(0);
    });
  });

  // ---------- largestLoss ----------
  describe("largestLoss", () => {
    it("returns 0 for empty trades", () => {
      expect(largestLoss(EMPTY_TRADES)).toBe(0);
    });

    it("returns the most negative loss", () => {
      expect(largestLoss(MIXED_TRADES)).toBeCloseTo(-400, 2);
    });

    it("returns 0 when there are no losses (break-even is a loss though)", () => {
      expect(largestLoss(ALL_WINS)).toBe(0);
    });
  });

  // ---------- winRate ----------
  describe("winRate", () => {
    it("returns 0 for empty trades", () => {
      expect(winRate(EMPTY_TRADES)).toBe(0);
    });

    it("calculates correct win rate for mixed trades", () => {
      // 6 wins / 10 total = 0.6
      expect(winRate(MIXED_TRADES)).toBeCloseTo(0.6, 4);
    });

    it("returns 1 when all trades are wins", () => {
      expect(winRate(ALL_WINS)).toBe(1);
    });

    it("returns 0 when all trades are losses", () => {
      expect(winRate(ALL_LOSSES)).toBe(0);
    });
  });

  // ---------- profitFactor ----------
  describe("profitFactor", () => {
    it("returns 0 for empty trades", () => {
      expect(profitFactor(EMPTY_TRADES)).toBe(0);
    });

    it("calculates gross wins / gross losses", () => {
      // 2100 / 800 = 2.625
      expect(profitFactor(MIXED_TRADES)).toBeCloseTo(2.625, 3);
    });

    it("returns Infinity when no losses (all wins)", () => {
      expect(profitFactor(ALL_WINS)).toBe(Infinity);
    });

    it("returns 0 when no wins and all losses", () => {
      // grossWins = 0, grossLosses > 0 → 0 / grossLosses = 0
      expect(profitFactor(ALL_LOSSES)).toBe(0);
    });
  });
});

// ==========================================================================
// Risk Metrics
// ==========================================================================

describe("Risk Metrics", () => {
  // ---------- avgRMultiple ----------
  describe("avgRMultiple", () => {
    it("returns 0 for empty trades", () => {
      expect(avgRMultiple(EMPTY_TRADES)).toBe(0);
    });

    it("calculates average R-multiple for mixed trades", () => {
      // (2.50+1.00+1.75+0.75+4.00+0.50-1.25-2.00-0.75+0.00)/10 = 0.65
      expect(avgRMultiple(MIXED_TRADES)).toBeCloseTo(0.65, 2);
    });

    it("returns 0 when no trades have rMultiple", () => {
      const trades = [
        makeTrade({ rMultiple: null, netPnl: "100.00" }),
        makeTrade({ rMultiple: null, netPnl: "-50.00" }),
      ];
      expect(avgRMultiple(trades)).toBe(0);
    });

    it("only averages trades that have rMultiple set", () => {
      const trades = [
        makeTrade({ rMultiple: "2.00", netPnl: "200.00" }),
        makeTrade({ rMultiple: null, netPnl: "100.00" }),
        makeTrade({ rMultiple: "4.00", netPnl: "400.00" }),
      ];
      // (2.00 + 4.00) / 2 = 3.00
      expect(avgRMultiple(trades)).toBeCloseTo(3.0, 2);
    });
  });

  // ---------- maxDrawdown ----------
  describe("maxDrawdown", () => {
    it("returns 0 for empty trades", () => {
      expect(maxDrawdown(EMPTY_TRADES)).toBe(0);
    });

    it("returns 0 for all-winning trades (no drawdown)", () => {
      expect(maxDrawdown(ALL_WINS)).toBe(0);
    });

    it("calculates peak-to-trough drawdown for mixed trades", () => {
      // cumulative: 500,700,1050,1200,2000,2100,1850,1450,1300,1300
      // peaks:      500,700,1050,1200,2000,2100,2100,2100,2100,2100
      // drawdowns:  0,  0,  0,   0,   0,   0,   250, 650, 800, 800
      // max drawdown = 800
      expect(maxDrawdown(MIXED_TRADES)).toBeCloseTo(800, 2);
    });

    it("handles single losing trade", () => {
      // cumulative: -300. Peak stays 0. Drawdown = 0 - (-300) = 300
      expect(maxDrawdown(SINGLE_LOSS)).toBeCloseTo(300, 2);
    });

    it("handles all losses (drawdown equals total loss)", () => {
      // cumulative: -100,-300,-600,-750,-1000
      // peak stays 0, max drawdown = 1000
      expect(maxDrawdown(ALL_LOSSES)).toBeCloseTo(1000, 2);
    });
  });

  // ---------- maxDrawdownPercent ----------
  describe("maxDrawdownPercent", () => {
    it("returns 0 for empty trades", () => {
      expect(maxDrawdownPercent(EMPTY_TRADES)).toBe(0);
    });

    it("calculates drawdown percentage for mixed trades", () => {
      // At max drawdown point: peak=2100, cumulative=1300, dd=800/2100*100≈38.10%
      expect(maxDrawdownPercent(MIXED_TRADES)).toBeCloseTo(38.095, 1);
    });

    it("returns 0 when all trades are wins", () => {
      expect(maxDrawdownPercent(ALL_WINS)).toBe(0);
    });
  });

  // ---------- maxConsecutiveWins ----------
  describe("maxConsecutiveWins", () => {
    it("returns 0 for empty trades", () => {
      expect(maxConsecutiveWins(EMPTY_TRADES)).toBe(0);
    });

    it("returns correct streak for streak trades (W W W L L W W W W L)", () => {
      expect(maxConsecutiveWins(STREAK_TRADES)).toBe(4);
    });

    it("returns total count when all trades are wins", () => {
      expect(maxConsecutiveWins(ALL_WINS)).toBe(5);
    });

    it("returns 0 when all trades are losses", () => {
      expect(maxConsecutiveWins(ALL_LOSSES)).toBe(0);
    });
  });

  // ---------- maxConsecutiveLosses ----------
  describe("maxConsecutiveLosses", () => {
    it("returns 0 for empty trades", () => {
      expect(maxConsecutiveLosses(EMPTY_TRADES)).toBe(0);
    });

    it("returns correct streak for streak trades", () => {
      expect(maxConsecutiveLosses(STREAK_TRADES)).toBe(2);
    });

    it("returns 0 when all trades are wins", () => {
      expect(maxConsecutiveLosses(ALL_WINS)).toBe(0);
    });

    it("returns total count when all trades are losses", () => {
      expect(maxConsecutiveLosses(ALL_LOSSES)).toBe(5);
    });
  });

  // ---------- tradingExpectancy ----------
  describe("tradingExpectancy", () => {
    it("returns 0 for empty trades", () => {
      expect(tradingExpectancy(EMPTY_TRADES)).toBe(0);
    });

    it("calculates expectancy for mixed trades", () => {
      // avgWin(350) * winRate(0.6) - |avgLoss(-200)| * (1-0.6)
      // = 210 - 80 = 130
      expect(tradingExpectancy(MIXED_TRADES)).toBeCloseTo(130, 1);
    });

    it("returns positive expectancy for all wins", () => {
      // avgWin(200) * 1.0 - 0 * 0 = 200
      expect(tradingExpectancy(ALL_WINS)).toBeCloseTo(200, 1);
    });
  });

  // ---------- recoveryFactor ----------
  describe("recoveryFactor", () => {
    it("returns 0 for empty trades", () => {
      expect(recoveryFactor(EMPTY_TRADES)).toBe(0);
    });

    it("calculates totalNetPnl / maxDrawdown", () => {
      // 1300 / 800 = 1.625
      expect(recoveryFactor(MIXED_TRADES)).toBeCloseTo(1.625, 2);
    });

    it("returns 0 when maxDrawdown is 0 (all wins)", () => {
      // No drawdown → denominator is 0 → returns 0
      expect(recoveryFactor(ALL_WINS)).toBe(0);
    });
  });
});

// ==========================================================================
// Time Metrics
// ==========================================================================

describe("Time Metrics", () => {
  // ---------- avgTradeDuration ----------
  describe("avgTradeDuration", () => {
    it("returns 0 for empty trades", () => {
      expect(avgTradeDuration(EMPTY_TRADES)).toBe(0);
    });

    it("calculates average duration for mixed trades", () => {
      // durations: 3600,1800,7200,900,5400,2700,3600,4500,1800,600
      // sum = 32100, count = 10, avg = 3210
      expect(avgTradeDuration(MIXED_TRADES)).toBeCloseTo(3210, 0);
    });

    it("excludes trades with null or zero duration", () => {
      const trades = [
        makeTrade({ duration: 3600, netPnl: "100.00" }),
        makeTrade({ duration: null, netPnl: "200.00" }),
        makeTrade({ duration: 0, netPnl: "300.00" }),
        makeTrade({ duration: 7200, netPnl: "400.00" }),
      ];
      // Only trades with duration > 0: (3600 + 7200) / 2 = 5400
      expect(avgTradeDuration(trades)).toBeCloseTo(5400, 0);
    });
  });

  // ---------- pnlByHour ----------
  describe("pnlByHour", () => {
    it("returns empty object for empty trades", () => {
      expect(pnlByHour(EMPTY_TRADES)).toEqual({});
    });

    it("groups P&L by entry hour", () => {
      const result = pnlByHour(MIXED_TRADES);
      // Compute expected groupings dynamically since getHours() is timezone-dependent
      const expected: Record<number, number> = {};
      for (const t of MIXED_TRADES) {
        if (t.status === "closed" && t.netPnl !== null) {
          const h = t.entryDate.getHours();
          expected[h] = (expected[h] ?? 0) + parseFloat(t.netPnl!);
        }
      }
      expect(result).toEqual(expected);
    });

    it("sums multiple trades in same hour", () => {
      const trades = [
        makeTrade({ netPnl: "100.00", entryDate: new Date("2024-06-03T14:00:00") }),
        makeTrade({ netPnl: "200.00", entryDate: new Date("2024-06-04T14:30:00") }),
      ];
      const result = pnlByHour(trades);
      const h = new Date("2024-06-03T14:00:00").getHours();
      expect(result[h]).toBeCloseTo(300, 2);
    });

    it("handles trades across all hours", () => {
      const trades = [
        makeTrade({ netPnl: "50.00", entryDate: new Date("2024-06-03T00:00:00") }),
        makeTrade({ netPnl: "75.00", entryDate: new Date("2024-06-03T23:00:00") }),
      ];
      const result = pnlByHour(trades);
      const h0 = new Date("2024-06-03T00:00:00").getHours();
      const h23 = new Date("2024-06-03T23:00:00").getHours();
      expect(result[h0]).toBeCloseTo(50, 2);
      expect(result[h23]).toBeCloseTo(75, 2);
    });
  });

  // ---------- pnlByDayOfWeek ----------
  describe("pnlByDayOfWeek", () => {
    it("returns empty object for empty trades", () => {
      expect(pnlByDayOfWeek(EMPTY_TRADES)).toEqual({});
    });

    it("groups P&L by day of week", () => {
      const result = pnlByDayOfWeek(MIXED_TRADES);
      // Compute expected groupings dynamically since getDay() is timezone-dependent
      const expected: Record<number, number> = {};
      for (const t of MIXED_TRADES) {
        if (t.status === "closed" && t.netPnl !== null) {
          const d = t.entryDate.getDay();
          expected[d] = (expected[d] ?? 0) + parseFloat(t.netPnl!);
        }
      }
      expect(result).toEqual(expected);
    });

    it("handles weekend trades", () => {
      // Sunday is day 0
      const trades = [
        makeTrade({ netPnl: "100.00", entryDate: new Date("2024-06-02T10:00:00") }),
      ];
      const result = pnlByDayOfWeek(trades);
      const d = new Date("2024-06-02T10:00:00").getDay();
      expect(result[d]).toBeCloseTo(100, 2);
    });
  });

  // ---------- bestTradingHour ----------
  describe("bestTradingHour", () => {
    it("returns 0 for empty trades", () => {
      expect(bestTradingHour(EMPTY_TRADES)).toBe(0);
    });

    it("returns hour with highest average P&L", () => {
      // Compute dynamically since getHours() is timezone-dependent
      const sums: Record<number, number> = {};
      const counts: Record<number, number> = {};
      for (const t of MIXED_TRADES) {
        if (t.status === "closed" && t.netPnl !== null) {
          const h = t.entryDate.getHours();
          sums[h] = (sums[h] ?? 0) + parseFloat(t.netPnl!);
          counts[h] = (counts[h] ?? 0) + 1;
        }
      }
      let expectedBestHour = 0;
      let bestAvg = -Infinity;
      for (const h of Object.keys(sums)) {
        const avg = sums[Number(h)] / counts[Number(h)];
        if (avg > bestAvg) { bestAvg = avg; expectedBestHour = Number(h); }
      }
      expect(bestTradingHour(MIXED_TRADES)).toBe(expectedBestHour);
    });

    it("handles single trade", () => {
      const expectedHour = SINGLE_WIN[0].entryDate.getHours();
      expect(bestTradingHour(SINGLE_WIN)).toBe(expectedHour);
    });
  });

  // ---------- bestTradingDay ----------
  describe("bestTradingDay", () => {
    it("returns 0 for empty trades", () => {
      expect(bestTradingDay(EMPTY_TRADES)).toBe(0);
    });

    it("returns day of week with highest average P&L", () => {
      // Compute dynamically since getDay() is timezone-dependent
      const sums: Record<number, number> = {};
      const counts: Record<number, number> = {};
      for (const t of MIXED_TRADES) {
        if (t.status === "closed" && t.netPnl !== null) {
          const d = t.entryDate.getDay();
          sums[d] = (sums[d] ?? 0) + parseFloat(t.netPnl!);
          counts[d] = (counts[d] ?? 0) + 1;
        }
      }
      let expectedBestDay = 0;
      let bestAvg = -Infinity;
      for (const d of Object.keys(sums)) {
        const avg = sums[Number(d)] / counts[Number(d)];
        if (avg > bestAvg) { bestAvg = avg; expectedBestDay = Number(d); }
      }
      expect(bestTradingDay(MIXED_TRADES)).toBe(expectedBestDay);
    });

    it("handles single trade", () => {
      const expectedDay = SINGLE_WIN[0].entryDate.getDay();
      expect(bestTradingDay(SINGLE_WIN)).toBe(expectedDay);
    });
  });
});

// ==========================================================================
// Consistency Metrics
// ==========================================================================

describe("Consistency Metrics", () => {
  // ---------- dailyPnlStdDev ----------
  describe("dailyPnlStdDev", () => {
    it("returns 0 for empty trades", () => {
      expect(dailyPnlStdDev(EMPTY_TRADES)).toBe(0);
    });

    it("returns 0 for single day of trades", () => {
      // All on same day → only 1 daily value → stddev = 0
      const trades = [
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-03" }),
        makeTrade({ netPnl: "200.00", tradeDate: "2024-06-03" }),
      ];
      expect(dailyPnlStdDev(trades)).toBe(0);
    });

    it("calculates sample standard deviation of daily totals", () => {
      // MIXED_TRADES daily by tradeDate: [700, 100, -250, 650, 100]
      // mean = 260
      // variance = ((440^2 + 160^2 + 510^2 + 390^2 + 160^2) / 4) = 164250
      // stddev = sqrt(164250) ≈ 405.278
      expect(dailyPnlStdDev(MIXED_TRADES)).toBeCloseTo(405.278, 0);
    });

    it("returns 0 when all daily totals are equal", () => {
      const trades = [
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-03" }),
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-04" }),
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-05" }),
      ];
      expect(dailyPnlStdDev(trades)).toBe(0);
    });
  });

  // ---------- sharpeRatio ----------
  describe("sharpeRatio", () => {
    it("returns 0 for empty trades", () => {
      expect(sharpeRatio(EMPTY_TRADES)).toBe(0);
    });

    it("returns 0 for single day of trades", () => {
      const trades = [
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-03" }),
        makeTrade({ netPnl: "200.00", tradeDate: "2024-06-03" }),
      ];
      expect(sharpeRatio(trades)).toBe(0);
    });

    it("calculates (mean daily pnl / stddev) * sqrt(252)", () => {
      // mean=260, stddev≈405.278
      // sharpe = (260/405.278) * sqrt(252) ≈ 0.6414 * 15.8745 ≈ 10.184
      const result = sharpeRatio(MIXED_TRADES);
      expect(result).toBeCloseTo(10.18, 0);
    });

    it("returns 0 when daily returns have zero variance", () => {
      const trades = [
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-03" }),
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-04" }),
      ];
      expect(sharpeRatio(trades)).toBe(0);
    });
  });

  // ---------- consistencyScore ----------
  describe("consistencyScore", () => {
    it("returns 100 when stddev is 0 (single day or zero variance)", () => {
      const trades = [
        makeTrade({ netPnl: "100.00", tradeDate: "2024-06-03" }),
      ];
      expect(consistencyScore(trades)).toBe(100);
    });

    it("returns a value between 0 and 100 for mixed trades", () => {
      const score = consistencyScore(MIXED_TRADES);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    });

    it("calculates 100 - (cv / 3) * 100, clamped 0-100", () => {
      // avgDailyPnl = |1300| / 5 = 260
      // cv = 405.278 / 260 ≈ 1.5588
      // score = 100 * (1 - 1.5588/3) ≈ 48.04
      expect(consistencyScore(MIXED_TRADES)).toBeCloseTo(48.04, 0);
    });
  });
});

// ==========================================================================
// computeAllMetrics
// ==========================================================================

describe("computeAllMetrics", () => {
  it("returns correct shape with all expected keys", () => {
    const result = computeAllMetrics(EMPTY_TRADES);
    const expectedKeys = [
      "totalNetPnl",
      "avgWin",
      "avgLoss",
      "largestWin",
      "largestLoss",
      "winRate",
      "profitFactor",
      "totalWins",
      "totalLosses",
      "totalTrades",
      "avgRMultiple",
      "maxDrawdown",
      "maxDrawdownPercent",
      "maxConsecutiveWins",
      "maxConsecutiveLosses",
      "tradingExpectancy",
      "recoveryFactor",
      "avgTradeDuration",
      "bestTradingHour",
      "bestTradingDay",
      "pnlByDayOfWeek",
      "pnlByHour",
      "dailyPnlStdDev",
      "sharpeRatio",
      "consistencyScore",
    ];
    for (const key of expectedKeys) {
      expect(result).toHaveProperty(key);
    }
  });

  it("returns zeroed/default values for empty trades", () => {
    const result = computeAllMetrics(EMPTY_TRADES);
    expect(result.totalNetPnl).toBe(0);
    expect(result.totalTrades).toBe(0);
    expect(result.winRate).toBe(0);
    expect(result.profitFactor).toBe(0);
    expect(result.maxDrawdown).toBe(0);
  });

  it("matches individual function results for mixed trades", () => {
    const result = computeAllMetrics(MIXED_TRADES);
    expect(result.totalNetPnl).toBeCloseTo(totalNetPnl(MIXED_TRADES), 5);
    expect(result.totalWins).toBe(totalWins(MIXED_TRADES));
    expect(result.totalLosses).toBe(totalLosses(MIXED_TRADES));
    expect(result.totalTrades).toBe(totalTrades(MIXED_TRADES));
    expect(result.avgWin).toBeCloseTo(avgWin(MIXED_TRADES), 5);
    expect(result.avgLoss).toBeCloseTo(avgLoss(MIXED_TRADES), 5);
    expect(result.largestWin).toBeCloseTo(largestWin(MIXED_TRADES), 5);
    expect(result.largestLoss).toBeCloseTo(largestLoss(MIXED_TRADES), 5);
    expect(result.winRate).toBeCloseTo(winRate(MIXED_TRADES), 5);
    expect(result.profitFactor).toBeCloseTo(profitFactor(MIXED_TRADES), 5);
    expect(result.avgRMultiple).toBeCloseTo(avgRMultiple(MIXED_TRADES), 5);
    expect(result.maxDrawdown).toBeCloseTo(maxDrawdown(MIXED_TRADES), 5);
    expect(result.maxDrawdownPercent).toBeCloseTo(maxDrawdownPercent(MIXED_TRADES), 5);
    expect(result.maxConsecutiveWins).toBe(maxConsecutiveWins(MIXED_TRADES));
    expect(result.maxConsecutiveLosses).toBe(maxConsecutiveLosses(MIXED_TRADES));
    expect(result.tradingExpectancy).toBeCloseTo(tradingExpectancy(MIXED_TRADES), 5);
    expect(result.recoveryFactor).toBeCloseTo(recoveryFactor(MIXED_TRADES), 5);
    expect(result.avgTradeDuration).toBeCloseTo(avgTradeDuration(MIXED_TRADES), 5);
    expect(result.bestTradingHour).toBe(bestTradingHour(MIXED_TRADES));
    expect(result.bestTradingDay).toBe(bestTradingDay(MIXED_TRADES));
    expect(result.dailyPnlStdDev).toBeCloseTo(dailyPnlStdDev(MIXED_TRADES), 5);
    expect(result.sharpeRatio).toBeCloseTo(sharpeRatio(MIXED_TRADES), 5);
    expect(result.consistencyScore).toBeCloseTo(consistencyScore(MIXED_TRADES), 5);
  });
});
