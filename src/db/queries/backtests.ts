import { db } from "@/db";
import { backtests, trades, playbooks, tradingAccounts } from "@/db/schema";
import { eq, and, sql, desc, asc } from "drizzle-orm";
import type { TradeForAnalytics } from "@/lib/analytics/types";

export interface BacktestListItem {
  id: string;
  name: string;
  description: string | null;
  status: "in_progress" | "completed" | "archived";
  playbookId: string | null;
  playbookName: string | null;
  startDate: string | null;
  endDate: string | null;
  startingBalance: string;
  tradeCount: number;
  totalNetPnl: number;
  createdAt: Date;
}

export async function getBacktestsForUser(
  userId: string
): Promise<BacktestListItem[]> {
  const rows = await db
    .select({
      id: backtests.id,
      name: backtests.name,
      description: backtests.description,
      status: backtests.status,
      playbookId: backtests.playbookId,
      playbookName: playbooks.name,
      startDate: backtests.startDate,
      endDate: backtests.endDate,
      startingBalance: backtests.startingBalance,
      createdAt: backtests.createdAt,
      tradeCount: sql<number>`COUNT(${trades.id})::int`,
      totalNetPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
    })
    .from(backtests)
    .leftJoin(playbooks, eq(backtests.playbookId, playbooks.id))
    .leftJoin(trades, eq(trades.backtestId, backtests.id))
    .where(eq(backtests.userId, userId))
    .groupBy(backtests.id, playbooks.name)
    .orderBy(desc(backtests.createdAt));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    status: r.status,
    playbookId: r.playbookId,
    playbookName: r.playbookName,
    startDate: r.startDate,
    endDate: r.endDate,
    startingBalance: r.startingBalance,
    tradeCount: r.tradeCount,
    totalNetPnl: parseFloat(r.totalNetPnl),
    createdAt: r.createdAt,
  }));
}

export interface BacktestDetail {
  id: string;
  name: string;
  description: string | null;
  status: "in_progress" | "completed" | "archived";
  playbookId: string | null;
  playbookName: string | null;
  accountId: string | null;
  accountName: string | null;
  assetType: string | null;
  instruments: string | null;
  startDate: string | null;
  endDate: string | null;
  startingBalance: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export async function getBacktestById(
  userId: string,
  id: string
): Promise<BacktestDetail | null> {
  const rows = await db
    .select({
      id: backtests.id,
      name: backtests.name,
      description: backtests.description,
      status: backtests.status,
      playbookId: backtests.playbookId,
      playbookName: playbooks.name,
      accountId: backtests.accountId,
      accountName: tradingAccounts.name,
      assetType: backtests.assetType,
      instruments: backtests.instruments,
      startDate: backtests.startDate,
      endDate: backtests.endDate,
      startingBalance: backtests.startingBalance,
      notes: backtests.notes,
      createdAt: backtests.createdAt,
      updatedAt: backtests.updatedAt,
    })
    .from(backtests)
    .leftJoin(playbooks, eq(backtests.playbookId, playbooks.id))
    .leftJoin(tradingAccounts, eq(backtests.accountId, tradingAccounts.id))
    .where(and(eq(backtests.id, id), eq(backtests.userId, userId)))
    .limit(1);

  return rows[0] ?? null;
}

export async function getBacktestTrades(
  userId: string,
  backtestId: string
): Promise<TradeForAnalytics[]> {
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
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.backtestId, backtestId),
        eq(trades.isBacktest, true)
      )
    )
    .orderBy(asc(trades.entryDate));

  return rows as TradeForAnalytics[];
}

export interface BacktestTradeRow {
  id: string;
  symbol: string;
  side: "long" | "short";
  status: "open" | "closed" | "partial";
  entryPrice: string;
  exitPrice: string | null;
  quantity: string;
  entryDate: Date;
  exitDate: Date | null;
  tradeDate: string;
  netPnl: string | null;
  rMultiple: string | null;
  notes: string | null;
}

export async function getBacktestTradeRows(
  userId: string,
  backtestId: string
): Promise<BacktestTradeRow[]> {
  const rows = await db
    .select({
      id: trades.id,
      symbol: trades.symbol,
      side: trades.side,
      status: trades.status,
      entryPrice: trades.entryPrice,
      exitPrice: trades.exitPrice,
      quantity: trades.quantity,
      entryDate: trades.entryDate,
      exitDate: trades.exitDate,
      tradeDate: trades.tradeDate,
      netPnl: trades.netPnl,
      rMultiple: trades.rMultiple,
      notes: trades.notes,
    })
    .from(trades)
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.backtestId, backtestId),
        eq(trades.isBacktest, true)
      )
    )
    .orderBy(desc(trades.entryDate));

  return rows;
}

export async function getBacktestEquityCurve(
  userId: string,
  backtestId: string,
  startingBalance: number
): Promise<Array<{ date: string; equity: number }>> {
  const rows = await db
    .select({
      date: trades.tradeDate,
      dailyPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
    })
    .from(trades)
    .where(
      and(
        eq(trades.userId, userId),
        eq(trades.backtestId, backtestId),
        eq(trades.isBacktest, true),
        eq(trades.status, "closed")
      )
    )
    .groupBy(trades.tradeDate)
    .orderBy(asc(trades.tradeDate));

  let equity = startingBalance;
  return rows.map((row) => {
    equity += parseFloat(row.dailyPnl);
    return { date: row.date, equity };
  });
}
