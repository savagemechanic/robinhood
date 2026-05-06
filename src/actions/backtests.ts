"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { backtests, trades } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  createBacktestSchema,
  updateBacktestStatusSchema,
  emptyToNull,
  type CreateBacktestInput,
} from "@/validations/backtest";
import { createTradeSchema } from "@/validations/trade";

async function getAuthUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  return session.user;
}

export async function createBacktest(input: CreateBacktestInput) {
  const user = await getAuthUser();
  const parsed = createBacktestSchema.parse(input);

  const [created] = await db
    .insert(backtests)
    .values({
      userId: user.id,
      name: parsed.name,
      description: emptyToNull(parsed.description),
      playbookId: emptyToNull(parsed.playbookId),
      accountId: emptyToNull(parsed.accountId),
      assetType: parsed.assetType ?? null,
      instruments: emptyToNull(parsed.instruments),
      startDate: emptyToNull(parsed.startDate),
      endDate: emptyToNull(parsed.endDate),
      startingBalance: parsed.startingBalance,
      status: parsed.status,
      notes: emptyToNull(parsed.notes),
    })
    .returning();

  revalidatePath("/backtests");
  return { success: true, id: created.id };
}

export async function updateBacktest(id: string, input: CreateBacktestInput) {
  const user = await getAuthUser();
  const parsed = createBacktestSchema.parse(input);

  await db
    .update(backtests)
    .set({
      name: parsed.name,
      description: emptyToNull(parsed.description),
      playbookId: emptyToNull(parsed.playbookId),
      accountId: emptyToNull(parsed.accountId),
      assetType: parsed.assetType ?? null,
      instruments: emptyToNull(parsed.instruments),
      startDate: emptyToNull(parsed.startDate),
      endDate: emptyToNull(parsed.endDate),
      startingBalance: parsed.startingBalance,
      status: parsed.status,
      notes: emptyToNull(parsed.notes),
      updatedAt: new Date(),
    })
    .where(and(eq(backtests.id, id), eq(backtests.userId, user.id)));

  revalidatePath("/backtests");
  revalidatePath(`/backtests/${id}`);
  return { success: true };
}

export async function deleteBacktest(id: string) {
  const user = await getAuthUser();

  await db
    .delete(backtests)
    .where(and(eq(backtests.id, id), eq(backtests.userId, user.id)));

  revalidatePath("/backtests");
  return { success: true };
}

export async function setBacktestStatus(
  id: string,
  status: "in_progress" | "completed" | "archived"
) {
  const user = await getAuthUser();
  const parsed = updateBacktestStatusSchema.parse({ status });

  await db
    .update(backtests)
    .set({ status: parsed.status, updatedAt: new Date() })
    .where(and(eq(backtests.id, id), eq(backtests.userId, user.id)));

  revalidatePath("/backtests");
  revalidatePath(`/backtests/${id}`);
  return { success: true };
}

export async function addBacktestTrade(
  backtestId: string,
  formData: Record<string, string>
) {
  const user = await getAuthUser();

  // Verify backtest belongs to user
  const owned = await db
    .select({ id: backtests.id })
    .from(backtests)
    .where(
      and(eq(backtests.id, backtestId), eq(backtests.userId, user.id))
    )
    .limit(1);
  if (owned.length === 0) throw new Error("Backtest not found");

  const parsed = createTradeSchema.parse(formData);

  await db.insert(trades).values({
    userId: user.id,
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
    isBacktest: true,
    backtestId,
  });

  revalidatePath(`/backtests/${backtestId}`);
  return { success: true };
}

export async function deleteBacktestTrade(
  backtestId: string,
  tradeId: string
) {
  const user = await getAuthUser();

  await db
    .delete(trades)
    .where(
      and(
        eq(trades.id, tradeId),
        eq(trades.userId, user.id),
        eq(trades.backtestId, backtestId)
      )
    );

  revalidatePath(`/backtests/${backtestId}`);
  return { success: true };
}
