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

interface PlaybookRow {
  playbookId: string;
  playbookName: string;
  totalTrades: number;
  wins: number;
  losses: number;
  totalPnl: number;
  winRate: number;
  avgRMultiple: number;
}

export function PlaybookReportContent({ data }: { data: PlaybookRow[] }) {
  if (data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        No playbook-assigned closed trades to report on yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle>P&L by Playbook</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="playbookName"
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
                {data.map((entry, idx) => (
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

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Playbook Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Playbook</TableHead>
                <TableHead className="text-right">Trades</TableHead>
                <TableHead className="text-right">Wins</TableHead>
                <TableHead className="text-right">Losses</TableHead>
                <TableHead className="text-right">Total P&L</TableHead>
                <TableHead className="text-right">Win Rate</TableHead>
                <TableHead className="text-right">Avg R</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.playbookId}>
                  <TableCell className="font-medium">
                    {row.playbookName}
                  </TableCell>
                  <TableCell className="text-right">{row.totalTrades}</TableCell>
                  <TableCell className="text-right text-emerald-500">
                    {row.wins}
                  </TableCell>
                  <TableCell className="text-right text-red-500">
                    {row.losses}
                  </TableCell>
                  <TableCell className={`text-right font-medium ${pnlColor(row.totalPnl)}`}>
                    ${row.totalPnl.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    {row.winRate.toFixed(1)}%
                  </TableCell>
                  <TableCell className={`text-right ${pnlColor(row.avgRMultiple)}`}>
                    {row.avgRMultiple.toFixed(2)}R
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
