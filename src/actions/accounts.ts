"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { tradingAccounts, trades } from "@/db/schema";
import { eq, and, sql, count, asc } from "drizzle-orm";
import {
  createAccountSchema,
  type CreateAccountInput,
} from "@/validations/account";

export async function createAccount(input: CreateAccountInput) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const parsed = createAccountSchema.parse(input);

  // Check if this is the user's first account — make it default
  const existing = await db
    .select({ count: count() })
    .from(tradingAccounts)
    .where(eq(tradingAccounts.userId, session.user.id));

  const isFirst = existing[0].count === 0;

  await db.insert(tradingAccounts).values({
    userId: session.user.id,
    name: parsed.name,
    broker: parsed.broker,
    accountType: parsed.accountType,
    initialBalance: parsed.initialBalance || "0",
    currency: parsed.currency || "USD",
    targetProfit: parsed.targetProfit || null,
    maxDrawdown: parsed.maxDrawdown || null,
    challengeStartDate: parsed.challengeStartDate || null,
    challengeEndDate: parsed.challengeEndDate || null,
    isDefault: isFirst ? "true" : "false",
  });

  revalidatePath("/accounts");
  return { success: true };
}

export async function updateAccount(id: string, input: CreateAccountInput) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const parsed = createAccountSchema.parse(input);

  await db
    .update(tradingAccounts)
    .set({
      name: parsed.name,
      broker: parsed.broker,
      accountType: parsed.accountType,
      initialBalance: parsed.initialBalance || "0",
      currency: parsed.currency || "USD",
      targetProfit: parsed.targetProfit || null,
      maxDrawdown: parsed.maxDrawdown || null,
      challengeStartDate: parsed.challengeStartDate || null,
      challengeEndDate: parsed.challengeEndDate || null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(tradingAccounts.id, id),
        eq(tradingAccounts.userId, session.user.id)
      )
    );

  revalidatePath("/accounts");
  return { success: true };
}

export async function deleteAccount(id: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  // Check for trades referencing this account (live trades only)
  const tradeCount = await db
    .select({ count: count() })
    .from(trades)
    .where(and(eq(trades.accountId, id), eq(trades.isBacktest, false)));

  if (tradeCount[0].count > 0) {
    throw new Error(
      `Cannot delete account: ${tradeCount[0].count} trade(s) are linked to it. Reassign or delete them first.`
    );
  }

  await db
    .delete(tradingAccounts)
    .where(
      and(
        eq(tradingAccounts.id, id),
        eq(tradingAccounts.userId, session.user.id)
      )
    );

  revalidatePath("/accounts");
  return { success: true };
}

export async function getAccounts() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const accounts = await db
    .select({
      id: tradingAccounts.id,
      name: tradingAccounts.name,
      broker: tradingAccounts.broker,
      accountType: tradingAccounts.accountType,
      initialBalance: tradingAccounts.initialBalance,
      currency: tradingAccounts.currency,
      isDefault: tradingAccounts.isDefault,
      targetProfit: tradingAccounts.targetProfit,
      maxDrawdown: tradingAccounts.maxDrawdown,
      challengeStartDate: tradingAccounts.challengeStartDate,
      challengeEndDate: tradingAccounts.challengeEndDate,
      createdAt: tradingAccounts.createdAt,
      tradeCount: sql<number>`cast(count(${trades.id}) as int)`,
    })
    .from(tradingAccounts)
    .leftJoin(trades, eq(trades.accountId, tradingAccounts.id))
    .where(eq(tradingAccounts.userId, session.user.id))
    .groupBy(tradingAccounts.id)
    .orderBy(asc(tradingAccounts.createdAt));

  return accounts;
}

export async function getAccount(id: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  const account = await db
    .select({
      id: tradingAccounts.id,
      name: tradingAccounts.name,
      broker: tradingAccounts.broker,
      accountType: tradingAccounts.accountType,
      initialBalance: tradingAccounts.initialBalance,
      currency: tradingAccounts.currency,
      isDefault: tradingAccounts.isDefault,
      targetProfit: tradingAccounts.targetProfit,
      maxDrawdown: tradingAccounts.maxDrawdown,
      challengeStartDate: tradingAccounts.challengeStartDate,
      challengeEndDate: tradingAccounts.challengeEndDate,
      tradeCount: sql<number>`cast(count(${trades.id}) as int)`,
      totalPnl: sql<string>`coalesce(sum(cast(${trades.netPnl} as numeric)), 0)::text`,
      winCount: sql<number>`cast(count(case when cast(${trades.netPnl} as numeric) > 0 then 1 end) as int)`,
    })
    .from(tradingAccounts)
    .leftJoin(trades, eq(trades.accountId, tradingAccounts.id))
    .where(
      and(
        eq(tradingAccounts.id, id),
        eq(tradingAccounts.userId, session.user.id)
      )
    )
    .groupBy(tradingAccounts.id);

  if (account.length === 0) return null;

  const result = account[0];
  const winRate =
    result.tradeCount > 0
      ? ((result.winCount / result.tradeCount) * 100).toFixed(1)
      : "0";

  return {
    ...result,
    winRate,
  };
}

export async function setDefaultAccount(id: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");

  // Clear all defaults for this user
  await db
    .update(tradingAccounts)
    .set({ isDefault: "false" })
    .where(eq(tradingAccounts.userId, session.user.id));

  // Set the selected account as default
  await db
    .update(tradingAccounts)
    .set({ isDefault: "true", updatedAt: new Date() })
    .where(
      and(
        eq(tradingAccounts.id, id),
        eq(tradingAccounts.userId, session.user.id)
      )
    );

  revalidatePath("/accounts");
  return { success: true };
}
