import type { TradeForAnalytics, AnalyticsResult } from "./types";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getClosedTradesWithPnl(trades: TradeForAnalytics[]): TradeForAnalytics[] {
  return trades.filter((t) => t.status === "closed" && t.netPnl !== null);
}

function pnl(trade: TradeForAnalytics): number {
  return parseFloat(trade.netPnl!);
}

function wins(trades: TradeForAnalytics[]): TradeForAnalytics[] {
  return getClosedTradesWithPnl(trades).filter((t) => pnl(t) > 0);
}

function losses(trades: TradeForAnalytics[]): TradeForAnalytics[] {
  return getClosedTradesWithPnl(trades).filter((t) => pnl(t) <= 0);
}

// ---------------------------------------------------------------------------
// Profitability
// ---------------------------------------------------------------------------

export function totalNetPnl(trades: TradeForAnalytics[]): number {
  return getClosedTradesWithPnl(trades).reduce((sum, t) => sum + pnl(t), 0);
}

export function totalWins(trades: TradeForAnalytics[]): number {
  return wins(trades).length;
}

export function totalLosses(trades: TradeForAnalytics[]): number {
  return losses(trades).length;
}

export function totalTrades(trades: TradeForAnalytics[]): number {
  return getClosedTradesWithPnl(trades).length;
}

export function avgWin(trades: TradeForAnalytics[]): number {
  const w = wins(trades);
  if (w.length === 0) return 0;
  return w.reduce((sum, t) => sum + pnl(t), 0) / w.length;
}

export function avgLoss(trades: TradeForAnalytics[]): number {
  const l = losses(trades);
  if (l.length === 0) return 0;
  return l.reduce((sum, t) => sum + pnl(t), 0) / l.length;
}

export function largestWin(trades: TradeForAnalytics[]): number {
  const w = wins(trades);
  if (w.length === 0) return 0;
  return Math.max(...w.map(pnl));
}

export function largestLoss(trades: TradeForAnalytics[]): number {
  const l = losses(trades);
  if (l.length === 0) return 0;
  return Math.min(...l.map(pnl));
}

export function winRate(trades: TradeForAnalytics[]): number {
  const total = totalTrades(trades);
  if (total === 0) return 0;
  return totalWins(trades) / total;
}

export function profitFactor(trades: TradeForAnalytics[]): number {
  const grossWins = wins(trades).reduce((sum, t) => sum + pnl(t), 0);
  const grossLosses = Math.abs(losses(trades).reduce((sum, t) => sum + pnl(t), 0));
  if (grossLosses === 0) return grossWins > 0 ? Infinity : 0;
  return grossWins / grossLosses;
}

// ---------------------------------------------------------------------------
// Risk
// ---------------------------------------------------------------------------

export function avgRMultiple(trades: TradeForAnalytics[]): number {
  const withR = getClosedTradesWithPnl(trades).filter((t) => t.rMultiple !== null);
  if (withR.length === 0) return 0;
  return withR.reduce((sum, t) => sum + parseFloat(t.rMultiple!), 0) / withR.length;
}

/**
 * Peak-to-trough drawdown on cumulative P&L curve.
 * Returns the maximum drawdown as a positive dollar amount.
 */
export function maxDrawdown(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  let peak = 0;
  let cumulative = 0;
  let drawdown = 0;

  for (const t of closed) {
    cumulative += pnl(t);
    if (cumulative > peak) peak = cumulative;
    const currentDrawdown = peak - cumulative;
    if (currentDrawdown > drawdown) drawdown = currentDrawdown;
  }

  return drawdown;
}

/**
 * Max drawdown as a percentage of the peak equity.
 */
export function maxDrawdownPercent(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  let peak = 0;
  let cumulative = 0;
  let ddPercent = 0;

  for (const t of closed) {
    cumulative += pnl(t);
    if (cumulative > peak) peak = cumulative;
    if (peak > 0) {
      const currentDD = ((peak - cumulative) / peak) * 100;
      if (currentDD > ddPercent) ddPercent = currentDD;
    }
  }

  return ddPercent;
}

export function maxConsecutiveWins(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  let max = 0;
  let current = 0;
  for (const t of closed) {
    if (pnl(t) > 0) {
      current++;
      if (current > max) max = current;
    } else {
      current = 0;
    }
  }
  return max;
}

export function maxConsecutiveLosses(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  let max = 0;
  let current = 0;
  for (const t of closed) {
    if (pnl(t) <= 0) {
      current++;
      if (current > max) max = current;
    } else {
      current = 0;
    }
  }
  return max;
}

/**
 * Trading expectancy = (avgWin * winRate) - (|avgLoss| * lossRate)
 */
export function tradingExpectancy(trades: TradeForAnalytics[]): number {
  const wr = winRate(trades);
  const aw = avgWin(trades);
  const al = avgLoss(trades);
  return aw * wr - Math.abs(al) * (1 - wr);
}

/**
 * Recovery factor = totalNetPnl / maxDrawdown
 */
export function recoveryFactor(trades: TradeForAnalytics[]): number {
  const dd = maxDrawdown(trades);
  if (dd === 0) return 0;
  return totalNetPnl(trades) / dd;
}

// ---------------------------------------------------------------------------
// Time
// ---------------------------------------------------------------------------

export function avgTradeDuration(trades: TradeForAnalytics[]): number {
  const withDuration = getClosedTradesWithPnl(trades).filter(
    (t) => t.duration !== null && t.duration > 0
  );
  if (withDuration.length === 0) return 0;
  return withDuration.reduce((sum, t) => sum + t.duration!, 0) / withDuration.length;
}

export function pnlByHour(trades: TradeForAnalytics[]): Record<number, number> {
  const result: Record<number, number> = {};
  for (const t of getClosedTradesWithPnl(trades)) {
    const hour = t.entryDate.getHours();
    result[hour] = (result[hour] ?? 0) + pnl(t);
  }
  return result;
}

export function pnlByDayOfWeek(trades: TradeForAnalytics[]): Record<number, number> {
  const result: Record<number, number> = {};
  for (const t of getClosedTradesWithPnl(trades)) {
    const day = t.entryDate.getDay();
    result[day] = (result[day] ?? 0) + pnl(t);
  }
  return result;
}

/**
 * Hour with the highest average P&L per trade.
 */
export function bestTradingHour(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  const sums: Record<number, number> = {};
  const counts: Record<number, number> = {};

  for (const t of closed) {
    const hour = t.entryDate.getHours();
    sums[hour] = (sums[hour] ?? 0) + pnl(t);
    counts[hour] = (counts[hour] ?? 0) + 1;
  }

  let bestHour = 0;
  let bestAvg = -Infinity;

  for (const h of Object.keys(sums)) {
    const hour = Number(h);
    const avg = sums[hour] / counts[hour];
    if (avg > bestAvg) {
      bestAvg = avg;
      bestHour = hour;
    }
  }

  return bestHour;
}

/**
 * Day of week (0=Sun, 6=Sat) with the highest average P&L per trade.
 */
export function bestTradingDay(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  const sums: Record<number, number> = {};
  const counts: Record<number, number> = {};

  for (const t of closed) {
    const day = t.entryDate.getDay();
    sums[day] = (sums[day] ?? 0) + pnl(t);
    counts[day] = (counts[day] ?? 0) + 1;
  }

  let bestDay = 0;
  let bestAvg = -Infinity;

  for (const d of Object.keys(sums)) {
    const day = Number(d);
    const avg = sums[day] / counts[day];
    if (avg > bestAvg) {
      bestAvg = avg;
      bestDay = day;
    }
  }

  return bestDay;
}

// ---------------------------------------------------------------------------
// Consistency
// ---------------------------------------------------------------------------

/**
 * Group closed trades by tradeDate and compute daily P&L totals,
 * then return the standard deviation of those daily totals.
 */
export function dailyPnlStdDev(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  const dailyPnl: Record<string, number> = {};
  for (const t of closed) {
    dailyPnl[t.tradeDate] = (dailyPnl[t.tradeDate] ?? 0) + pnl(t);
  }

  const values = Object.values(dailyPnl);
  if (values.length <= 1) return 0;

  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Sharpe ratio = average daily return / daily standard deviation.
 * Annualized by sqrt(252).
 */
export function sharpeRatio(trades: TradeForAnalytics[]): number {
  const closed = getClosedTradesWithPnl(trades);
  if (closed.length === 0) return 0;

  const dailyPnl: Record<string, number> = {};
  for (const t of closed) {
    dailyPnl[t.tradeDate] = (dailyPnl[t.tradeDate] ?? 0) + pnl(t);
  }

  const values = Object.values(dailyPnl);
  if (values.length <= 1) return 0;

  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1);
  const stdDev = Math.sqrt(variance);

  if (stdDev === 0) return 0;
  return (mean / stdDev) * Math.sqrt(252);
}

/**
 * Consistency score: 0-100, inverse of daily P&L standard deviation.
 * Uses a sigmoid-like mapping where lower stddev = higher score.
 * A stddev of 0 = 100, stddev approaching infinity = 0.
 */
export function consistencyScore(trades: TradeForAnalytics[]): number {
  const stdDev = dailyPnlStdDev(trades);
  if (stdDev === 0) return 100;

  const avgDailyPnl = Math.abs(
    totalNetPnl(trades) /
      Math.max(
        1,
        new Set(getClosedTradesWithPnl(trades).map((t) => t.tradeDate)).size
      )
  );

  // Coefficient of variation (CV) — stddev relative to avg daily absolute P&L
  // CV of 0 = perfectly consistent, CV >= 3 = very inconsistent
  const cv = avgDailyPnl > 0 ? stdDev / avgDailyPnl : stdDev;
  const score = Math.max(0, 100 * (1 - cv / 3));
  return Math.min(100, score);
}

// ---------------------------------------------------------------------------
// Aggregate
// ---------------------------------------------------------------------------

export function computeAllMetrics(trades: TradeForAnalytics[]): AnalyticsResult {
  return {
    // Profitability
    totalNetPnl: totalNetPnl(trades),
    avgWin: avgWin(trades),
    avgLoss: avgLoss(trades),
    largestWin: largestWin(trades),
    largestLoss: largestLoss(trades),
    winRate: winRate(trades),
    profitFactor: profitFactor(trades),
    totalWins: totalWins(trades),
    totalLosses: totalLosses(trades),
    totalTrades: totalTrades(trades),
    // Risk
    avgRMultiple: avgRMultiple(trades),
    maxDrawdown: maxDrawdown(trades),
    maxDrawdownPercent: maxDrawdownPercent(trades),
    maxConsecutiveWins: maxConsecutiveWins(trades),
    maxConsecutiveLosses: maxConsecutiveLosses(trades),
    tradingExpectancy: tradingExpectancy(trades),
    recoveryFactor: recoveryFactor(trades),
    // Time
    avgTradeDuration: avgTradeDuration(trades),
    bestTradingHour: bestTradingHour(trades),
    bestTradingDay: bestTradingDay(trades),
    pnlByDayOfWeek: pnlByDayOfWeek(trades),
    pnlByHour: pnlByHour(trades),
    // Consistency
    dailyPnlStdDev: dailyPnlStdDev(trades),
    sharpeRatio: sharpeRatio(trades),
    consistencyScore: consistencyScore(trades),
  };
}
