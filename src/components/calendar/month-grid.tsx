"use client";

import { useState, useMemo, useCallback, useTransition } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPnl, pnlColor } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { DailyPnlRow, DayTrade } from "@/db/queries/calendar";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

type MonthGridProps = {
  initialData: DailyPnlRow[];
  initialYear: number;
  initialMonth: number;
  onMonthChange: (year: number, month: number) => Promise<DailyPnlRow[]>;
  onDayClick: (date: string) => Promise<DayTrade[]>;
};

function cellBg(pnl: number | undefined): string {
  if (pnl === undefined) return "bg-muted/30";
  if (pnl > 0) return "bg-emerald-500/15 hover:bg-emerald-500/25";
  if (pnl < 0) return "bg-red-500/15 hover:bg-red-500/25";
  return "bg-muted/40 hover:bg-muted/60";
}

function cellBorder(pnl: number | undefined): string {
  if (pnl === undefined) return "border-transparent";
  if (pnl > 0) return "border-emerald-500/30";
  if (pnl < 0) return "border-red-500/30";
  return "border-muted-foreground/20";
}

export function MonthGrid({
  initialData,
  initialYear,
  initialMonth,
  onMonthChange,
  onDayClick,
}: MonthGridProps) {
  const [currentDate, setCurrentDate] = useState(
    new Date(initialYear, initialMonth - 1, 1)
  );
  const [dailyData, setDailyData] = useState<DailyPnlRow[]>(initialData);
  const [isPending, startTransition] = useTransition();

  // Day detail dialog
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dayTrades, setDayTrades] = useState<DayTrade[]>([]);
  const [isLoadingTrades, setIsLoadingTrades] = useState(false);

  // Build lookup: date string -> DailyPnlRow
  const pnlMap = useMemo(() => {
    const map = new Map<string, DailyPnlRow>();
    for (const row of dailyData) {
      map.set(row.date, row);
    }
    return map;
  }, [dailyData]);

  // Calendar grid cells
  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    // getDay: 0=Sun, 1=Mon ... 6=Sat. We want Mon=0.
    let startDow = getDay(monthStart) - 1;
    if (startDow < 0) startDow = 6; // Sunday becomes 6

    // Leading empty cells
    const leadingBlanks = Array.from({ length: startDow }, () => null);
    return [...leadingBlanks, ...days];
  }, [currentDate]);

  // Monthly stats
  const stats = useMemo(() => {
    let totalPnl = 0;
    let tradingDays = 0;
    let winDays = 0;
    let lossDays = 0;

    for (const row of dailyData) {
      totalPnl += row.netPnl;
      tradingDays++;
      if (row.netPnl > 0) winDays++;
      else if (row.netPnl < 0) lossDays++;
    }

    return { totalPnl, tradingDays, winDays, lossDays };
  }, [dailyData]);

  const navigateMonth = useCallback(
    (direction: "prev" | "next") => {
      const newDate =
        direction === "prev"
          ? subMonths(currentDate, 1)
          : addMonths(currentDate, 1);
      setCurrentDate(newDate);

      const year = newDate.getFullYear();
      const month = newDate.getMonth() + 1;
      startTransition(async () => {
        const data = await onMonthChange(year, month);
        setDailyData(data);
      });
    },
    [currentDate, onMonthChange]
  );

  const handleDayClick = useCallback(
    async (dateStr: string) => {
      const row = pnlMap.get(dateStr);
      if (!row) return; // No trades on this day

      setSelectedDate(dateStr);
      setIsLoadingTrades(true);
      try {
        const trades = await onDayClick(dateStr);
        setDayTrades(trades);
      } finally {
        setIsLoadingTrades(false);
      }
    },
    [pnlMap, onDayClick]
  );

  return (
    <div className="space-y-4">
      {/* Header: navigation + stats */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigateMonth("prev")}
            disabled={isPending}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-lg font-semibold min-w-[160px] text-center">
            {format(currentDate, "MMMM yyyy")}
          </h2>
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => navigateMonth("next")}
            disabled={isPending}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Total:</span>
            <span className={cn("font-semibold", pnlColor(stats.totalPnl))}>
              {formatPnl(stats.totalPnl)}
            </span>
          </div>
          <span className="text-muted-foreground/40">|</span>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">{stats.tradingDays} days</span>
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

      {/* Calendar grid */}
      <Card>
        <CardContent className="p-2 sm:p-4">
          <div
            className={cn(
              "grid grid-cols-7 gap-1",
              isPending && "opacity-50 pointer-events-none"
            )}
          >
            {/* Weekday headers */}
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-xs font-medium text-muted-foreground"
              >
                {day}
              </div>
            ))}

            {/* Day cells */}
            {calendarDays.map((day, i) => {
              if (!day) {
                return <div key={`blank-${i}`} className="aspect-square" />;
              }

              const dateStr = format(day, "yyyy-MM-dd");
              const row = pnlMap.get(dateStr);
              const hasTrades = !!row;
              const pnl = row?.netPnl;
              const today = isToday(day);

              return (
                <button
                  key={dateStr}
                  onClick={() => handleDayClick(dateStr)}
                  disabled={!hasTrades}
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-lg border p-1 transition-colors aspect-square",
                    cellBg(pnl),
                    cellBorder(pnl),
                    hasTrades && "cursor-pointer",
                    !hasTrades && "cursor-default opacity-60",
                    today && "ring-2 ring-foreground/20"
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-medium",
                      today && "font-bold",
                      hasTrades ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {format(day, "d")}
                  </span>
                  {hasTrades && (
                    <span
                      className={cn(
                        "text-[10px] font-semibold leading-none mt-0.5",
                        pnlColor(pnl)
                      )}
                    >
                      {formatPnl(pnl)}
                    </span>
                  )}
                  {hasTrades && row.tradeCount > 0 && (
                    <span className="text-[9px] text-muted-foreground mt-0.5">
                      {row.tradeCount} trade{row.tradeCount !== 1 ? "s" : ""}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Day detail dialog */}
      <Dialog
        open={selectedDate !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedDate(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {selectedDate
                ? format(new Date(selectedDate + "T12:00:00"), "EEEE, MMMM d, yyyy")
                : ""}
            </DialogTitle>
            <DialogDescription>
              {selectedDate && pnlMap.get(selectedDate) && (
                <span className="flex items-center gap-2">
                  <span className={cn("font-semibold", pnlColor(pnlMap.get(selectedDate)!.netPnl))}>
                    {formatPnl(pnlMap.get(selectedDate)!.netPnl)}
                  </span>
                  <span className="text-muted-foreground">
                    from {pnlMap.get(selectedDate)!.tradeCount} trade
                    {pnlMap.get(selectedDate)!.tradeCount !== 1 ? "s" : ""}
                  </span>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 max-h-80 overflow-y-auto">
            {isLoadingTrades ? (
              <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                Loading trades...
              </div>
            ) : dayTrades.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                No trades found.
              </div>
            ) : (
              dayTrades.map((trade) => (
                <div
                  key={trade.id}
                  className="flex items-center justify-between rounded-lg border px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{trade.symbol}</span>
                    <Badge
                      variant={trade.side === "long" ? "default" : "destructive"}
                      className="text-[10px] h-4"
                    >
                      {trade.side.toUpperCase()}
                    </Badge>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      pnlColor(trade.netPnl)
                    )}
                  >
                    {formatPnl(trade.netPnl)}
                  </span>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
