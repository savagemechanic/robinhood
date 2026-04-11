"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  CalendarIcon,
  Loader2,
  Save,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { logProgress } from "@/actions/progress";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { StreakDisplay } from "./streak-display";

type Rule = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
};

type ProgressLog = {
  id: string;
  date: string;
  rulesFollowed: Record<string, boolean> | null;
  notes: string | null;
};

interface DailyChecklistProps {
  activeRules: Rule[];
  recentLogs: ProgressLog[];
  streak: number;
}

export function DailyChecklist({
  activeRules,
  recentLogs,
  streak,
}: DailyChecklistProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);

  const dateStr = format(selectedDate, "yyyy-MM-dd");
  const existingLog = recentLogs.find((l) => l.date === dateStr);

  const [rulesFollowed, setRulesFollowed] = useState<Record<string, boolean>>(
    () => {
      if (existingLog?.rulesFollowed) {
        return existingLog.rulesFollowed;
      }
      return Object.fromEntries(activeRules.map((r) => [r.id, false]));
    }
  );

  const [notes, setNotes] = useState(existingLog?.notes ?? "");
  const [saveStatus, setSaveStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function handleDateChange(date: Date | undefined) {
    if (!date) return;
    setSelectedDate(date);
    setCalendarOpen(false);

    const newDateStr = format(date, "yyyy-MM-dd");
    const log = recentLogs.find((l) => l.date === newDateStr);
    if (log?.rulesFollowed) {
      setRulesFollowed(log.rulesFollowed);
      setNotes(log.notes ?? "");
    } else {
      setRulesFollowed(
        Object.fromEntries(activeRules.map((r) => [r.id, false]))
      );
      setNotes("");
    }
  }

  function toggleRule(ruleId: string) {
    setRulesFollowed((prev) => ({
      ...prev,
      [ruleId]: !prev[ruleId],
    }));
  }

  function handleSave() {
    setSaveStatus(null);
    startTransition(async () => {
      try {
        await logProgress({
          date: dateStr,
          rulesFollowed,
          notes: notes || undefined,
        });
        setSaveStatus({ type: "success", message: "Progress saved" });
        router.refresh();
      } catch (err: any) {
        setSaveStatus({ type: "error", message: err.message ?? "Failed to save progress" });
      }
    });
  }

  const followedCount = Object.values(rulesFollowed).filter(Boolean).length;
  const totalCount = activeRules.length;
  const activeRuleIds = activeRules.map((r) => r.id);

  return (
    <div className="space-y-4">
      <StreakDisplay
        streak={streak}
        recentLogs={recentLogs}
        activeRuleIds={activeRuleIds}
      />

      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between">
            <CardTitle>Daily Check-in</CardTitle>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={<Button variant="outline" size="sm" />}
              >
                <CalendarIcon className="size-3.5" />
                {format(selectedDate, "MMM d, yyyy")}
              </PopoverTrigger>
              <PopoverContent align="end" className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateChange}
                />
              </PopoverContent>
            </Popover>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {activeRules.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No active rules. Add rules in the Rules tab to start tracking.
            </p>
          ) : (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Rules followed</span>
                <span className="font-medium tabular-nums">
                  {followedCount}/{totalCount}
                </span>
              </div>
              <div className="space-y-1">
                {activeRules.map((rule) => {
                  const checked = rulesFollowed[rule.id] ?? false;
                  return (
                    <button
                      key={rule.id}
                      type="button"
                      onClick={() => toggleRule(rule.id)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/50"
                    >
                      {checked ? (
                        <CheckCircle2 className="size-5 shrink-0 text-emerald-500" />
                      ) : (
                        <Circle className="size-5 shrink-0 text-muted-foreground/40" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p
                          className={
                            checked
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          }
                        >
                          {rule.name}
                        </p>
                        {rule.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {rule.description}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <Label htmlFor="progress-notes">
                  Notes{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Textarea
                  id="progress-notes"
                  placeholder="How was your trading day? Any observations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-20"
                />
              </div>

              {saveStatus && (
                <p
                  className={`text-sm ${
                    saveStatus.type === "success"
                      ? "text-emerald-600"
                      : "text-destructive"
                  }`}
                >
                  {saveStatus.message}
                </p>
              )}

              <Button
                onClick={handleSave}
                disabled={isPending}
                className="w-full"
              >
                {isPending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {existingLog ? "Update Log" : "Save Log"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
