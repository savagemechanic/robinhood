"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { pnlColor } from "@/lib/formatters";

interface DayRow {
  day: number;
  dayName: string;
  totalPnl: number;
  avgPnl: number;
  count: number;
}

interface HourRow {
  hour: number;
  totalPnl: number;
  avgPnl: number;
  count: number;
}

interface DayTimeReportProps {
  byDayOfWeek: DayRow[];
  byHour: HourRow[];
}

function formatHour(hour: number): string {
  if (hour === 0) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

export function DayTimeReportContent({ byDayOfWeek, byHour }: DayTimeReportProps) {
  const isEmpty = byDayOfWeek.length === 0 && byHour.length === 0;

  if (isEmpty) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No closed trades to report on yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Day of Week Chart */}
      <Card>
        <CardHeader>
          <CardTitle>P&L by Day of Week</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={byDayOfWeek} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="dayName"
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
              />
              <YAxis
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                tickFormatter={(v: number) => `$${v.toLocaleString()}`}
              />
              <Tooltip
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "P&L"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="totalPnl" radius={[4, 4, 0, 0]}>
                {byDayOfWeek.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.totalPnl >= 0 ? "#10b981" : "#ef4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hour of Day Chart */}
      <Card>
        <CardHeader>
          <CardTitle>P&L by Hour of Day</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={byHour}
              margin={{ top: 5, right: 20, bottom: 5, left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="hour"
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                tickFormatter={(v: number) => formatHour(v)}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                className="fill-muted-foreground"
                tickFormatter={(v: number) => `$${v.toLocaleString()}`}
              />
              <Tooltip
                labelFormatter={(label) => formatHour(Number(label))}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "P&L"]}
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="totalPnl" radius={[4, 4, 0, 0]}>
                {byHour.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.totalPnl >= 0 ? "#10b981" : "#ef4444"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Day of Week Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead className="text-right">Trades</TableHead>
                  <TableHead className="text-right">Total P&L</TableHead>
                  <TableHead className="text-right">Avg P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byDayOfWeek.map((row) => (
                  <TableRow key={row.day}>
                    <TableCell className="font-medium">{row.dayName}</TableCell>
                    <TableCell className="text-right">{row.count}</TableCell>
                    <TableCell className={`text-right font-medium ${pnlColor(row.totalPnl)}`}>
                      ${row.totalPnl.toFixed(2)}
                    </TableCell>
                    <TableCell className={`text-right ${pnlColor(row.avgPnl)}`}>
                      ${row.avgPnl.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hour of Day Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Hour</TableHead>
                  <TableHead className="text-right">Trades</TableHead>
                  <TableHead className="text-right">Total P&L</TableHead>
                  <TableHead className="text-right">Avg P&L</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byHour.map((row) => (
                  <TableRow key={row.hour}>
                    <TableCell className="font-medium">
                      {formatHour(row.hour)}
                    </TableCell>
                    <TableCell className="text-right">{row.count}</TableCell>
                    <TableCell className={`text-right font-medium ${pnlColor(row.totalPnl)}`}>
                      ${row.totalPnl.toFixed(2)}
                    </TableCell>
                    <TableCell className={`text-right ${pnlColor(row.avgPnl)}`}>
                      ${row.avgPnl.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
