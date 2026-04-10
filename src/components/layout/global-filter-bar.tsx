"use client";

import { useState } from "react";
import { useFilterStore, type FilterState } from "@/stores/filter-store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FilterX,
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface GlobalFilterBarProps {
  accounts?: Array<{ id: string; name: string }>;
}

const SIDE_OPTIONS = [
  { value: "__all__", label: "All Sides" },
  { value: "long", label: "Long" },
  { value: "short", label: "Short" },
] as const;

const ASSET_TYPE_OPTIONS = [
  { value: "__all__", label: "All Assets" },
  { value: "stock", label: "Stock" },
  { value: "option", label: "Option" },
  { value: "future", label: "Future" },
  { value: "forex", label: "Forex" },
  { value: "crypto", label: "Crypto" },
] as const;

const RESULT_OPTIONS = [
  { value: "__all__", label: "All Results" },
  { value: "win", label: "Win" },
  { value: "loss", label: "Loss" },
] as const;

function countActiveFilters(store: FilterState): number {
  let count = 0;
  if (store.dateRange.from) count++;
  if (store.dateRange.to) count++;
  if (store.accountId) count++;
  if (store.symbol) count++;
  if (store.assetType) count++;
  if (store.side) count++;
  if (store.result) count++;
  return count;
}

export function GlobalFilterBar({ accounts = [] }: GlobalFilterBarProps) {
  const [expanded, setExpanded] = useState(false);
  const store = useFilterStore();
  const activeCount = countActiveFilters(store);
  const hasActive = store.hasActiveFilters();

  return (
    <div className="border-b bg-card">
      {/* Toggle row */}
      <div className="flex items-center justify-between px-3 py-1.5">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
          onClick={() => setExpanded((prev) => !prev)}
        >
          <SlidersHorizontal className="size-3.5" />
          Filters
          {activeCount > 0 && (
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
              {activeCount}
            </Badge>
          )}
          {expanded ? (
            <ChevronUp className="size-3" />
          ) : (
            <ChevronDown className="size-3" />
          )}
        </Button>

        {hasActive && (
          <Button
            variant="ghost"
            size="xs"
            className="gap-1 text-muted-foreground hover:text-destructive"
            onClick={() => store.resetFilters()}
          >
            <FilterX className="size-3" />
            Reset
          </Button>
        )}
      </div>

      {/* Filter controls */}
      {expanded && (
        <div className="flex flex-wrap gap-2 items-center px-3 pb-3">
          {/* Date From */}
          <div className="relative">
            <Input
              type="date"
              placeholder="From"
              value={store.dateRange.from ?? ""}
              onChange={(e) =>
                store.setFilter("dateRange", {
                  ...store.dateRange,
                  from: e.target.value || null,
                })
              }
              className="w-[140px] h-7 text-xs"
            />
            {store.dateRange.from && (
              <button
                type="button"
                onClick={() =>
                  store.setFilter("dateRange", {
                    ...store.dateRange,
                    from: null,
                  })
                }
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Date To */}
          <div className="relative">
            <Input
              type="date"
              placeholder="To"
              value={store.dateRange.to ?? ""}
              onChange={(e) =>
                store.setFilter("dateRange", {
                  ...store.dateRange,
                  to: e.target.value || null,
                })
              }
              className="w-[140px] h-7 text-xs"
            />
            {store.dateRange.to && (
              <button
                type="button"
                onClick={() =>
                  store.setFilter("dateRange", {
                    ...store.dateRange,
                    to: null,
                  })
                }
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Symbol Search */}
          <div className="relative">
            <Input
              type="text"
              placeholder="Symbol..."
              value={store.symbol ?? ""}
              onChange={(e) =>
                store.setFilter(
                  "symbol",
                  e.target.value.toUpperCase() || null
                )
              }
              className="w-[110px] h-7 text-xs"
            />
            {store.symbol && (
              <button
                type="button"
                onClick={() => store.setFilter("symbol", null)}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          {/* Side Select */}
          <Select
            value={store.side ?? "__all__"}
            onValueChange={(val) =>
              store.setFilter("side", val === "__all__" ? null : val)
            }
          >
            <SelectTrigger size="sm" className="w-[110px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SIDE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Asset Type Select */}
          <Select
            value={store.assetType ?? "__all__"}
            onValueChange={(val) =>
              store.setFilter("assetType", val === "__all__" ? null : val)
            }
          >
            <SelectTrigger size="sm" className="w-[120px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ASSET_TYPE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Result Select */}
          <Select
            value={store.result ?? "__all__"}
            onValueChange={(val) =>
              store.setFilter(
                "result",
                val === "__all__" ? null : (val as "win" | "loss")
              )
            }
          >
            <SelectTrigger size="sm" className="w-[120px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RESULT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Account Select (only when accounts are passed) */}
          {accounts.length > 0 && (
            <Select
              value={store.accountId ?? "__all__"}
              onValueChange={(val) =>
                store.setFilter("accountId", val === "__all__" ? null : val)
              }
            >
              <SelectTrigger size="sm" className="w-[140px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">All Accounts</SelectItem>
                {accounts.map((acct) => (
                  <SelectItem key={acct.id} value={acct.id}>
                    {acct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      )}
    </div>
  );
}
