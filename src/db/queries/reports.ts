import { db } from "@/db";
import {
  trades,
  tradeTags,
  tags,
  tagCategories,
  tradePlaybooks,
  playbooks,
} from "@/db/schema";
import { eq, and, sql, asc, desc } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Symbol Report
// ---------------------------------------------------------------------------
export async function getSymbolReport(
  userId: string
): Promise<
  Array<{
    symbol: string;
    totalTrades: number;
    wins: number;
    losses: number;
    totalPnl: number;
    avgPnl: number;
    winRate: number;
  }>
> {
  const rows = await db
    .select({
      symbol: trades.symbol,
      totalTrades: sql<number>`COUNT(*)::int`,
      wins: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0)`,
      losses: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0)`,
      totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      avgPnl: sql<string>`COALESCE(AVG(CAST(${trades.netPnl} AS numeric)), 0)::text`,
    })
    .from(trades)
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .groupBy(trades.symbol)
    .orderBy(desc(sql`SUM(CAST(${trades.netPnl} AS numeric))`));

  return rows.map((r) => {
    const total = r.totalTrades;
    const wins = r.wins;
    return {
      symbol: r.symbol,
      totalTrades: total,
      wins,
      losses: r.losses,
      totalPnl: parseFloat(r.totalPnl),
      avgPnl: parseFloat(r.avgPnl),
      winRate: total > 0 ? (wins / total) * 100 : 0,
    };
  });
}

// ---------------------------------------------------------------------------
// Day & Time Report
// ---------------------------------------------------------------------------
const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export async function getDayTimeReport(userId: string): Promise<{
  byDayOfWeek: Array<{
    day: number;
    dayName: string;
    totalPnl: number;
    avgPnl: number;
    count: number;
  }>;
  byHour: Array<{
    hour: number;
    totalPnl: number;
    avgPnl: number;
    count: number;
  }>;
}> {
  const closedFilter = and(
    eq(trades.userId, userId),
    eq(trades.status, "closed"),
    eq(trades.isBacktest, false)
  );

  const [dayRows, hourRows] = await Promise.all([
    db
      .select({
        day: sql<number>`EXTRACT(DOW FROM ${trades.entryDate})::int`,
        totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
        avgPnl: sql<string>`COALESCE(AVG(CAST(${trades.netPnl} AS numeric)), 0)::text`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(trades)
      .where(closedFilter)
      .groupBy(sql`EXTRACT(DOW FROM ${trades.entryDate})`)
      .orderBy(asc(sql`EXTRACT(DOW FROM ${trades.entryDate})`)),

    db
      .select({
        hour: sql<number>`EXTRACT(HOUR FROM ${trades.entryDate})::int`,
        totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
        avgPnl: sql<string>`COALESCE(AVG(CAST(${trades.netPnl} AS numeric)), 0)::text`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(trades)
      .where(closedFilter)
      .groupBy(sql`EXTRACT(HOUR FROM ${trades.entryDate})`)
      .orderBy(asc(sql`EXTRACT(HOUR FROM ${trades.entryDate})`)),
  ]);

  return {
    byDayOfWeek: dayRows.map((r) => ({
      day: r.day,
      dayName: DAY_NAMES[r.day] ?? `Day ${r.day}`,
      totalPnl: parseFloat(r.totalPnl),
      avgPnl: parseFloat(r.avgPnl),
      count: r.count,
    })),
    byHour: hourRows.map((r) => ({
      hour: r.hour,
      totalPnl: parseFloat(r.totalPnl),
      avgPnl: parseFloat(r.avgPnl),
      count: r.count,
    })),
  };
}

// ---------------------------------------------------------------------------
// Tags Report
// ---------------------------------------------------------------------------
export async function getTagsReport(
  userId: string
): Promise<
  Array<{
    tagId: string;
    tagName: string;
    categoryName: string;
    color: string;
    totalTrades: number;
    wins: number;
    losses: number;
    totalPnl: number;
    winRate: number;
  }>
> {
  const rows = await db
    .select({
      tagId: tags.id,
      tagName: tags.name,
      categoryName: tagCategories.name,
      color: sql<string>`COALESCE(${tags.color}, ${tagCategories.color}, '#6b7280')`,
      totalTrades: sql<number>`COUNT(*)::int`,
      wins: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0)`,
      losses: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0)`,
      totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
    })
    .from(tradeTags)
    .innerJoin(trades, eq(tradeTags.tradeId, trades.id))
    .innerJoin(tags, eq(tradeTags.tagId, tags.id))
    .innerJoin(tagCategories, eq(tags.categoryId, tagCategories.id))
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .groupBy(tags.id, tags.name, tagCategories.name, tags.color, tagCategories.color)
    .orderBy(desc(sql`SUM(CAST(${trades.netPnl} AS numeric))`));

  return rows.map((r) => {
    const total = r.totalTrades;
    const wins = r.wins;
    return {
      tagId: r.tagId,
      tagName: r.tagName,
      categoryName: r.categoryName,
      color: r.color,
      totalTrades: total,
      wins,
      losses: r.losses,
      totalPnl: parseFloat(r.totalPnl),
      winRate: total > 0 ? (wins / total) * 100 : 0,
    };
  });
}

// ---------------------------------------------------------------------------
// Risk Report
// ---------------------------------------------------------------------------
const R_BUCKETS = [
  { label: "<-3R", min: -Infinity, max: -3 },
  { label: "-3R to -2R", min: -3, max: -2 },
  { label: "-2R to -1R", min: -2, max: -1 },
  { label: "-1R to 0R", min: -1, max: 0 },
  { label: "0R to 1R", min: 0, max: 1 },
  { label: "1R to 2R", min: 1, max: 2 },
  { label: "2R to 3R", min: 2, max: 3 },
  { label: ">3R", min: 3, max: Infinity },
];

export async function getRiskReport(userId: string): Promise<{
  rMultipleDistribution: Array<{ bucket: string; count: number }>;
  avgRMultiple: number;
  drawdownCurve: Array<{ date: string; drawdown: number }>;
}> {
  const closedFilter = and(
    eq(trades.userId, userId),
    eq(trades.status, "closed"),
    eq(trades.isBacktest, false)
  );

  const [rRows, pnlRows] = await Promise.all([
    // Fetch all R-multiples for bucketing
    db
      .select({
        rMultiple: sql<string>`CAST(${trades.rMultiple} AS numeric)::text`,
      })
      .from(trades)
      .where(
        and(
          closedFilter,
          sql`${trades.rMultiple} IS NOT NULL`
        )
      ),

    // Daily P&L for drawdown curve
    db
      .select({
        date: trades.tradeDate,
        dailyPnl: sql<string>`SUM(CAST(${trades.netPnl} AS numeric))::text`,
      })
      .from(trades)
      .where(closedFilter)
      .groupBy(trades.tradeDate)
      .orderBy(asc(trades.tradeDate)),
  ]);

  // Bucket R-multiples
  const rValues = rRows.map((r) => parseFloat(r.rMultiple));
  const distribution = R_BUCKETS.map((bucket) => ({
    bucket: bucket.label,
    count: rValues.filter(
      (v) => v >= bucket.min && v < bucket.max
    ).length,
  }));

  const avgR =
    rValues.length > 0
      ? rValues.reduce((sum, v) => sum + v, 0) / rValues.length
      : 0;

  // Compute drawdown curve
  let cumulative = 0;
  let peak = 0;
  const drawdownCurve = pnlRows.map((row) => {
    cumulative += parseFloat(row.dailyPnl);
    if (cumulative > peak) peak = cumulative;
    const drawdown = peak - cumulative;
    return { date: row.date, drawdown: -drawdown }; // negative to show drawdown below zero
  });

  return {
    rMultipleDistribution: distribution,
    avgRMultiple: avgR,
    drawdownCurve,
  };
}

// ---------------------------------------------------------------------------
// Playbook Report
// ---------------------------------------------------------------------------
export async function getPlaybookReport(
  userId: string
): Promise<
  Array<{
    playbookId: string;
    playbookName: string;
    totalTrades: number;
    wins: number;
    losses: number;
    totalPnl: number;
    winRate: number;
    avgRMultiple: number;
  }>
> {
  const rows = await db
    .select({
      playbookId: playbooks.id,
      playbookName: playbooks.name,
      totalTrades: sql<number>`COUNT(*)::int`,
      wins: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) > 0)`,
      losses: sql<number>`COUNT(*) FILTER (WHERE CAST(${trades.netPnl} AS numeric) < 0)`,
      totalPnl: sql<string>`COALESCE(SUM(CAST(${trades.netPnl} AS numeric)), 0)::text`,
      avgRMultiple: sql<string>`COALESCE(AVG(CAST(${trades.rMultiple} AS numeric)), 0)::text`,
    })
    .from(tradePlaybooks)
    .innerJoin(trades, eq(tradePlaybooks.tradeId, trades.id))
    .innerJoin(playbooks, eq(tradePlaybooks.playbookId, playbooks.id))
    .where(and(eq(trades.userId, userId), eq(trades.status, "closed"), eq(trades.isBacktest, false)))
    .groupBy(playbooks.id, playbooks.name)
    .orderBy(desc(sql`SUM(CAST(${trades.netPnl} AS numeric))`));

  return rows.map((r) => {
    const total = r.totalTrades;
    const wins = r.wins;
    return {
      playbookId: r.playbookId,
      playbookName: r.playbookName,
      totalTrades: total,
      wins,
      losses: r.losses,
      totalPnl: parseFloat(r.totalPnl),
      winRate: total > 0 ? (wins / total) * 100 : 0,
      avgRMultiple: parseFloat(r.avgRMultiple),
    };
  });
}
