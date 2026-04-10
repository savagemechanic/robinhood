"use client";

import { format, subDays } from "date-fns";
import { Flame } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type ProgressLog = {
  id: string;
  date: string;
  rulesFollowed: Record<string, boolean> | null;
  notes: string | null;
};

interface StreakDisplayProps {
  streak: number;
  recentLogs: ProgressLog[];
  activeRuleIds: string[];
}

export function StreakDisplay({
  streak,
  recentLogs,
  activeRuleIds,
}: StreakDisplayProps) {
  const today = new Date();
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i);
    return {
      date,
      dateStr: format(date, "yyyy-MM-dd"),
      dayLabel: format(date, "EEE"),
      dayNum: format(date, "d"),
    };
  });

  function getDayStatus(dateStr: string): "success" | "missed" | "none" {
    const log = recentLogs.find((l) => l.date === dateStr);
    if (!log || !log.rulesFollowed) return "none";

    if (activeRuleIds.length === 0) return "none";

    const allFollowed = activeRuleIds.every(
      (id) => log.rulesFollowed?.[id] === true
    );
    return allFollowed ? "success" : "missed";
  }

  const statusColors = {
    success: "bg-emerald-500/20 text-emerald-600 ring-emerald-500/30 dark:text-emerald-400",
    missed: "bg-red-500/15 text-red-600 ring-red-500/25 dark:text-red-400",
    none: "bg-muted text-muted-foreground ring-transparent",
  };

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 py-4">
        <div className="flex items-center gap-2">
          <Flame
            className={`size-8 ${
              streak > 0 ? "text-orange-500" : "text-muted-foreground/40"
            }`}
          />
          <div className="text-center">
            <p className="text-3xl font-bold tabular-nums">{streak}</p>
            <p className="text-xs text-muted-foreground">
              {streak === 1 ? "day streak" : "day streak"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {last7Days.map((day) => {
            const status = getDayStatus(day.dateStr);
            return (
              <div key={day.dateStr} className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-muted-foreground">
                  {day.dayLabel}
                </span>
                <div
                  className={`flex size-8 items-center justify-center rounded-full text-xs font-medium ring-1 ${statusColors[status]}`}
                >
                  {day.dayNum}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="size-2.5 rounded-full bg-emerald-500/40" />
            All rules followed
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2.5 rounded-full bg-red-500/30" />
            Missed
          </div>
          <div className="flex items-center gap-1.5">
            <div className="size-2.5 rounded-full bg-muted ring-1 ring-border" />
            No log
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
