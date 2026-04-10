"use client";

import { format, formatDistanceStrict } from "date-fns";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { formatPnl, pnlColor, formatCurrency } from "@/lib/formatters";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface TradeTag {
  tag: {
    id: string;
    name: string;
    color: string | null;
    category: { name: string; color: string } | null;
  };
}

interface Execution {
  id: string;
  side: string;
  price: string;
  quantity: string;
  fees: string;
  executedAt: string;
}

interface TradePlaybook {
  playbook: { id: string; name: string };
}

interface TradeDetailProps {
  trade: {
    id: string;
    symbol: string;
    side: "long" | "short";
    assetType: string;
    status: string;
    entryPrice: string;
    exitPrice: string | null;
    quantity: string;
    entryDate: string;
    exitDate: string | null;
    tradeDate: string;
    pnl: string | null;
    netPnl: string | null;
    pnlPercent: string | null;
    fees: string;
    stopLoss: string | null;
    profitTarget: string | null;
    rMultiple: string | null;
    duration: number | null;
    notes: string | null;
    tradeTags: TradeTag[];
    tradePlaybooks: TradePlaybook[];
    executions: Execution[];
  };
}

export function TradeDetail({ trade }: TradeDetailProps) {
  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => router.push("/trades")}>
            <ArrowLeft className="mr-1 h-4 w-4" /> Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{trade.symbol}</h1>
              <Badge variant={trade.side === "long" ? "default" : "destructive"}>
                {trade.side.toUpperCase()}
              </Badge>
              <Badge variant="outline" className="capitalize">
                {trade.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              {format(new Date(trade.tradeDate), "EEEE, MMMM d, yyyy")}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className={cn("text-3xl font-bold", pnlColor(trade.netPnl))}>
            {formatPnl(trade.netPnl)}
          </p>
          {trade.rMultiple && (
            <p className={cn("text-sm", pnlColor(trade.rMultiple))}>
              {parseFloat(trade.rMultiple).toFixed(2)}R
            </p>
          )}
        </div>
      </div>

      <Separator />

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Trade Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Entry Price</p>
              <p className="font-medium">{formatCurrency(trade.entryPrice)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Exit Price</p>
              <p className="font-medium">{trade.exitPrice ? formatCurrency(trade.exitPrice) : "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Quantity</p>
              <p className="font-medium">{parseFloat(trade.quantity).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Fees</p>
              <p className="font-medium">{formatCurrency(trade.fees)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Entry Date</p>
              <p className="font-medium">{format(new Date(trade.entryDate), "MMM d, yyyy h:mm a")}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Exit Date</p>
              <p className="font-medium">
                {trade.exitDate ? format(new Date(trade.exitDate), "MMM d, yyyy h:mm a") : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Duration</p>
              <p className="font-medium">
                {trade.duration ? formatDistanceStrict(0, trade.duration * 1000) : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Asset Type</p>
              <p className="font-medium capitalize">{trade.assetType}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Risk & Reward</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Gross P&L</p>
              <p className={cn("font-medium", pnlColor(trade.pnl))}>{formatPnl(trade.pnl)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Net P&L</p>
              <p className={cn("font-medium", pnlColor(trade.netPnl))}>{formatPnl(trade.netPnl)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">P&L %</p>
              <p className={cn("font-medium", pnlColor(trade.pnlPercent))}>
                {trade.pnlPercent ? `${parseFloat(trade.pnlPercent).toFixed(2)}%` : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">R-Multiple</p>
              <p className={cn("font-medium", pnlColor(trade.rMultiple))}>
                {trade.rMultiple ? `${parseFloat(trade.rMultiple).toFixed(2)}R` : "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Stop Loss</p>
              <p className="font-medium">{trade.stopLoss ? formatCurrency(trade.stopLoss) : "—"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Profit Target</p>
              <p className="font-medium">{trade.profitTarget ? formatCurrency(trade.profitTarget) : "—"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tags & Playbooks */}
      {(trade.tradeTags.length > 0 || trade.tradePlaybooks.length > 0) && (
        <Card>
          <CardContent className="pt-6 flex flex-wrap gap-4">
            {trade.tradeTags.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Tags</p>
                <div className="flex flex-wrap gap-1.5">
                  {trade.tradeTags.map(({ tag }) => (
                    <Badge
                      key={tag.id}
                      style={{ backgroundColor: tag.color || tag.category?.color || "#6b7280" }}
                      className="text-white text-xs"
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {trade.tradePlaybooks.length > 0 && (
              <div>
                <p className="text-sm text-muted-foreground mb-2">Playbooks</p>
                <div className="flex flex-wrap gap-1.5">
                  {trade.tradePlaybooks.map(({ playbook }) => (
                    <Badge key={playbook.id} variant="outline">
                      {playbook.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      {trade.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{trade.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Executions */}
      {trade.executions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Executions</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Fees</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trade.executions.map((exec) => (
                  <TableRow key={exec.id}>
                    <TableCell>
                      <Badge variant={exec.side === "entry" ? "default" : "secondary"} className="text-xs capitalize">
                        {exec.side}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatCurrency(exec.price)}</TableCell>
                    <TableCell>{parseFloat(exec.quantity).toLocaleString()}</TableCell>
                    <TableCell>{formatCurrency(exec.fees)}</TableCell>
                    <TableCell>{format(new Date(exec.executedAt), "MMM d, h:mm:ss a")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
