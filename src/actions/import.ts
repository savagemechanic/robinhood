"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import Decimal from "decimal.js";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { trades } from "@/db/schema";
import { parseCSV, mapTrades } from "@/lib/csv/parser";
import type { BrokerFormat, MappedTrade } from "@/lib/csv/types";

export async function importTrades(csvText: string, format: BrokerFormat) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const rows = parseCSV(csvText);
  if (rows.length === 0) return { imported: 0, skipped: 0, errors: 0 };

  const { trades: mapped, errors } = mapTrades(rows, format);

  let imported = 0;
  let skipped = 0;

  for (const trade of mapped) {
    try {
      const computed = computeTradeFields(trade);
      await db
        .insert(trades)
        .values({
          userId: session.user.id,
          symbol: trade.symbol,
          side: trade.side,
          assetType: trade.assetType,
          status: "closed",
          entryPrice: trade.entryPrice,
          exitPrice: trade.exitPrice,
          quantity: trade.quantity,
          entryDate: new Date(trade.entryDate),
          exitDate: new Date(trade.exitDate),
          tradeDate: new Date(trade.exitDate).toISOString().split("T")[0],
          fees: trade.fees,
          externalId: trade.externalId,
          ...computed,
        })
        .onConflictDoNothing({ target: [trades.externalId] });

      imported++;
    } catch {
      skipped++;
    }
  }

  revalidatePath("/trades");
  revalidatePath("/");
  return { imported, skipped, errors };
}

function computeTradeFields(trade: MappedTrade) {
  const entry = new Decimal(trade.entryPrice);
  const exit = new Decimal(trade.exitPrice);
  const qty = new Decimal(trade.quantity);
  const fees = new Decimal(trade.fees);

  const diff = trade.side === "long" ? exit.minus(entry) : entry.minus(exit);
  const pnl = diff.times(qty);
  const netPnl = pnl.minus(fees);
  const pnlPercent = entry.isZero() ? new Decimal(0) : diff.div(entry).times(100);
  const duration = Math.floor(
    (new Date(trade.exitDate).getTime() - new Date(trade.entryDate).getTime()) / 1000
  );

  return {
    pnl: pnl.toFixed(2),
    netPnl: netPnl.toFixed(2),
    pnlPercent: pnlPercent.toFixed(4),
    duration: duration > 0 ? duration : null,
    rMultiple: null,
  };
}
