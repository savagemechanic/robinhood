"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { journalEntries } from "@/db/schema/journal";
import { and, eq } from "drizzle-orm";
import { journalEntrySchema } from "@/validations/journal";
import { getJournalForDate, getJournalList } from "@/db/queries/journal";

async function getSessionUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  return session.user.id;
}

export async function createOrUpdateJournal(data: unknown) {
  const userId = await getSessionUser();

  const parsed = journalEntrySchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { date, premarketPlan, watchlist, whatIDidGreat, mistakesMade, reinforcements, recap, mood } =
    parsed.data;

  // Upsert on (userId, date) unique constraint
  const [result] = await db
    .insert(journalEntries)
    .values({
      userId,
      date,
      premarketPlan: premarketPlan ?? null,
      watchlist: watchlist ?? [],
      whatIDidGreat: whatIDidGreat ?? null,
      mistakesMade: mistakesMade ?? null,
      reinforcements: reinforcements ?? null,
      recap: recap ?? null,
      mood: mood ?? null,
    })
    .onConflictDoUpdate({
      target: [journalEntries.userId, journalEntries.date],
      set: {
        premarketPlan: premarketPlan ?? null,
        watchlist: watchlist ?? [],
        whatIDidGreat: whatIDidGreat ?? null,
        mistakesMade: mistakesMade ?? null,
        reinforcements: reinforcements ?? null,
        recap: recap ?? null,
        mood: mood ?? null,
        updatedAt: new Date(),
      },
    })
    .returning({ id: journalEntries.id });

  revalidatePath("/journal");
  revalidatePath(`/journal/${date}`);

  return { success: true, id: result.id };
}

export async function getJournalEntry(date: string) {
  const userId = await getSessionUser();
  return getJournalForDate(userId, date);
}

export async function getJournalEntries(month?: number, year?: number) {
  const userId = await getSessionUser();
  const now = new Date();
  const m = month ?? now.getMonth() + 1;
  const y = year ?? now.getFullYear();
  return getJournalList(userId, y, m);
}
