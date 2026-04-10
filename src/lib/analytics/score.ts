import type { TradeForAnalytics, ScoreBreakdown } from "./types";
import {
  winRate,
  profitFactor,
  avgWin,
  avgLoss,
  maxDrawdownPercent,
  consistencyScore,
  recoveryFactor,
} from "./metrics";

// ---------------------------------------------------------------------------
// Component scalers — each maps a raw metric to 0-100
// ---------------------------------------------------------------------------

function clamp(value: number): number {
  return Math.max(0, Math.min(100, value));
}

/** 0% win rate = 0, 60%+ = 100, linear between */
function scaleWinRate(wr: number): number {
  return clamp((wr * 100 / 60) * 100);
}

/** Profit factor: 0 = 0, 3+ = 100, linear between */
function scaleProfitFactor(pf: number): number {
  if (!isFinite(pf)) return 100;
  return clamp((pf / 3) * 100);
}

/** Avg win/loss ratio: 0 = 0, 3+ = 100 */
function scaleAvgWinLossRatio(ratio: number): number {
  if (!isFinite(ratio)) return 100;
  return clamp((ratio / 3) * 100);
}

/** Max drawdown (percent): 0% DD = 100, 50%+ = 0, inverse linear */
function scaleMaxDrawdown(ddPercent: number): number {
  return clamp(100 - (ddPercent / 50) * 100);
}

/** Consistency score is already 0-100, pass through */
function scaleConsistency(cs: number): number {
  return clamp(cs);
}

/** Recovery factor: 0 = 0, 5+ = 100, linear */
function scaleRecoveryFactor(rf: number): number {
  if (!isFinite(rf)) return 0;
  return clamp((rf / 5) * 100);
}

// ---------------------------------------------------------------------------
// Weights
// ---------------------------------------------------------------------------

const WEIGHTS = {
  winRate: 0.15,
  profitFactor: 0.2,
  avgWinLossRatio: 0.15,
  maxDrawdown: 0.2,
  consistency: 0.15,
  recoveryFactor: 0.15,
} as const;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function computeRobinhoodScore(
  trades: TradeForAnalytics[]
): { score: number; breakdown: ScoreBreakdown } {
  const wr = winRate(trades);
  const pf = profitFactor(trades);

  const aw = avgWin(trades);
  const al = avgLoss(trades);
  const wlRatio = al !== 0 ? Math.abs(aw / al) : aw > 0 ? Infinity : 0;

  const dd = maxDrawdownPercent(trades);
  const cs = consistencyScore(trades);
  const rf = recoveryFactor(trades);

  const breakdown: ScoreBreakdown = {
    winRate: scaleWinRate(wr),
    profitFactor: scaleProfitFactor(pf),
    avgWinLossRatio: scaleAvgWinLossRatio(wlRatio),
    maxDrawdown: scaleMaxDrawdown(dd),
    consistency: scaleConsistency(cs),
    recoveryFactor: scaleRecoveryFactor(rf),
  };

  const score =
    breakdown.winRate * WEIGHTS.winRate +
    breakdown.profitFactor * WEIGHTS.profitFactor +
    breakdown.avgWinLossRatio * WEIGHTS.avgWinLossRatio +
    breakdown.maxDrawdown * WEIGHTS.maxDrawdown +
    breakdown.consistency * WEIGHTS.consistency +
    breakdown.recoveryFactor * WEIGHTS.recoveryFactor;

  return {
    score: Math.round(score * 100) / 100,
    breakdown,
  };
}
