import { db } from "@/db";
import { trades } from "@/db/schema";
import { eq, and, sql, asc } from "drizzle-orm";

export async function getDashboardStats(userId: string) {
  const result = await db
    .select({
      totalTrades: sql<number>`COUNT(*)::int`,
      totalWins: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0)`,
      totalLosses: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0)`,
      totalNetPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      avgWin: sql<string>`COALESCE(AVG(CAST(${trades.netPnl} AS numeric)) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0), 0)::text`,
      avgLoss: sql<string>`COALESCE(AVG(CAST(${trades.netPnl} AS numeric)) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0), 0)::text`,
      grossWins: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0), 0)::text`,
      grossLosses: sql<string>`COALESCE(SUM(ABS(CAST(${trades.netPnl} AS numeric))) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0), 0)::text`,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)));

  const s = result[0];
  const totalTrades = s.totalTrades;
  const totalWins = s.totalWins;
  const grossWins = parseFloat(s.grossWins);
  const grossLosses = parseFloat(s.grossLosses);

  return {
    totalTrades,
    totalWins,
    totalLosses: s.totalLosses,
    winRate: totalTrades > 0 ? (totalWins / totalTrades) * 100 : 0,
    totalNetPnl: parseFloat(s.totalNetPnl),
    avgWin: parseFloat(s.avgWin),
    avgLoss: parseFloat(s.avgLoss),
    profitFactor: grossLosses > 0 ? grossWins / grossLosses : 0,
  };
}

export async function getEquityCurve(userId: string) {
  const result = await db
    .select({
      date: trades.tradeDate,
      dailyPnl: sql<string>`SUM(CAST(${trades.netPnl} AS numeric))::text`,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .groupBy(trades.tradeDate)
    .orderBy(asc(trades.tradeDate));

  let cumulative = 0;
  return result.map((row) => {
    cumulative += parseFloat(row.dailyPnl);
    return { date: row.date, cumulativePnl: cumulative };
  });
}

export async function getRunningPnl(userId: string) {
  const result = await db
    .select({ id: trades.id, symbol: trades.symbol, netPnl: trades.netPnl, tradeDate: trades.tradeDate })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .orderBy(asc(trades.entryDate))
    .limit(100);

  return result.map((r) => ({
    tradeId: r.id,
    symbol: r.symbol,
    netPnl: parseFloat(r.netPnl ?? "0"),
    tradeDate: r.tradeDate,
  }));
}

export async function getPnlByHour(userId: string) {
  const result = await db
    .select({
      hour: sql<number>`EXTRACT(HOUR FROM ${trades.entryDate})::int`,
      totalPnl: sql<string>`SUM(CAST(${trades.netPnl} AS numeric))::text`,
      count: sql<number>`COUNT(*)::int`,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .groupBy(sql`EXTRACT(HOUR FROM ${trades.entryDate})`)
    .orderBy(sql`EXTRACT(HOUR FROM ${trades.entryDate})`);

  return result.map((r) => ({ hour: r.hour, totalPnl: parseFloat(r.totalPnl), count: r.count }));
}

export async function getWinLossDistribution(userId: string) {
  const result = await db
    .select({
      wins: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0)`,
      losses: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0)`,
      breakeven: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) = 0 OR ${trades.netPnl} IS NULL)`,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)));

  return result[0];
}
