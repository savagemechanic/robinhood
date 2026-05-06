"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";

import { addBacktestTrade } from "@/actions/backtests";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

interface BacktestTradeFormProps {
  backtestId: string;
  defaultAssetType?: string | null;
  defaultSymbol?: string | null;
}

export function BacktestTradeForm({
  backtestId,
  defaultAssetType,
  defaultSymbol,
}: BacktestTradeFormProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    form.forEach((value, key) => {
      if (typeof value === "string" && value) data[key] = value;
    });

    try {
      await addBacktestTrade(backtestId, data);
      (e.currentTarget as HTMLFormElement).reset();
      setOpen(false);
      router.refresh();
    } catch (err: any) {
      setError(err.message ?? "Failed to add trade");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} variant="default">
        <Plus />
        Add Backtest Trade
      </Button>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Log Backtest Trade</span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setOpen(false)}
          >
            <X />
            <span className="sr-only">Close</span>
          </Button>
        </CardTitle>
        <CardDescription>
          Record a hypothetical trade for this backtest. It will not appear in
          your live trade log, calendar, or reports.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bt-symbol">Symbol</Label>
              <Input
                id="bt-symbol"
                name="symbol"
                defaultValue={defaultSymbol ?? ""}
                placeholder="AAPL"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-side">Side</Label>
              <Select name="side" defaultValue="long">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="long">Long</SelectItem>
                  <SelectItem value="short">Short</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-assetType">Asset Type</Label>
              <Select
                name="assetType"
                defaultValue={defaultAssetType ?? "stock"}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock">Stock</SelectItem>
                  <SelectItem value="option">Option</SelectItem>
                  <SelectItem value="future">Future</SelectItem>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bt-entryPrice">Entry Price</Label>
              <Input
                id="bt-entryPrice"
                name="entryPrice"
                type="number"
                step="any"
                required
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-exitPrice">Exit Price</Label>
              <Input
                id="bt-exitPrice"
                name="exitPrice"
                type="number"
                step="any"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-quantity">Quantity</Label>
              <Input
                id="bt-quantity"
                name="quantity"
                type="number"
                step="any"
                required
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-fees">Fees</Label>
              <Input
                id="bt-fees"
                name="fees"
                type="number"
                step="any"
                defaultValue="0"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-entryDate">Entry Date & Time</Label>
              <Input
                id="bt-entryDate"
                name="entryDate"
                type="datetime-local"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-exitDate">Exit Date & Time</Label>
              <Input
                id="bt-exitDate"
                name="exitDate"
                type="datetime-local"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-stopLoss">Stop Loss</Label>
              <Input
                id="bt-stopLoss"
                name="stopLoss"
                type="number"
                step="any"
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bt-profitTarget">Profit Target</Label>
              <Input
                id="bt-profitTarget"
                name="profitTarget"
                type="number"
                step="any"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bt-notes">Notes</Label>
            <Textarea
              id="bt-notes"
              name="notes"
              placeholder="Setup, reasoning, observations..."
              rows={3}
            />
          </div>

          <input type="hidden" name="status" value="closed" />

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="animate-spin" />}
              Save Trade
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
