import { db } from "@/db";
import { trades } from "@/db/schema";
import { eq, and, gte, lte, sql, asc } from "drizzle-orm";

export interface DailyPnlRow {
  date: string;
  netPnl: number;
  tradeCount: number;
}

export interface DayTrade {
  id: string;
  symbol: string;
  side: "long" | "short";
  netPnl: number;
}

export async function getDailyPnl(userId: string, year: number, month: number): Promise<DailyPnlRow[]> {
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endMonth = month === 12 ? 1 : month + 1;
  const endYear = month === 12 ? year + 1 : year;
  const endDate = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;

  const result = await db
    .select({
      date: trades.tradeDate,
      netPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      tradeCount: sql<number>`COUNT(*)::int`,
    })
    .from(trades)
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.status, "closed"),
        eq(trades.isBacktest, false),
        gte(trades.tradeDate, startDate),
        lte(trades.tradeDate, endDate)
      )
    )
    .groupBy(trades.tradeDate)
    .orderBy(asc(trades.tradeDate));

  return result.map((r) => ({
    date: r.date,
    netPnl: parseFloat(r.netPnl),
    tradeCount: r.tradeCount,
  }));
}

export async function getYearlyPnl(userId: string, year: number): Promise<DailyPnlRow[]> {
  const startDate = `${year}-01-01`;
  const endDate = `${year + 1}-01-01`;

  const result = await db
    .select({
      date: trades.tradeDate,
      netPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      tradeCount: sql<number>`COUNT(*)::int`,
    })
    .from(trades)
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.status, "closed"),
        eq(trades.isBacktest, false),
        gte(trades.tradeDate, startDate),
        lte(trades.tradeDate, endDate)
      )
    )
    .groupBy(trades.tradeDate)
    .orderBy(asc(trades.tradeDate));

  return result.map((r) => ({
    date: r.date,
    netPnl: parseFloat(r.netPnl),
    tradeCount: r.tradeCount,
  }));
}

export async function getDayTrades(userId: string, date: string): Promise<DayTrade[]> {
  const result = await db
    .select({
      id: trades.id,
      symbol: trades.symbol,
      side: trades.side,
      netPnl: trades.netPnl,
    })
    .from(trades)
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.tradeDate, date),
        eq(trades.status, "closed"),
        eq(trades.isBacktest, false)
      )
    )
    .orderBy(asc(trades.entryDate));

  return result.map((r) => ({
    id: r.id,
    symbol: r.symbol,
    side: r.side,
    netPnl: parseFloat(r.netPnl ?? "0"),
  }));
}
