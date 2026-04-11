"use client";

import { useState, useTransition, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  Smile,
  SmilePlus,
  Meh,
  Frown,
  Angry,
  CalendarIcon,
  X,
  Loader2,
  Check,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { createOrUpdateJournal } from "@/actions/journal";
import {
  journalEntrySchema,
  type JournalEntryInput,
  type Mood,
  moodValues,
} from "@/validations/journal";
import type { JournalForDate } from "@/db/queries/journal";

const MOOD_CONFIG: Record<Mood, { icon: typeof Smile; label: string; color: string }> = {
  great: { icon: SmilePlus, label: "Great", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" },
  good: { icon: Smile, label: "Good", color: "text-green-500 bg-green-500/10 border-green-500/30" },
  neutral: { icon: Meh, label: "Neutral", color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/30" },
  bad: { icon: Frown, label: "Bad", color: "text-orange-500 bg-orange-500/10 border-orange-500/30" },
  terrible: { icon: Angry, label: "Terrible", color: "text-red-500 bg-red-500/10 border-red-500/30" },
};

type Props = {
  date: string; // YYYY-MM-DD
  entry?: JournalForDate | null;
};

export function JournalForm({ date, entry }: Props) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [serverError, setServerError] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [watchlistInput, setWatchlistInput] = useState("");

  const existing = entry?.entry;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<JournalEntryInput>({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: {
      date: existing?.date ?? date,
      premarketPlan: existing?.premarketPlan ?? "",
      watchlist: existing?.watchlist ?? [],
      whatIDidGreat: existing?.whatIDidGreat ?? "",
      mistakesMade: existing?.mistakesMade ?? "",
      reinforcements: existing?.reinforcements ?? "",
      recap: existing?.recap ?? "",
      mood: (existing?.mood as Mood) ?? undefined,
    },
  });

  const currentDate = watch("date");
  const selectedMood = watch("mood");
  const watchlist = watch("watchlist") ?? [];

  const onSubmit = useCallback(
    (data: JournalEntryInput) => {
      setSaved(false);
      setServerError("");
      startTransition(async () => {
        try {
          const result = await createOrUpdateJournal(data);
          if ("error" in result) {
            setServerError(result.error as string);
            return;
          }
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        } catch {
          setServerError("An unexpected error occurred while saving the journal.");
        }
      });
    },
    [startTransition]
  );

  const handleDateSelect = useCallback(
    (selected: Date | undefined) => {
      if (selected) {
        setValue("date", format(selected, "yyyy-MM-dd"));
        setCalendarOpen(false);
      }
    },
    [setValue]
  );

  const addWatchlistItem = useCallback(() => {
    const symbol = watchlistInput.trim().toUpperCase();
    if (symbol && !watchlist.includes(symbol)) {
      setValue("watchlist", [...watchlist, symbol]);
    }
    setWatchlistInput("");
  }, [watchlistInput, watchlist, setValue]);

  const removeWatchlistItem = useCallback(
    (symbol: string) => {
      setValue(
        "watchlist",
        watchlist.filter((s) => s !== symbol)
      );
    },
    [watchlist, setValue]
  );

  const handleWatchlistKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addWatchlistItem();
      }
    },
    [addWatchlistItem]
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Date Picker + Mood */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Label>Date</Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger>
              <Button variant="outline" className="w-[220px] justify-start gap-2 font-normal">
                <CalendarIcon className="size-4 text-muted-foreground" />
                {currentDate
                  ? format(new Date(currentDate + "T00:00:00"), "EEEE, MMM d, yyyy")
                  : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={currentDate ? new Date(currentDate + "T00:00:00") : undefined}
                onSelect={handleDateSelect}
                disabled={{ after: new Date() }}
              />
            </PopoverContent>
          </Popover>
          {errors.date && (
            <p className="text-sm text-destructive">{errors.date.message}</p>
          )}
        </div>

        {/* Mood Selector */}
        <div className="space-y-2">
          <Label>How did you feel today?</Label>
          <div className="flex gap-1.5">
            {moodValues.map((mood) => {
              const { icon: Icon, label, color } = MOOD_CONFIG[mood];
              const isSelected = selectedMood === mood;
              return (
                <button
                  key={mood}
                  type="button"
                  title={label}
                  onClick={() => setValue("mood", isSelected ? undefined : mood)}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg border transition-all",
                    isSelected ? color : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="size-5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pre-market Plan */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Pre-market Plan</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="What's your game plan for today? Key levels, setups you're watching, rules for the day..."
            className="min-h-24"
            {...register("premarketPlan")}
          />
        </CardContent>
      </Card>

      {/* Watchlist */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Watchlist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Type a ticker and press Enter"
              value={watchlistInput}
              onChange={(e) => setWatchlistInput(e.target.value)}
              onKeyDown={handleWatchlistKeyDown}
              className="max-w-[200px]"
            />
            <Button type="button" variant="outline" size="sm" onClick={addWatchlistItem}>
              Add
            </Button>
          </div>
          {watchlist.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {watchlist.map((symbol) => (
                <Badge key={symbol} variant="secondary" className="gap-1 pr-1">
                  {symbol}
                  <button
                    type="button"
                    onClick={() => removeWatchlistItem(symbol)}
                    className="rounded-sm hover:bg-foreground/10 p-0.5"
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* What I Did Great */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-emerald-500">
            What I Did Great
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="What went well? Good executions, discipline, patience..."
            className="min-h-20"
            {...register("whatIDidGreat")}
          />
        </CardContent>
      </Card>

      {/* Mistakes I Made */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-red-500">
            Mistakes I Made
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="What went wrong? Overtrading, revenge trades, ignored stops..."
            className="min-h-20"
            {...register("mistakesMade")}
          />
        </CardContent>
      </Card>

      {/* Reinforcements */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-blue-500">
            Reinforcements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="What rules or habits will you reinforce? What will you do differently?"
            className="min-h-20"
            {...register("reinforcements")}
          />
        </CardContent>
      </Card>

      {/* Overall Recap */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Overall Recap</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Summarize your day. Key takeaways, market conditions, emotional state..."
            className="min-h-24"
            {...register("recap")}
          />
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending} className="min-w-[120px]">
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving...
            </>
          ) : saved ? (
            <>
              <Check className="size-4" />
              Saved
            </>
          ) : existing?.id ? (
            "Update Journal"
          ) : (
            "Save Journal"
          )}
        </Button>
        {saved && (
          <span className="text-sm text-emerald-500">Journal entry saved successfully</span>
        )}
      </div>
      {serverError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}
    </form>
  );
}
