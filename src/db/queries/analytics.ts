import { db } from "@/db";
import { trades, scoreSnapshots } from "@/db/schema";
import { eq, and, gte, lte, desc, asc } from "drizzle-orm";
import type { TradeForAnalytics, ScoreBreakdown } from "@/lib/analytics/types";

export async function getTradesForAnalytics(
  userId: string,
  filters?: { dateFrom?: string; dateTo?: string }
): Promise<TradeForAnalytics[]> {
  const conditions = [
    eq(trades.userId, userId),
    eq(trades.status, "closed"),
    eq(trades.isBacktest, false),
  ];

  if (filters?.dateFrom) {
    conditions.push(gte(trades.tradeDate, filters.dateFrom));
  }
  if (filters?.dateTo) {
    conditions.push(lte(trades.tradeDate, filters.dateTo));
  }

  const rows = await db
    .select({
      id: trades.id,
      symbol: trades.symbol,
      side: trades.side,
      assetType: trades.assetType,
      status: trades.status,
      entryPrice: trades.entryPrice,
      exitPrice: trades.exitPrice,
      quantity: trades.quantity,
      entryDate: trades.entryDate,
      exitDate: trades.exitDate,
      tradeDate: trades.tradeDate,
      pnl: trades.pnl,
      netPnl: trades.netPnl,
      pnlPercent: trades.pnlPercent,
      fees: trades.fees,
      rMultiple: trades.rMultiple,
      duration: trades.duration,
    })
    .from(trades)
    .where(and(...conditions))
    .orderBy(asc(trades.entryDate));

  return rows as TradeForAnalytics[];
}

export async function saveScoreSnapshot(
  userId: string,
  score: number,
  breakdown: ScoreBreakdown
): Promise<void> {
  const today = new Date().toISOString().split("T")[0];

  await db
    .insert(scoreSnapshots)
    .values({
      userId,
      date: today,
      score: score.toString(),
      breakdown,
    })
    .onConflictDoUpdate({
      target: [scoreSnapshots.userId, scoreSnapshots.date],
      set: {
        score: score.toString(),
        breakdown,
      },
    });
}

export async function getScoreHistory(
  userId: string,
  limit?: number
): Promise<Array<{ date: string; score: number; breakdown: ScoreBreakdown }>> {
  const rows = await db
    .select({
      date: scoreSnapshots.date,
      score: scoreSnapshots.score,
      breakdown: scoreSnapshots.breakdown,
    })
    .from(scoreSnapshots)
    .where(eq(scoreSnapshots.userId, userId))
    .orderBy(desc(scoreSnapshots.date))
    .limit(limit ?? 90);

  return rows.map((row) => ({
    date: row.date,
    score: parseFloat(row.score),
    breakdown: row.breakdown as ScoreBreakdown,
  }));
}
