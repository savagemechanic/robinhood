import Decimal from "decimal.js";

export type ViewMode = "dollars" | "percentage" | "r_multiple" | "ticks" | "pips";

export function formatPnl(
  value: string | number | null | undefined,
  mode: ViewMode = "dollars"
): string {
  if (value == null) return "—";
  const num = new Decimal(value).toNumber();

  switch (mode) {
    case "dollars":
      return num >= 0
        ? `+$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : `-$${Math.abs(num).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    case "percentage":
      return `${num >= 0 ? "+" : ""}${num.toFixed(2)}%`;
    case "r_multiple":
      return `${num >= 0 ? "+" : ""}${num.toFixed(2)}R`;
    case "ticks":
      return `${num >= 0 ? "+" : ""}${num.toFixed(0)} ticks`;
    case "pips":
      return `${num >= 0 ? "+" : ""}${num.toFixed(1)} pips`;
  }
}

export function pnlColor(value: string | number | null | undefined): string {
  if (value == null) return "text-muted-foreground";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (num > 0) return "text-emerald-500";
  if (num < 0) return "text-red-500";
  return "text-muted-foreground";
}

export function formatCurrency(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return num.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function formatPercent(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return `${num.toFixed(2)}%`;
}
