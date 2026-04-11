"use client";

import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from "recharts";
import { TrendingUp, TrendingDown, Target, BarChart3, DollarSign, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatPnl, pnlColor } from "@/lib/formatters";

interface DashboardContentProps {
  stats: {
    totalTrades: number;
    totalWins: number;
    totalLosses: number;
    winRate: number;
    totalNetPnl: number;
    avgWin: number;
    avgLoss: number;
    profitFactor: number;
  };
  equityCurve: { date: string; cumulativePnl: number }[];
  runningPnl: { tradeId: string; symbol: string; netPnl: number; tradeDate: string }[];
  pnlByHour: { hour: number; totalPnl: number; count: number }[];
  winLossDistribution: { wins: number; losses: number; breakeven: number };
}

function StatCard({ label, value, icon: Icon, color }: {
  label: string; value: string; icon: any; color?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
            <p className={cn("text-2xl font-bold font-mono mt-1.5 tabular-nums", color)}>{value}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted/50">
            <Icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardContent({ stats, equityCurve, runningPnl, pnlByHour, winLossDistribution }: DashboardContentProps) {
  const pieData = [
    { name: "Wins", value: winLossDistribution.wins, color: "#10b981" },
    { name: "Losses", value: winLossDistribution.losses, color: "#ef4444" },
    { name: "Breakeven", value: winLossDistribution.breakeven, color: "#6b7280" },
  ].filter((d) => d.value > 0);

  if (stats.totalTrades === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <Card>
          <CardContent className="pt-6 text-center py-16">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold">No trades yet</h2>
            <p className="text-muted-foreground mt-1">
              Add your first trade to see your performance dashboard.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Net P&L" value={formatPnl(stats.totalNetPnl)} icon={DollarSign} color={pnlColor(stats.totalNetPnl)} />
        <StatCard label="Win Rate" value={`${stats.winRate.toFixed(1)}%`} icon={Percent} />
        <StatCard label="Profit Factor" value={stats.profitFactor === Infinity ? "---" : stats.profitFactor.toFixed(2)} icon={Target} />
        <StatCard label="Avg Win" value={formatPnl(stats.avgWin)} icon={TrendingUp} color="text-emerald-500" />
        <StatCard label="Avg Loss" value={formatPnl(stats.avgLoss)} icon={TrendingDown} color="text-red-500" />
        <StatCard label="Total Trades" value={stats.totalTrades.toString()} icon={BarChart3} />
      </div>

      {/* Equity Curve */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Equity Curve</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={equityCurve}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} className="fill-muted-foreground" />
              <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                labelStyle={{ color: "hsl(var(--foreground))" }}
              />
              <Area type="monotone" dataKey="cumulativePnl" stroke="#10b981" fill="#10b981" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Running P&L */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Running P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={runningPnl}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="symbol" tick={{ fontSize: 11 }} className="fill-muted-foreground" />
                <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                />
                <Bar dataKey="netPnl" radius={[4, 4, 0, 0]}>
                  {runningPnl.map((entry, i) => (
                    <Cell key={i} fill={entry.netPnl >= 0 ? "#10b981" : "#ef4444"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Win/Loss Pie */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Win / Loss</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Time Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">P&L by Hour</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={pnlByHour}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} className="fill-muted-foreground" tickFormatter={(h) => `${h}:00`} />
              <YAxis tick={{ fontSize: 12 }} className="fill-muted-foreground" />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                labelFormatter={(h) => `${h}:00`}
              />
              <Bar dataKey="totalPnl" radius={[4, 4, 0, 0]}>
                {pnlByHour.map((entry, i) => (
                  <Cell key={i} fill={entry.totalPnl >= 0 ? "#10b981" : "#ef4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
