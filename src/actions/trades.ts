"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { trades } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { createTradeSchema } from "@/validations/trade";

export async function createTrade(formData: Record<string, string>) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const parsed = createTradeSchema.parse(formData);

  await db.insert(trades).values({
    userId: session.user.id,
    symbol: parsed.symbol,
    side: parsed.side,
    assetType: parsed.assetType,
    status: parsed.status,
    entryPrice: parsed.entryPrice,
    exitPrice: parsed.exitPrice ?? null,
    quantity: parsed.quantity,
    entryDate: new Date(parsed.entryDate),
    exitDate: parsed.exitDate ? new Date(parsed.exitDate) : null,
    tradeDate: parsed.tradeDate,
    pnl: parsed.pnl,
    netPnl: parsed.netPnl,
    pnlPercent: parsed.pnlPercent,
    rMultiple: parsed.rMultiple,
    duration: parsed.duration,
    stopLoss: parsed.stopLoss ?? null,
    profitTarget: parsed.profitTarget ?? null,
    fees: parsed.fees,
    notes: parsed.notes ?? null,
    accountId: parsed.accountId ?? null,
  });

  revalidatePath("/trades");
  revalidatePath("/");
  return { success: true };
}

export async function deleteTrade(tradeId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  await db
    .delete(trades)
    .where(
      and(
        eq(trades.id, tradeId),
        eq(trades.userId, session.user.id),
        eq(trades.isBacktest, false)
      )
    );

  revalidatePath("/trades");
  revalidatePath("/");
  return { success: true };
}
