"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getDailyPnl, getYearlyPnl, getDayTrades } from "@/db/queries/calendar";
import type { DailyPnlRow, DayTrade } from "@/db/queries/calendar";

async function getAuthUserId(): Promise<string> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.id;
}

export async function fetchMonthlyPnl(
  year: number,
  month: number
): Promise<DailyPnlRow[]> {
  const userId = await getAuthUserId();
  return getDailyPnl(userId, year, month);
}

export async function fetchYearlyPnl(
  year: number
): Promise<DailyPnlRow[]> {
  const userId = await getAuthUserId();
  return getYearlyPnl(userId, year);
}

export async function fetchDayTrades(
  date: string
): Promise<DayTrade[]> {
  const userId = await getAuthUserId();
  return getDayTrades(userId, date);
}
