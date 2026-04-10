import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { format, parseISO } from "date-fns";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getJournalForDate } from "@/db/queries/journal";
import { JournalForm } from "@/components/journal/journal-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Params = Promise<{ date: string }>;

export default async function JournalDatePage({
  params,
}: {
  params: Params;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) redirect("/login");

  const { date } = await params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    redirect("/journal");
  }

  const data = await getJournalForDate(session.user.id, date);

  const parsedDate = parseISO(date);
  const formattedDate = format(parsedDate, "EEEE, MMMM d, yyyy");

  const { dayPnl, dayTrades } = data;
  const tradeCount = dayTrades.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" render={<Link href="/journal" />}>
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{formattedDate}</h1>
          <p className="text-muted-foreground mt-0.5">
            {data.entry ? "Edit your journal entry" : "Write your journal entry"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <JournalForm date={date} entry={data} />

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Day&apos;s Performance
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Trades</span>
                <span className="text-sm font-medium">{tradeCount}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Net P&L</span>
                <span
                  className={cn(
                    "text-sm font-mono font-medium",
                    dayPnl > 0 ? "text-emerald-500" : dayPnl < 0 ? "text-red-500" : "text-muted-foreground"
                  )}
                >
                  {dayPnl >= 0 ? "+" : "-"}${Math.abs(dayPnl).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </CardContent>
          </Card>

          {tradeCount > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Trades</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {dayTrades.map((trade) => (
                  <div
                    key={trade.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{trade.symbol}</span>
                      <span
                        className={cn(
                          "text-xs px-1.5 py-0.5 rounded font-medium",
                          trade.side === "long"
                            ? "bg-emerald-500/10 text-emerald-500"
                            : "bg-red-500/10 text-red-500"
                        )}
                      >
                        {trade.side.toUpperCase()}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-sm font-mono font-medium tabular-nums",
                        trade.netPnl > 0 ? "text-emerald-500" : trade.netPnl < 0 ? "text-red-500" : "text-muted-foreground"
                      )}
                    >
                      {trade.netPnl >= 0 ? "+" : "-"}${Math.abs(trade.netPnl).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
