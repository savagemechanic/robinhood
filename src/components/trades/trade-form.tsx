"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrade } from "@/actions/trades";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TradeForm() {
  const router = useRouter();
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
      await createTrade(data);
      router.push("/trades");
    } catch (err: any) {
      setError(err.message ?? "Failed to create trade");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol</Label>
            <Input id="symbol" name="symbol" placeholder="AAPL" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="side">Side</Label>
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
            <Label htmlFor="assetType">Asset Type</Label>
            <Select name="assetType" defaultValue="stock">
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
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Entry & Exit</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="entryPrice">Entry Price</Label>
            <Input id="entryPrice" name="entryPrice" type="number" step="any" required placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="exitPrice">Exit Price</Label>
            <Input id="exitPrice" name="exitPrice" type="number" step="any" placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input id="quantity" name="quantity" type="number" step="any" required placeholder="0" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fees">Fees</Label>
            <Input id="fees" name="fees" type="number" step="any" defaultValue="0" placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="entryDate">Entry Date & Time</Label>
            <Input id="entryDate" name="entryDate" type="datetime-local" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="exitDate">Exit Date & Time</Label>
            <Input id="exitDate" name="exitDate" type="datetime-local" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Risk Management</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="stopLoss">Stop Loss</Label>
            <Input id="stopLoss" name="stopLoss" type="number" step="any" placeholder="0.00" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profitTarget">Profit Target</Label>
            <Input id="profitTarget" name="profitTarget" type="number" step="any" placeholder="0.00" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea name="notes" placeholder="Trade notes, observations, lessons learned..." rows={4} />
        </CardContent>
      </Card>

      <input type="hidden" name="status" value="closed" />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Trade"}
        </Button>
      </div>
    </form>
  );
}
