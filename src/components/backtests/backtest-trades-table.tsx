"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";

import { deleteBacktestTrade } from "@/actions/backtests";
import { formatPnl, pnlColor } from "@/lib/formatters";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

interface BacktestTrade {
  id: string;
  symbol: string;
  side: "long" | "short";
  status: "open" | "closed" | "partial";
  entryPrice: string;
  exitPrice: string | null;
  quantity: string;
  entryDate: Date;
  exitDate: Date | null;
  tradeDate: string;
  netPnl: string | null;
  rMultiple: string | null;
  notes: string | null;
}

interface Props {
  backtestId: string;
  trades: BacktestTrade[];
}

export function BacktestTradesTable({ backtestId, trades }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleDelete(tradeId: string) {
    setDeletingId(tradeId);
    startTransition(async () => {
      try {
        await deleteBacktestTrade(backtestId, tradeId);
        setDeletingId(null);
        router.refresh();
      } catch (err: any) {
        setDeletingId(null);
        alert(err.message ?? "Failed to delete trade");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Backtest Trades</CardTitle>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">
            No trades logged yet. Use the form above to add the first trade.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Symbol</TableHead>
                  <TableHead>Side</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Entry</TableHead>
                  <TableHead className="text-right">Exit</TableHead>
                  <TableHead className="text-right">R</TableHead>
                  <TableHead className="text-right">Net P&amp;L</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {format(new Date(t.entryDate), "MMM d, yyyy HH:mm")}
                    </TableCell>
                    <TableCell className="font-medium">{t.symbol}</TableCell>
                    <TableCell>
                      <Badge
                        variant={t.side === "long" ? "default" : "secondary"}
                      >
                        {t.side}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {t.quantity}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {t.entryPrice}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {t.exitPrice ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {t.rMultiple
                        ? `${parseFloat(t.rMultiple).toFixed(2)}R`
                        : "—"}
                    </TableCell>
                    <TableCell
                      className={cn(
                        "text-right tabular-nums font-medium",
                        pnlColor(t.netPnl)
                      )}
                    >
                      {t.netPnl ? formatPnl(t.netPnl) : "—"}
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger
                          render={
                            <Button variant="ghost" size="icon-xs" />
                          }
                        >
                          <Trash2 className="text-destructive" />
                          <span className="sr-only">Delete</span>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete Trade</DialogTitle>
                          </DialogHeader>
                          <p className="text-sm text-muted-foreground">
                            Delete this {t.symbol} {t.side} trade from the
                            backtest? This action cannot be undone.
                          </p>
                          <DialogFooter>
                            <DialogClose
                              render={<Button variant="outline" />}
                            >
                              Cancel
                            </DialogClose>
                            <Button
                              variant="destructive"
                              disabled={isPending && deletingId === t.id}
                              onClick={() => handleDelete(t.id)}
                            >
                              {isPending && deletingId === t.id
                                ? "Deleting..."
                                : "Delete"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
