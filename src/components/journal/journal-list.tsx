"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth } from "date-fns";
import {
  Smile,
  SmilePlus,
  Meh,
  Frown,
  Angry,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { JournalListItem } from "@/db/queries/journal";
import type { Mood } from "@/validations/journal";

const MOOD_ICONS: Record<Mood, { icon: typeof Smile; color: string }> = {
  great: { icon: SmilePlus, color: "text-emerald-500" },
  good: { icon: Smile, color: "text-green-500" },
  neutral: { icon: Meh, color: "text-yellow-500" },
  bad: { icon: Frown, color: "text-orange-500" },
  terrible: { icon: Angry, color: "text-red-500" },
};

function MoodIcon({ mood }: { mood: Mood | null }) {
  if (!mood) return <span className="size-5 rounded-full bg-muted" />;
  const { icon: Icon, color } = MOOD_ICONS[mood];
  return <Icon className={cn("size-5", color)} />;
}

function formatPnl(value: number): string {
  const formatted = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return value >= 0 ? `+$${formatted}` : `-$${formatted}`;
}

type Props = {
  entries: JournalListItem[];
  year: number;
  month: number;
};

export function JournalList({ entries, year, month }: Props) {
  const router = useRouter();

  const currentDate = useMemo(() => new Date(year, month - 1, 1), [year, month]);

  const navigateMonth = useCallback(
    (delta: number) => {
      const target = new Date(year, month - 1 + delta, 1);
      const y = target.getFullYear();
      const m = target.getMonth() + 1;
      router.push(`/journal?year=${y}&month=${m}`);
    },
    [year, month, router]
  );

  const entryMap = useMemo(() => {
    const map = new Map<string, JournalListItem>();
    for (const e of entries) {
      map.set(e.date, e);
    }
    return map;
  }, [entries]);

  // Mini calendar data
  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const days = eachDayOfInterval({ start, end });
    // Pad start with empty slots for alignment (Sunday = 0)
    const startDow = getDay(start);
    return { days, startPadding: startDow };
  }, [currentDate]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_280px]">
      {/* Entries list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <h2 className="text-lg font-semibold">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <Button
            size="sm"
            render={<Link href={`/journal/${format(new Date(), "yyyy-MM-dd")}`} />}
          >
            Today&#39;s Journal
          </Button>
        </div>

        {entries.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="size-10 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No journal entries this month.</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Start reflecting on your trading day.
              </p>
              <Button
                className="mt-4"
                size="sm"
                render={<Link href={`/journal/${format(new Date(), "yyyy-MM-dd")}`} />}
              >
                Write Today&#39;s Entry
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {entries.map((entry) => (
              <Link
                key={entry.date}
                href={`/journal/${entry.date}`}
                className="block"
              >
                <Card className="transition-colors hover:bg-muted/50 cursor-pointer">
                  <CardContent className="flex items-center gap-4 py-3">
                    <MoodIcon mood={entry.mood as any} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {format(parseISO(entry.date), "EEE, MMM d")}
                        </span>
                        {entry.tradeCount > 0 && (
                          <span className="text-xs text-muted-foreground">
                            {entry.tradeCount} trade{entry.tradeCount !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                      {entry.recap && (
                        <p className="text-sm text-muted-foreground truncate mt-0.5">
                          {entry.recap?.slice(0, 100)}
                        </p>
                      )}
                      {!entry.recap && (
                        <p className="text-sm text-muted-foreground/50 italic mt-0.5">
                          No journal entry
                        </p>
                      )}
                    </div>
                    {entry.tradeCount > 0 && (
                      <span
                        className={cn(
                          "text-sm font-mono font-medium tabular-nums",
                          entry.dayPnl > 0
                            ? "text-emerald-500"
                            : entry.dayPnl < 0
                              ? "text-red-500"
                              : "text-muted-foreground"
                        )}
                      >
                        {formatPnl(entry.dayPnl)}
                      </span>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Mini Calendar Sidebar */}
      <div className="hidden lg:block">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {format(currentDate, "MMMM yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="text-xs text-muted-foreground font-medium py-1">
                  {d}
                </div>
              ))}
              {/* Empty padding slots */}
              {Array.from({ length: calendarDays.startPadding }).map((_, i) => (
                <div key={`pad-${i}`} />
              ))}
              {/* Day cells */}
              {calendarDays.days.map((day) => {
                const dateStr = format(day, "yyyy-MM-dd");
                const hasEntry = entryMap.has(dateStr);
                const entry = entryMap.get(dateStr);
                const isToday =
                  format(new Date(), "yyyy-MM-dd") === dateStr;

                return (
                  <Link
                    key={dateStr}
                    href={`/journal/${dateStr}`}
                    className={cn(
                      "relative flex size-8 items-center justify-center rounded-md text-xs transition-colors hover:bg-muted",
                      isToday && "font-bold ring-1 ring-primary",
                      !isSameMonth(day, currentDate) && "text-muted-foreground/40"
                    )}
                  >
                    {day.getDate()}
                    {hasEntry && (
                      <span
                        className={cn(
                          "absolute bottom-0.5 size-1.5 rounded-full",
                          entry?.mood
                            ? MOOD_ICONS[entry.mood as keyof typeof MOOD_ICONS]?.color.replace("text-", "bg-")
                            : "bg-primary"
                        )}
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
