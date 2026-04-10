import { z } from "zod";
import Decimal from "decimal.js";

export const createTradeSchema = z
  .object({
    symbol: z.string().min(1, "Symbol is required").toUpperCase(),
    side: z.enum(["long", "short"]),
    assetType: z.enum(["stock", "option", "future", "forex", "crypto"]).default("stock"),
    entryPrice: z.string().min(1, "Entry price is required"),
    exitPrice: z.string().optional(),
    quantity: z.string().min(1, "Quantity is required"),
    entryDate: z.string().min(1, "Entry date is required"),
    exitDate: z.string().optional(),
    stopLoss: z.string().optional(),
    profitTarget: z.string().optional(),
    fees: z.string().default("0"),
    notes: z.string().optional(),
    accountId: z.string().uuid().optional(),
    status: z.enum(["open", "closed", "partial"]).default("closed"),
  })
  .transform((data) => {
    const entry = new Decimal(data.entryPrice);
    const qty = new Decimal(data.quantity);
    const fees = new Decimal(data.fees || "0");
    const exit = data.exitPrice ? new Decimal(data.exitPrice) : null;

    let pnl: Decimal | null = null;
    let netPnl: Decimal | null = null;
    let pnlPercent: Decimal | null = null;
    let rMultiple: Decimal | null = null;
    let duration: number | null = null;

    if (exit) {
      const diff = data.side === "long" ? exit.minus(entry) : entry.minus(exit);
      pnl = diff.times(qty);
      netPnl = pnl.minus(fees);
      pnlPercent = diff.div(entry).times(100);

      if (data.stopLoss) {
        const sl = new Decimal(data.stopLoss);
        const risk = data.side === "long"
          ? entry.minus(sl).times(qty)
          : sl.minus(entry).times(qty);
        if (!risk.isZero()) {
          rMultiple = netPnl.div(risk);
        }
      }
    }

    if (data.entryDate && data.exitDate) {
      duration = Math.floor(
        (new Date(data.exitDate).getTime() - new Date(data.entryDate).getTime()) / 1000
      );
    }

    const tradeDate = data.exitDate
      ? new Date(data.exitDate).toISOString().split("T")[0]
      : new Date(data.entryDate).toISOString().split("T")[0];

    return {
      ...data,
      pnl: pnl?.toFixed(2) ?? null,
      netPnl: netPnl?.toFixed(2) ?? null,
      pnlPercent: pnlPercent?.toFixed(4) ?? null,
      rMultiple: rMultiple?.toFixed(4) ?? null,
      duration,
      tradeDate,
    };
  });

export type CreateTradeInput = z.input<typeof createTradeSchema>;
export type CreateTradeOutput = z.output<typeof createTradeSchema>;
