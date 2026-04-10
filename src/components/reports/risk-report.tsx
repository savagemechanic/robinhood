"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { pnlColor } from "@/lib/formatters";

interface RiskReportProps {
  rMultipleDistribution: Array<{ bucket: string; count: number }>;
  avgRMultiple: number;
  drawdownCurve: Array<{ date: string; drawdown: number }>;
}

export function RiskReportContent({
  rMultipleDistribution,
  avgRMultiple,
  drawdownCurve,
}: RiskReportProps) {
  const hasRData = rMultipleDistribution.some((b) => b.count > 0);
  const hasDrawdown = drawdownCurve.length > 0;

  if (!hasRData && !hasDrawdown) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No closed trades with risk data to report on yet.
      </div>
    );
  }

  const maxDrawdown = hasDrawdown
    ? Math.min(...drawdownCurve.map((d) => d.drawdown))
    : 0;

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Avg R-Multiple</p>
            <p className={`text-2xl font-bold mt-1 ${pnlColor(avgRMultiple)}`}>
              {avgRMultiple >= 0 ? "+" : ""}
              {avgRMultiple.toFixed(2)}R
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">Max Drawdown</p>
            <p className="text-2xl font-bold mt-1 text-red-500">
              ${maxDrawdown.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* R-Multiple Distribution */}
      {hasRData && (
        <Card>
          <CardHeader>
            <CardTitle>R-Multiple Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={rMultipleDistribution}
                margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="bucket"
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(value) => [value, "Trades"]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {rMultipleDistribution.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={
                        entry.bucket.startsWith("-") || entry.bucket.startsWith("<")
                          ? "#ef4444"
                          : "#10b981"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Drawdown Curve */}
      {hasDrawdown && (
        <Card>
          <CardHeader>
            <CardTitle>Drawdown Curve</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart
                data={drawdownCurve}
                margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  className="fill-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 12 }}
                  className="fill-muted-foreground"
                  tickFormatter={(v: number) => `$${v.toLocaleString()}`}
                />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toFixed(2)}`, "Drawdown"]}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="drawdown"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
