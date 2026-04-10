"use client";

import { usePreferencesStore } from "@/stores/preferences-store";
import { cn } from "@/lib/utils";
import type { ViewMode } from "@/lib/formatters";

const modes: { value: ViewMode; label: string }[] = [
  { value: "dollars", label: "Dollars" },
  { value: "percentage", label: "%" },
  { value: "r_multiple", label: "R" },
  { value: "ticks", label: "Ticks" },
  { value: "pips", label: "Pips" },
];

export function ViewModeToggle() {
  const { viewMode, setViewMode } = usePreferencesStore();

  return (
    <div className="inline-flex items-center rounded-lg border bg-muted p-0.5 text-xs">
      {modes.map((mode) => (
        <button
          key={mode.value}
          onClick={() => setViewMode(mode.value)}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium transition-colors",
            viewMode === mode.value
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}
