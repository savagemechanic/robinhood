import { db } from "@/db";
import { trades, tradeExecutions, tradeTags, tags, tagCategories, tradePlaybooks, playbooks, tradeScreenshots } from "@/db/schema";
import { eq, and, gte, lte, desc, asc, sql, count } from "drizzle-orm";

export interface TradeFilters {
  dateFrom?: string;
  dateTo?: string;
  symbol?: string;
  side?: "long" | "short";
  status?: "open" | "closed" | "partial";
  assetType?: string;
  result?: "win" | "loss";
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export async function getTradesForUser(userId: string, filters: TradeFilters = {}) {
  const conditions = [
    eq(trades.userId, userId),
    eq(trades.isBacktest, false),
  ];

  if (filters.dateFrom) conditions.push(gte(trades.tradeDate, filters.dateFrom));
  if (filters.dateTo) conditions.push(lte(trades.tradeDate, filters.dateTo));
  if (filters.symbol) conditions.push(eq(trades.symbol, filters.symbol));
  if (filters.side) conditions.push(eq(trades.side, filters.side));
  if (filters.status) conditions.push(eq(trades.status, filters.status));
  if (filters.result === "win") conditions.push(sql`CAST(${trades.netPnl} AS numeric) > 0`);
  if (filters.result === "loss") conditions.push(sql`CAST(${trades.netPnl} AS numeric) < 0`);

  const orderFn = filters.sortOrder === "asc" ? asc : desc;

  return db
    .select()
    .from(trades)
    .where(and(...conditions))
    .orderBy(orderFn(trades.tradeDate))
    .limit(filters.limit ?? 50)
    .offset(filters.offset ?? 0);
}

export async function getTradeById(userId: string, tradeId: string) {
  return db.query.trades.findFirst({
    where: and(
      eq(trades.id, tradeId),
      eq(trades.userId, userId),
      eq(trades.isBacktest, false)
    ),
    with: {
      executions: { orderBy: [asc(tradeExecutions.executedAt)] },
      tradeTags: { with: { tag: { with: { category: true } } } },
      tradePlaybooks: { with: { playbook: true } },
      screenshots: { orderBy: [asc(tradeScreenshots.sortOrder)] },
    },
  });
}

export async function getTradeCount(userId: string) {
  const result = await db
    .select({ count: count() })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.isBacktest, false)));
  return result[0].count;
}
