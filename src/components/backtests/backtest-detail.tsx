"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Pencil, Trash2 } from "lucide-react";

import { deleteBacktest, setBacktestStatus } from "@/actions/backtests";
import { computeAllMetrics } from "@/lib/analytics/metrics";
import { formatPnl, pnlColor, formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import type { TradeForAnalytics } from "@/lib/analytics/types";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

import { BacktestTradeForm } from "./backtest-trade-form";
import { BacktestTradesTable } from "./backtest-trades-table";

type BacktestStatus = "in_progress" | "completed" | "archived";

const STATUS_LABELS: Record<BacktestStatus, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  archived: "Archived",
};

interface BacktestDetailProps {
  backtest: {
    id: string;
    name: string;
    description: string | null;
    status: BacktestStatus;
    playbookId: string | null;
    playbookName: string | null;
    accountId: string | null;
    accountName: string | null;
    assetType: string | null;
    instruments: string | null;
    startDate: string | null;
    endDate: string | null;
    startingBalance: string;
    notes: string | null;
  };
  trades: TradeForAnalytics[];
  tradeRows: React.ComponentProps<typeof BacktestTradesTable>["trades"];
  equityCurve: Array<{ date: string; equity: number }>;
}

export function BacktestDetail({
  backtest,
  trades,
  tradeRows,
  equityCurve,
}: BacktestDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState("");

  const startingBalance = parseFloat(backtest.startingBalance) || 0;
  const metrics = computeAllMetrics(trades);
  const finalEquity =
    equityCurve.length > 0
      ? equityCurve[equityCurve.length - 1].equity
      : startingBalance;
  const returnPct =
    startingBalance > 0
      ? ((finalEquity - startingBalance) / startingBalance) * 100
      : 0;

  function handleStatusChange(status: BacktestStatus) {
    setServerError("");
    startTransition(async () => {
      try {
        await setBacktestStatus(backtest.id, status);
      } catch (err: any) {
        setServerError(err.message ?? "Failed to update status");
      }
    });
  }

  function handleDelete() {
    setServerError("");
    startTransition(async () => {
      try {
        await deleteBacktest(backtest.id);
        router.push("/backtests");
      } catch (err: any) {
        setServerError(err.message ?? "Failed to delete backtest");
      }
    });
  }

  const chartData =
    equityCurve.length > 0
      ? [{ date: "Start", equity: startingBalance }, ...equityCurve]
      : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {backtest.name}
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <Select
              value={backtest.status}
              onValueChange={(v) => {
                if (!v) return;
                handleStatusChange(v as BacktestStatus);
              }}
            >
              <SelectTrigger className="h-8 w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            {backtest.playbookName && (
              <Badge variant="outline" className="text-xs">
                Playbook: {backtest.playbookName}
              </Badge>
            )}
            {backtest.accountName && (
              <Badge variant="outline" className="text-xs">
                Account: {backtest.accountName}
              </Badge>
            )}
            {backtest.assetType && (
              <Badge variant="secondary" className="text-xs">
                {backtest.assetType}
              </Badge>
            )}
          </div>
          {backtest.description && (
            <p className="text-sm text-muted-foreground max-w-2xl">
              {backtest.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            render={<Link href={`/backtests/${backtest.id}/edit`} />}
          >
            <Pencil />
            Edit
          </Button>
          <Dialog>
            <DialogTrigger render={<Button variant="destructive" size="sm" />}>
              <Trash2 />
              Delete
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Backtest</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete{" "}
                <span className="font-medium text-foreground">
                  {backtest.name}
                </span>
                ? All {tradeRows.length} backtest trade(s) will also be
                permanently deleted.
              </p>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Cancel
                </DialogClose>
                <Button
                  variant="destructive"
                  disabled={isPending}
                  onClick={handleDelete}
                >
                  {isPending ? "Deleting..." : "Delete"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {serverError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Net P&amp;L
            </p>
            <p
              className={cn(
                "text-2xl font-bold mt-1 tabular-nums",
                pnlColor(metrics.totalNetPnl)
              )}
            >
              {formatPnl(metrics.totalNetPnl)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {returnPct >= 0 ? "+" : ""}
              {returnPct.toFixed(2)}% return
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Win Rate
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">
              {(metrics.winRate * 100).toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.totalWins}W / {metrics.totalLosses}L
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Profit Factor
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums">
              {Number.isFinite(metrics.profitFactor)
                ? metrics.profitFactor.toFixed(2)
                : "—"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Avg R: {metrics.avgRMultiple.toFixed(2)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              Max Drawdown
            </p>
            <p className="text-2xl font-bold mt-1 tabular-nums text-red-500">
              {formatCurrency(metrics.maxDrawdown)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.maxDrawdownPercent.toFixed(2)}% peak-to-trough
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary metric grid */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Metrics</CardTitle>
          <CardDescription>
            Aggregated over {metrics.totalTrades} closed trade
            {metrics.totalTrades === 1 ? "" : "s"} in this backtest.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-6 text-sm">
            <Stat
              label="Avg Win"
              value={formatPnl(metrics.avgWin)}
              valueClassName={pnlColor(metrics.avgWin)}
            />
            <Stat
              label="Avg Loss"
              value={formatPnl(metrics.avgLoss)}
              valueClassName={pnlColor(metrics.avgLoss)}
            />
            <Stat
              label="Largest Win"
              value={formatPnl(metrics.largestWin)}
              valueClassName={pnlColor(metrics.largestWin)}
            />
            <Stat
              label="Largest Loss"
              value={formatPnl(metrics.largestLoss)}
              valueClassName={pnlColor(metrics.largestLoss)}
            />
            <Stat
              label="Expectancy"
              value={formatPnl(metrics.tradingExpectancy)}
              valueClassName={pnlColor(metrics.tradingExpectancy)}
            />
            <Stat
              label="Recovery Factor"
              value={metrics.recoveryFactor.toFixed(2)}
            />
            <Stat
              label="Sharpe Ratio"
              value={metrics.sharpeRatio.toFixed(2)}
            />
            <Stat
              label="Consistency"
              value={`${metrics.consistencyScore.toFixed(0)}/100`}
            />
            <Stat
              label="Max Consec. Wins"
              value={metrics.maxConsecutiveWins.toString()}
            />
            <Stat
              label="Max Consec. Losses"
              value={metrics.maxConsecutiveLosses.toString()}
            />
            <Stat
              label="Starting Balance"
              value={formatCurrency(startingBalance)}
            />
            <Stat label="Final Equity" value={formatCurrency(finalEquity)} />
          </div>
        </CardContent>
      </Card>

      {/* Equity curve */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Equity Curve</CardTitle>
            <CardDescription>
              Cumulative equity from {formatCurrency(startingBalance)}{" "}
              starting balance.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 16, bottom: 0, left: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="hsl(var(--border))"
                    opacity={0.4}
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="hsl(var(--muted-foreground))"
                    tickFormatter={(v: number) =>
                      `$${Math.round(v).toLocaleString()}`
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 6,
                      fontSize: 12,
                    }}
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Equity",
                    ]}
                  />
                  <ReferenceLine
                    y={startingBalance}
                    stroke="hsl(var(--muted-foreground))"
                    strokeDasharray="4 4"
                    opacity={0.5}
                  />
                  <Line
                    type="monotone"
                    dataKey="equity"
                    stroke={
                      finalEquity >= startingBalance
                        ? "rgb(16 185 129)"
                        : "rgb(239 68 68)"
                    }
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add trade */}
      <BacktestTradeForm
        backtestId={backtest.id}
        defaultAssetType={backtest.assetType}
      />

      {/* Trades table */}
      <BacktestTradesTable backtestId={backtest.id} trades={tradeRows} />

      {/* Setup details */}
      <Card>
        <CardHeader>
          <CardTitle>Setup</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6 text-sm">
          <Stat label="Status" value={STATUS_LABELS[backtest.status]} />
          <Stat
            label="Period"
            value={
              backtest.startDate || backtest.endDate
                ? `${backtest.startDate ?? "—"} → ${backtest.endDate ?? "—"}`
                : "—"
            }
          />
          <Stat label="Instruments" value={backtest.instruments ?? "—"} />
          <Stat label="Asset Type" value={backtest.assetType ?? "—"} />
        </CardContent>
        {backtest.notes && (
          <CardContent>
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">
              Notes
            </p>
            <p className="text-sm whitespace-pre-wrap">{backtest.notes}</p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}

function Stat({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      <p
        className={cn(
          "text-sm font-medium tabular-nums mt-0.5",
          valueClassName
        )}
      >
        {value}
      </p>
    </div>
  );
}
