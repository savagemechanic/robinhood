import { db } from "@/db";
import { journalEntries, trades } from "@/db/schema";
import { eq, and, gte, lte, sql, asc, desc } from "drizzle-orm";

export interface JournalForDate {
  entry: {
    id: string;
    date: string;
    premarketPlan: string | null;
    watchlist: string[] | null;
    whatIDidGreat: string | null;
    mistakesMade: string | null;
    reinforcements: string | null;
    recap: string | null;
    mood: string | null;
  } | null;
  dayTrades: {
    id: string;
    symbol: string;
    side: string;
    netPnl: number;
  }[];
  dayPnl: number;
}

export interface JournalListItem {
  id: string;
  date: string;
  mood: string | null;
  recap: string | null;
  dayPnl: number;
  tradeCount: number;
}

export async function getJournalForDate(userId: string, date: string): Promise<JournalForDate> {
  const entry = await db.query.journalEntries.findFirst({
    where: and(eq(journalEntries.userId, userId), eq(journalEntries.date, date)),
  });

  const dayTrades = await db
    .select({
      id: trades.id,
      symbol: trades.symbol,
      side: trades.side,
      netPnl: trades.netPnl,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.tradeDate, date), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .orderBy(asc(trades.entryDate));

  const mappedTrades = dayTrades.map((t) => ({
    id: t.id,
    symbol: t.symbol,
    side: t.side,
    netPnl: parseFloat(t.netPnl ?? "0"),
  }));

  return {
    entry: entry
      ? {
          id: entry.id,
          date: entry.date,
          premarketPlan: entry.premarketPlan,
          watchlist: entry.watchlist as string[] | null,
          whatIDidGreat: entry.whatIDidGreat,
          mistakesMade: entry.mistakesMade,
          reinforcements: entry.reinforcements,
          recap: entry.recap,
          mood: entry.mood,
        }
      : null,
    dayTrades: mappedTrades,
    dayPnl: mappedTrades.reduce((sum, t) => sum + t.netPnl, 0),
  };
}

export async function getJournalList(userId: string, year: number, month: number): Promise<JournalListItem[]> {
  const startDate = `${year}-${String(month).padStart(2, "0")}-01`;
  const endMonth = month === 12 ? 1 : month + 1;
  const endYear = month === 12 ? year + 1 : year;
  const endDate = `${endYear}-${String(endMonth).padStart(2, "0")}-01`;

  const entries = await db
    .select()
    .from(journalEntries)
    .where(
      and(
        eq(journalEntries.userId, userId),
        gte(journalEntries.date, startDate),
        lte(journalEntries.date, endDate)
      )
    )
    .orderBy(desc(journalEntries.date));

  const dailyPnl = await db
    .select({
      date: trades.tradeDate,
      totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      count: sql<number>`COUNT(*)::int`,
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
    .groupBy(trades.tradeDate);

  const pnlMap = new Map(dailyPnl.map((d) => [d.date, { pnl: parseFloat(d.totalPnl), count: d.count }]));

  return entries.map((e) => {
    const dayData = pnlMap.get(e.date);
    return {
      id: e.id,
      date: e.date,
      mood: e.mood,
      recap: e.recap,
      dayPnl: dayData?.pnl ?? 0,
      tradeCount: dayData?.count ?? 0,
    };
  });
}
