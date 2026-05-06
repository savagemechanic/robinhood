"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { deleteBacktest } from "@/actions/backtests";
import { formatPnl, pnlColor } from "@/lib/formatters";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";

type BacktestStatus = "in_progress" | "completed" | "archived";

interface BacktestsListProps {
  backtests: Array<{
    id: string;
    name: string;
    description: string | null;
    status: BacktestStatus;
    playbookName: string | null;
    startDate: string | null;
    endDate: string | null;
    tradeCount: number;
    totalNetPnl: number;
  }>;
}

const STATUS_LABELS: Record<BacktestStatus, string> = {
  in_progress: "In Progress",
  completed: "Completed",
  archived: "Archived",
};

const STATUS_VARIANTS: Record<
  BacktestStatus,
  "default" | "secondary" | "outline"
> = {
  in_progress: "default",
  completed: "secondary",
  archived: "outline",
};

export function BacktestsList({ backtests }: BacktestsListProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function handleDelete(id: string) {
    setDeletingId(id);
    startTransition(async () => {
      try {
        await deleteBacktest(id);
        setDeletingId(null);
        router.refresh();
      } catch (err: any) {
        setDeletingId(null);
        alert(err.message ?? "Failed to delete backtest");
      }
    });
  }

  if (backtests.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">No backtests yet.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create a backtest to log hypothetical trades and measure a
            strategy without affecting your live journal.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {backtests.map((bt) => (
        <Card key={bt.id} className="flex flex-col">
          <CardHeader>
            <CardTitle>
              <Link
                href={`/backtests/${bt.id}`}
                className="hover:underline"
              >
                {bt.name}
              </Link>
            </CardTitle>
            <CardAction className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-xs"
                render={<Link href={`/backtests/${bt.id}/edit`} />}
              >
                <Pencil />
                <span className="sr-only">Edit</span>
              </Button>

              <Dialog>
                <DialogTrigger render={<Button variant="ghost" size="icon-xs" />}>
                  <Trash2 className="text-destructive" />
                  <span className="sr-only">Delete</span>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete Backtest</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground">
                    Are you sure you want to delete{" "}
                    <span className="font-medium text-foreground">
                      {bt.name}
                    </span>
                    ? All {bt.tradeCount} backtest trade(s) will also be
                    permanently deleted. This action cannot be undone.
                  </p>
                  <DialogFooter>
                    <DialogClose render={<Button variant="outline" />}>
                      Cancel
                    </DialogClose>
                    <Button
                      variant="destructive"
                      disabled={isPending && deletingId === bt.id}
                      onClick={() => handleDelete(bt.id)}
                    >
                      {isPending && deletingId === bt.id
                        ? "Deleting..."
                        : "Delete"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardAction>
          </CardHeader>
          <CardContent className="flex-1 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={STATUS_VARIANTS[bt.status]}>
                {STATUS_LABELS[bt.status]}
              </Badge>
              {bt.playbookName && (
                <Badge variant="outline">{bt.playbookName}</Badge>
              )}
            </div>
            {bt.description ? (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {bt.description}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No description
              </p>
            )}
            {(bt.startDate || bt.endDate) && (
              <p className="text-xs text-muted-foreground">
                {bt.startDate ?? "—"} → {bt.endDate ?? "—"}
              </p>
            )}
          </CardContent>
          <CardContent className="pt-0 flex items-center justify-between">
            <Badge variant="secondary">
              {bt.tradeCount}{" "}
              {bt.tradeCount === 1 ? "trade" : "trades"}
            </Badge>
            <span
              className={cn(
                "text-sm font-medium tabular-nums",
                pnlColor(bt.totalNetPnl)
              )}
            >
              {formatPnl(bt.totalNetPnl)}
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
