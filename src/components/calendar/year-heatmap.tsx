"use client";

import { useMemo, useState, useTransition } from "react";
import {
  format,
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  getDay,
} from "date-fns";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPnl, pnlColor } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import type { DailyPnlRow } from "@/db/queries/calendar";

const DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", ""] as const;
const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

type YearHeatmapProps = {
  initialData: DailyPnlRow[];
  initialYear: number;
  onYearChange: (year: number) => Promise<DailyPnlRow[]>;
};

/**
 * Map a P&L value to a background color class.
 * Uses 5 intensity levels for both positive and negative.
 */
function pnlHeatColor(pnl: number, maxAbsPnl: number): string {
  if (pnl === 0) return "bg-muted-foreground/20";

  const ratio = Math.min(Math.abs(pnl) / (maxAbsPnl || 1), 1);

  if (pnl > 0) {
    if (ratio < 0.2) return "bg-emerald-500/20";
    if (ratio < 0.4) return "bg-emerald-500/40";
    if (ratio < 0.6) return "bg-emerald-500/60";
    if (ratio < 0.8) return "bg-emerald-500/80";
    return "bg-emerald-500";
  }

  if (ratio < 0.2) return "bg-red-500/20";
  if (ratio < 0.4) return "bg-red-500/40";
  if (ratio < 0.6) return "bg-red-500/60";
  if (ratio < 0.8) return "bg-red-500/80";
  return "bg-red-500";
}

type WeekColumn = {
  weekIndex: number;
  days: (Date | null)[];
};

export function YearHeatmap({
  initialData,
  initialYear,
  onYearChange,
}: YearHeatmapProps) {
  const [year, setYear] = useState(initialYear);
  const [dailyData, setDailyData] = useState<DailyPnlRow[]>(initialData);
  const [isPending, startTransition] = useTransition();

  // Lookup map
  const pnlMap = useMemo(() => {
    const map = new Map<string, DailyPnlRow>();
    for (const row of dailyData) {
      map.set(row.date, row);
    }
    return map;
  }, [dailyData]);

  // Max absolute P&L for color scaling
  const maxAbsPnl = useMemo(() => {
    let max = 0;
    for (const row of dailyData) {
      const abs = Math.abs(row.netPnl);
      if (abs > max) max = abs;
    }
    return max;
  }, [dailyData]);

  // Build 53-column × 7-row grid
  // Each column is a week (Mon-Sun). We align to ISO weeks so Monday is row 0.
  const { weeks, monthOffsets } = useMemo(() => {
    const yearStart = startOfYear(new Date(year, 0, 1));
    const yearEnd = endOfYear(new Date(year, 0, 1));
    const allDays = eachDayOfInterval({ start: yearStart, end: yearEnd });

    const weekMap = new Map<number, (Date | null)[]>();
    let minWeekIndex = Infinity;
    let maxWeekIndex = -Infinity;

    for (const day of allDays) {
      // Convert getDay (0=Sun) to Mon=0 index
      let dow = getDay(day) - 1;
      if (dow < 0) dow = 6;

      // Use a continuous week index: week of year, but handle year boundaries
      // by using day-of-year / 7
      const dayOfYear = Math.floor(
        (day.getTime() - yearStart.getTime()) / (24 * 60 * 60 * 1000)
      );
      const weekIndex = Math.floor((dayOfYear + ((getDay(yearStart) + 6) % 7)) / 7);

      if (weekIndex < minWeekIndex) minWeekIndex = weekIndex;
      if (weekIndex > maxWeekIndex) maxWeekIndex = weekIndex;

      if (!weekMap.has(weekIndex)) {
        weekMap.set(weekIndex, Array(7).fill(null));
      }
      weekMap.get(weekIndex)![dow] = day;
    }

    const weeks: WeekColumn[] = [];
    for (let w = minWeekIndex; w <= maxWeekIndex; w++) {
      weeks.push({
        weekIndex: w,
        days: weekMap.get(w) || Array(7).fill(null),
      });
    }

    // Compute month label positions (first week where a month starts)
    const monthOffsets: { label: string; colIndex: number }[] = [];
    const seenMonths = new Set<number>();
    for (let wi = 0; wi < weeks.length; wi++) {
      for (const day of weeks[wi].days) {
        if (day && !seenMonths.has(day.getMonth())) {
          seenMonths.add(day.getMonth());
          monthOffsets.push({
            label: MONTH_LABELS[day.getMonth()],
            colIndex: wi,
          });
        }
      }
    }

    return { weeks, monthOffsets };
  }, [year]);

  // Yearly stats
  const stats = useMemo(() => {
    let totalPnl = 0;
    let tradingDays = 0;
    let winDays = 0;
    let lossDays = 0;
    let totalTrades = 0;

    for (const row of dailyData) {
      totalPnl += row.netPnl;
      tradingDays++;
      totalTrades += row.tradeCount;
      if (row.netPnl > 0) winDays++;
      else if (row.netPnl < 0) lossDays++;
    }

    return { totalPnl, tradingDays, winDays, lossDays, totalTrades };
  }, [dailyData]);

  const navigateYear = (direction: "prev" | "next") => {
    const newYear = direction === "prev" ? year - 1 : year + 1;
    setYear(newYear);
    startTransition(async () => {
      const data = await onYearChange(newYear);
      setDailyData(data);
    });
  };

  const CELL_SIZE = 13; // px
  const CELL_GAP = 3; // px
  const cellStep = CELL_SIZE + CELL_GAP;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigateYear("prev")}
            disabled={isPending}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold min-w-[60px] text-center">
            {year}
          </h2>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigateYear("next")}
            disabled={isPending}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Year Total:</span>
            <span className={cn("font-semibold", pnlColor(stats.totalPnl))}>
              {formatPnl(stats.totalPnl)}
            </span>
          </div>
          <span className="text-muted-foreground/40">|</span>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">
              {stats.tradingDays} days / {stats.totalTrades} trades
            </span>
          </div>
          <span className="text-muted-foreground/40">|</span>
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            <span className="text-emerald-500">{stats.winDays}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <TrendingDown className="h-3.5 w-3.5 text-red-500" />
            <span className="text-red-500">{stats.lossDays}</span>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <Card>
        <CardContent className="overflow-x-auto p-4">
          <div
            className={cn(
              "inline-block",
              isPending && "opacity-50 pointer-events-none"
            )}
          >
            {/* Month labels row */}
            <div className="flex" style={{ marginLeft: 32 }}>
              {monthOffsets.map(({ label, colIndex }, i) => {
                const nextCol =
                  i + 1 < monthOffsets.length
                    ? monthOffsets[i + 1].colIndex
                    : weeks.length;
                const spanCols = nextCol - colIndex;
                return (
                  <div
                    key={label}
                    className="text-xs text-muted-foreground"
                    style={{
                      width: spanCols * cellStep,
                      minWidth: spanCols * cellStep,
                    }}
                  >
                    {label}
                  </div>
                );
              })}
            </div>

            {/* Grid: day labels + cells */}
            <TooltipProvider>
              <div className="flex gap-0 mt-1">
                {/* Day-of-week labels */}
                <div
                  className="flex flex-col justify-between shrink-0"
                  style={{ width: 28, height: 7 * cellStep - CELL_GAP }}
                >
                  {DAY_LABELS.map((label, i) => (
                    <div
                      key={i}
                      className="text-[10px] text-muted-foreground leading-none flex items-center"
                      style={{ height: CELL_SIZE }}
                    >
                      {label}
                    </div>
                  ))}
                </div>

                {/* Week columns */}
                <div className="flex gap-[3px]">
                  {weeks.map((week) => (
                    <div key={week.weekIndex} className="flex flex-col gap-[3px]">
                      {week.days.map((day, dayIndex) => {
                        if (!day) {
                          return (
                            <div
                              key={`empty-${dayIndex}`}
                              style={{
                                width: CELL_SIZE,
                                height: CELL_SIZE,
                              }}
                            />
                          );
                        }

                        const dateStr = format(day, "yyyy-MM-dd");
                        const row = pnlMap.get(dateStr);
                        const hasTrades = !!row;

                        return (
                          <Tooltip key={dateStr}>
                            <TooltipTrigger
                              render={
                                <div
                                  className={cn(
                                    "rounded-sm transition-colors",
                                    hasTrades
                                      ? pnlHeatColor(row.netPnl, maxAbsPnl)
                                      : "bg-muted/40"
                                  )}
                                  style={{
                                    width: CELL_SIZE,
                                    height: CELL_SIZE,
                                  }}
                                />
                              }
                            />
                            <TooltipContent side="top">
                              <div className="text-xs">
                                <div className="font-medium">
                                  {format(day, "EEE, MMM d, yyyy")}
                                </div>
                                {hasTrades ? (
                                  <div className="mt-0.5">
                                    <span className={pnlColor(row.netPnl)}>
                                      {formatPnl(row.netPnl)}
                                    </span>
                                    <span className="text-muted-foreground ml-1">
                                      ({row.tradeCount} trade
                                      {row.tradeCount !== 1 ? "s" : ""})
                                    </span>
                                  </div>
                                ) : (
                                  <div className="text-muted-foreground mt-0.5">
                                    No trades
                                  </div>
                                )}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </TooltipProvider>

            {/* Legend */}
            <div className="flex items-center gap-2 mt-3 text-[10px] text-muted-foreground">
              <span>Loss</span>
              <div className="flex gap-[2px]">
                <div
                  className="rounded-sm bg-red-500"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-red-500/60"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-red-500/20"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-muted/40"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-emerald-500/20"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-emerald-500/60"
                  style={{ width: 10, height: 10 }}
                />
                <div
                  className="rounded-sm bg-emerald-500"
                  style={{ width: 10, height: 10 }}
                />
              </div>
              <span>Profit</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
